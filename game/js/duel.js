// Emberfall Duel — the duel engine: run state, turns, resonance, Keeper AI.
// Rendering lives in render.js; this file only decides what happens.
import { CARD_POOL, KEEPERS, STARTER_DECK, cardById } from "./cards.js";

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const shuffle = (rng, arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export class Duel {
  constructor(seed = (Math.random() * 1e9) | 0) {
    this.seed = seed;
    this.rng = mulberry32(seed);
    this.onEvent = () => {};
    this.resetRun();
  }

  resetRun() {
    this.deckList = [...STARTER_DECK];
    this.playerMaxHp = 34;
    this.playerHp = 34;
    this.score = 0;
    this.gold = 0;
    this.keeperIndex = 0;
    this.phase = "title"; // title | duel | draft | won | lost
    this.cardsPlayed = 0;
    this.harmonies = 0;
  }

  startRun() {
    this.resetRun();
    this.startDuel(0);
  }

  startDuel(index) {
    this.keeperIndex = index;
    const keeper = KEEPERS[index];
    this.keeper = keeper;
    this.enemyHp = keeper.hp;
    this.enemyMaxHp = keeper.hp;
    this.enemyShield = 0;
    this.enemyBurn = 0;
    this.enemyPoison = 0;
    this.enemyWeaken = 0;
    this.intentIndex = 0;
    this.playerShield = 0;
    this.playerBurn = 0;
    this.playerPoison = 0;
    this.strength = 0;
    this.thorns = 0;
    this.turn = 0;
    this.drawPile = shuffle(this.rng, this.deckList);
    this.discardPile = [];
    this.hand = [];
    this.phase = "duel";
    this.beginPlayerTurn(true);
  }

  get intent() {
    return this.keeper.cycle[this.intentIndex % this.keeper.cycle.length];
  }

  get intentAmount() {
    const move = this.intent;
    return move.kind === "strike" ? Math.max(0, move.amount - this.enemyWeaken) : move.amount;
  }

  drawCards(n) {
    for (let i = 0; i < n; i++) {
      if (!this.drawPile.length) {
        if (!this.discardPile.length) return;
        this.drawPile = shuffle(this.rng, this.discardPile);
        this.discardPile = [];
        this.emit("log", "Discard reshuffled into the draw pile.");
      }
      if (this.hand.length >= 7) return;
      this.hand.push(this.drawPile.pop());
      this.emit("draw");
    }
  }

  beginPlayerTurn(first = false) {
    this.turn++;
    this.energy = 3;
    this.playerShield = 0;
    this.thorns = 0;
    this.courtsThisTurn = [];
    this.playedThisTurn = [];
    this.harmonyDone = false;
    this.tickStatuses("player");
    if (this.phase !== "duel") return;
    const want = first ? 5 : Math.max(0, 5 - this.hand.length);
    this.drawCards(want);
    this.emit("turn", this.turn);
  }

  // Burn and poison bite at the start of the victim's turn, then fade by 1.
  tickStatuses(who) {
    const burn = who === "player" ? this.playerBurn : this.enemyBurn;
    const poison = who === "player" ? this.playerPoison : this.enemyPoison;
    if (burn > 0) {
      this.emit("statusTick", { who, kind: "burn", amount: burn });
      this.dealDamage(who, burn, true);
      if (who === "player") this.playerBurn--; else this.enemyBurn--;
    }
    if (this.phase !== "duel") return;
    if (poison > 0) {
      this.emit("statusTick", { who, kind: "poison", amount: poison });
      this.dealDamage(who, poison, true);
      if (who === "player") this.playerPoison--; else this.enemyPoison--;
    }
  }

  dealDamage(who, amount, piercing = false) {
    if (amount <= 0 || this.phase !== "duel") return 0;
    let remaining = amount;
    if (!piercing) {
      const shield = who === "player" ? this.playerShield : this.enemyShield;
      const absorbed = Math.min(shield, remaining);
      if (who === "player") this.playerShield -= absorbed; else this.enemyShield -= absorbed;
      remaining -= absorbed;
      if (absorbed > 0) this.emit("blocked", { who, amount: absorbed });
    }
    if (who === "player") this.playerHp -= remaining;
    else { this.enemyHp -= remaining; this.score += remaining * 10; }
    if (remaining > 0) this.emit("damage", { who, amount: remaining });
    this.checkDuelEnd();
    return remaining;
  }

  checkDuelEnd() {
    if (this.phase !== "duel") return;
    if (this.enemyHp <= 0) {
      this.enemyHp = 0;
      this.gold += this.keeper.gold;
      this.score += 250 + this.keeperIndex * 150;
      if (this.keeperIndex >= KEEPERS.length - 1) {
        this.phase = "won";
        this.score += this.playerHp * 25;
        this.emit("runWon");
      } else {
        this.phase = "draft";
        this.draftChoices = shuffle(this.rng, CARD_POOL.map((c) => c.id)).slice(0, 3);
        this.emit("duelWon");
      }
    } else if (this.playerHp <= 0) {
      this.playerHp = 0;
      this.phase = "lost";
      this.emit("runLost");
    }
  }

  // Returns false when the card cannot be played (energy or phase).
  playCard(handIndex) {
    if (this.phase !== "duel" || this.enemyActing) return false;
    const id = this.hand[handIndex];
    if (!id) return false;
    const card = cardById(id);
    if (card.cost > this.energy) { this.emit("denied", card); return false; }

    this.energy -= card.cost;
    this.hand.splice(handIndex, 1);
    this.discardPile.push(id);
    this.cardsPlayed++;

    const resonant = this.courtsThisTurn.includes(card.court);
    const bonus = resonant ? 2 : 0;
    this.courtsThisTurn.push(card.court);
    this.playedThisTurn.push(id);
    this.emit("played", { card, resonant });

    const fx = card.fx;
    if (fx.damageDice) {
      const rolled = fx.damageDice[0] +
        Math.floor(this.rng() * (fx.damageDice[1] - fx.damageDice[0] + 1));
      this.emit("dice", rolled);
      this.dealDamage("enemy", rolled + bonus + this.strength);
    }
    if (fx.damage) this.dealDamage("enemy", fx.damage + bonus + this.strength);
    if (this.phase !== "duel") return true;
    if (fx.burn) { this.enemyBurn += fx.burn; this.emit("status", { who: "enemy", kind: "burn", amount: fx.burn }); }
    if (fx.poison) { this.enemyPoison += fx.poison; this.emit("status", { who: "enemy", kind: "poison", amount: fx.poison }); }
    if (fx.weaken) { this.enemyWeaken += fx.weaken; this.emit("status", { who: "enemy", kind: "weaken", amount: fx.weaken }); }
    if (fx.shield) { this.playerShield += fx.shield + bonus; this.emit("shield", { who: "player", amount: fx.shield + bonus }); }
    if (fx.thorns) this.thorns += fx.thorns;
    if (fx.strength) { this.strength += fx.strength; this.emit("status", { who: "player", kind: "strength", amount: fx.strength }); }
    if (fx.heal) {
      const healed = Math.min(this.playerMaxHp - this.playerHp, fx.heal + bonus);
      this.playerHp += healed;
      if (healed > 0) this.emit("heal", healed);
    }
    if (fx.energy) this.energy += fx.energy;
    if (fx.selfDamage) this.dealDamage("player", fx.selfDamage, true);
    if (fx.redraw) {
      this.discardPile.push(...this.hand);
      this.hand = [];
      this.drawCards(fx.redraw);
    }
    if (fx.draw) this.drawCards(fx.draw);
    if (resonant) this.emit("resonance", card);

    // Grand Harmony: all four courts in a single turn.
    const courts = new Set(this.courtsThisTurn);
    if (!this.harmonyDone && courts.size >= 4 && this.phase === "duel") {
      this.harmonyDone = true;
      this.harmonies++;
      this.score += 150;
      this.emit("harmony");
      this.dealDamage("enemy", 8, true);
      if (this.phase === "duel") this.drawCards(2);
    }
    return true;
  }

  // The Keeper acts on the intent the player has been reading all turn.
  endTurn() {
    if (this.phase !== "duel" || this.enemyActing) return;
    this.enemyActing = true;
    this.discardPile.push(...this.hand);
    this.hand = [];
    this.emit("enemyTurn");
    setTimeout(() => {
      if (this.phase !== "duel") { this.enemyActing = false; return; }
      this.enemyShield = 0;
      this.tickStatuses("enemy");
      if (this.phase === "duel") this.keeperActs();
      this.enemyActing = false;
      if (this.phase === "duel") {
        this.intentIndex++;
        this.beginPlayerTurn();
      }
      this.emit("render");
    }, 780);
  }

  keeperActs() {
    const move = this.intent;
    if (move.kind === "strike") {
      const amount = this.intentAmount;
      this.emit("enemyStrike", amount);
      this.dealDamage("player", amount);
      if (this.thorns > 0 && this.phase === "duel") {
        this.emit("thorns", this.thorns);
        this.dealDamage("enemy", this.thorns, true);
      }
      this.enemyWeaken = 0;
    } else if (move.kind === "guard") {
      this.enemyShield += move.amount;
      this.emit("shield", { who: "enemy", amount: move.amount });
    } else if (move.kind === "hex") {
      const isBurn = this.keeper.court === "ember";
      if (isBurn) this.playerBurn += move.amount; else this.playerPoison += move.amount;
      this.emit("status", { who: "player", kind: isBurn ? "burn" : "poison", amount: move.amount });
    } else if (move.kind === "charge") {
      this.emit("enemyCharge");
    }
  }

  chooseDraft(cardId) {
    if (this.phase !== "draft") return;
    if (cardId) this.deckList.push(cardId);
    const heal = cardId ? 6 : 10;
    this.playerHp = Math.min(this.playerMaxHp, this.playerHp + heal);
    this.emit("drafted", { cardId, heal });
    this.startDuel(this.keeperIndex + 1);
  }

  emit(type, data) { this.onEvent(type, data, this); }
}
