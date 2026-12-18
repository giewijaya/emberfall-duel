// Emberfall Duel — rendering: card faces, the table, banners and floaters.
import { COURTS, KEEPERS, cardById } from "./cards.js";
import { cardArt, keeperPortrait, playerPortrait } from "./art.js";

const $ = (id) => document.getElementById(id);
export const els = {
  title: $("screen-title"), table: $("screen-table"), draft: $("screen-draft"),
  end: $("screen-end"), help: $("help-overlay"), hand: $("hand"),
  opponentHand: $("opponent-hand"), intent: $("intent-banner"),
  resonance: $("resonance"), playedRow: $("played-row"), log: $("log-line"),
  floaters: $("floaters"), banner: $("banner-flash"),
};

export function showScreen(name) {
  for (const key of ["title", "table", "draft", "end"]) {
    els[key].classList.toggle("hidden", key !== name);
  }
}

// One card face. `opts`: keyHint (1-6), resonant, affordable, fan rotation.
export function cardElement(card, opts = {}) {
  const el = document.createElement("div");
  el.className = `card court-${card.court}` +
    (opts.resonant ? " resonant" : "") +
    (opts.affordable === false ? " unaffordable" : "");
  if (opts.rotation !== undefined) {
    el.style.transform = `rotate(${opts.rotation}deg) translateY(${Math.abs(opts.rotation) * 2.1}px)`;
  }
  if (opts.dealDelay) el.style.animationDelay = `${opts.dealDelay}ms`;
  const court = COURTS[card.court];
  el.innerHTML = `
    <div class="cost" title="Energy cost">${card.cost}</div>
    <div class="card-name">${card.name}</div>
    <div class="art">${cardArt(card)}</div>
    <div class="type-line">${court.glyph} ${card.kind} · ${court.name}</div>
    <div class="rules">${card.text}</div>
    <div class="power-badge" title="Power">${card.power}</div>
    ${opts.keyHint ? `<div class="key-hint">${opts.keyHint}</div>` : ""}`;
  el.title = `${card.name} — ${card.cost} energy`;
  return el;
}

function chipsHtml(list) {
  return list.filter((c) => c.amount > 0)
    .map((c) => `<span class="chip ${c.kind}">${c.icon} ${c.label} ${c.amount}</span>`).join("");
}

const INTENT_ICONS = { strike: "⚔", guard: "🛡", hex: "☠", charge: "✦" };

export function renderTable(game, onPlayCard) {
  const keeper = game.keeper;
  $("stat-score").textContent = game.score.toLocaleString("en-US");
  $("stat-gold").textContent = game.gold;
  $("stat-turn").textContent = game.turn;

  $("keeper-progress").innerHTML = "Keepers " + KEEPERS.map((k, i) =>
    `<span class="keeper-pip ${i < game.keeperIndex ? "beaten" : i === game.keeperIndex ? "current" : ""}"
       title="${k.name}">${i < game.keeperIndex ? "✓" : COURTS[k.court].glyph}</span>`).join("");

  $("opponent-portrait").innerHTML = keeperPortrait(keeper, game.keeperIndex);
  $("opponent-name").textContent = keeper.name;
  $("opponent-title").textContent = keeper.title;
  $("opponent-hp-fill").style.width = `${Math.max(0, (game.enemyHp / game.enemyMaxHp) * 100)}%`;
  $("opponent-hp-text").textContent = `♥ ${game.enemyHp} / ${game.enemyMaxHp}`;
  $("opponent-chips").innerHTML = chipsHtml([
    { kind: "shield", icon: "🛡", label: "Shield", amount: game.enemyShield },
    { kind: "burn", icon: "🔥", label: "Burn", amount: game.enemyBurn },
    { kind: "poison", icon: "☠", label: "Poison", amount: game.enemyPoison },
    { kind: "weaken", icon: "▼", label: "Weakened", amount: game.enemyWeaken },
  ]);

  const move = game.intent;
  const amount = game.intentAmount;
  const label = move.kind === "strike" && amount !== move.amount
    ? `Strike for ${amount} (weakened from ${move.amount})` : move.label;
  els.intent.className = move.kind === "strike" ? "" : "calm";
  els.intent.innerHTML = `
    <div class="intent-label">👁 ${keeper.name.split(" ")[0].toUpperCase()} INTENDS</div>
    <div class="intent-main">${INTENT_ICONS[move.kind]} ${label}</div>
    <div class="intent-hint">${move.hint}</div>`;

  els.opponentHand.innerHTML = Array.from({ length: keeper.handSize }, (_, i) =>
    `<div class="card-back" style="transform: rotate(${(i - (keeper.handSize - 1) / 2) * 7}deg)"></div>`).join("");

  // Court Resonance tracker
  els.resonance.innerHTML = `<h4>◆ COURT RESONANCE</h4>` + Object.entries(COURTS).map(([key, court]) => {
    const count = game.courtsThisTurn.filter((c) => c === key).length;
    return `<div class="res-row ${count ? "lit" : ""}" style="color:${court.color}">
      <span class="res-dot"><span>${court.glyph}</span></span> ${court.name}
      ${count >= 2 ? "· +2 active!" : count === 1 ? "· one more = +2" : ""}</div>`;
  }).join("") + `<div class="res-note">2nd card of a court: <b>+2 power</b>.<br>All 4 courts: <b>Grand Harmony</b>!</div>`;

  const courtCounts = {};
  for (const id of game.deckList) {
    const c = cardById(id).court;
    courtCounts[c] = (courtCounts[c] || 0) + 1;
  }
  document.getElementById("deck-panel").innerHTML =
    `<h4>🃏 YOUR DECK · ${game.deckList.length}</h4>` +
    Object.entries(COURTS).map(([key, court]) =>
      `<div class="res-row" style="color:${court.color}">
        <span class="res-dot"><span>${court.glyph}</span></span> ${court.name} × ${courtCounts[key] || 0}</div>`).join("") +
    `<div class="res-note">Win a duel to <b>draft</b> a new card.<br>Score: damage ×10, duels +250.</div>`;

  els.playedRow.innerHTML = game.playedThisTurn.map((id) => {
    const card = cardById(id);
    const court = COURTS[card.court];
    return `<div class="played-mini court-${card.court}" style="border-color:${court.color}">
      <div class="pm-glyph" style="color:${court.color}">${court.glyph}</div>
      <div class="pm-name">${card.name}</div>
      <div class="pm-power" style="color:${court.color}">${card.power}</div></div>`;
  }).join("");

  $("player-portrait").innerHTML = playerPortrait();
  $("player-hp-fill").style.width = `${Math.max(0, (game.playerHp / game.playerMaxHp) * 100)}%`;
  $("player-hp-text").textContent = `♥ ${game.playerHp} / ${game.playerMaxHp}`;
  $("player-chips").innerHTML = chipsHtml([
    { kind: "shield", icon: "🛡", label: "Shield", amount: game.playerShield },
    { kind: "burn", icon: "🔥", label: "Burn", amount: game.playerBurn },
    { kind: "poison", icon: "☠", label: "Poison", amount: game.playerPoison },
    { kind: "strength", icon: "▲", label: "Strength", amount: game.strength },
  ]);
  $("energy-orbs").innerHTML = `<span class="energy-label">ENERGY</span>` +
    Array.from({ length: Math.max(3, game.energy) }, (_, i) =>
      `<span class="orb ${i < game.energy ? "full" : ""}">◆</span>`).join("") +
    `<span class="energy-label">${game.energy} / 3</span>`;

  $("draw-pile").innerHTML =
    `<div><div class="pile-count">${game.drawPile.length}</div><div class="pile-label">DRAW</div></div>`;
  $("discard-pile").innerHTML =
    `<div><div class="pile-count">${game.discardPile.length}</div><div class="pile-label">DISCARD</div></div>`;
  $("btn-end-turn").disabled = game.phase !== "duel" || !!game.enemyActing;

  // The hand, fanned; resonant and unaffordable cards are marked.
  els.hand.innerHTML = "";
  const n = game.hand.length;
  game.hand.forEach((id, i) => {
    const card = cardById(id);
    const el = cardElement(card, {
      keyHint: i + 1,
      resonant: game.courtsThisTurn.includes(card.court),
      affordable: card.cost <= game.energy && !game.enemyActing,
      rotation: n > 1 ? (i - (n - 1) / 2) * 3.8 : 0,
      dealDelay: i * 55,
    });
    el.addEventListener("click", () => onPlayCard(i, el));
    els.hand.appendChild(el);
  });
}

export function renderDraft(game, onChoose) {
  const beaten = KEEPERS[game.keeperIndex];
  const next = KEEPERS[game.keeperIndex + 1];
  $("draft-title").textContent = "⚔ DUEL WON!";
  $("draft-sub").innerHTML =
    `${beaten.name} yields. <b style="color:#ffd98a">+${beaten.gold} gold</b> · you heal 6.<br>` +
    `Draft one card into your deck — next: <b>${next.name}</b> (♥ ${next.hp}).`;
  const row = $("draft-cards");
  row.innerHTML = "";
  game.draftChoices.forEach((id) => {
    const el = cardElement(cardById(id), {});
    el.addEventListener("click", () => onChoose(id));
    row.appendChild(el);
  });
}

export function renderEnd(game, won) {
  $("end-art").textContent = won ? "🏆" : "💀";
  const title = $("end-title");
  title.textContent = won ? "✦ GRAND VICTORY ✦" : "DEFEAT";
  title.className = `screen-title${won ? "" : " defeat"}`;
  $("end-sub").innerHTML = won
    ? "The Ashen Sovereign kneels. All four courts sing your name —<br>you are the new Keeper of Emberfall."
    : `${game.keeper.name} was too strong this time. The courts remember every challenger —<br>shuffle up and duel again.`;
  $("end-stats").innerHTML = [
    [game.score.toLocaleString("en-US"), "FINAL SCORE"],
    [`${won ? 5 : game.keeperIndex} / 5`, "KEEPERS BEATEN"],
    [game.gold, "GOLD WON"],
    [game.harmonies, "GRAND HARMONIES"],
    [game.deckList.length, "DECK SIZE"],
  ].map(([v, k]) => `<div class="end-stat"><div class="v">${v}</div><div class="k">${k}</div></div>`).join("");
}

let logTimer = null;
export function setLog(text) {
  els.log.textContent = text;
  els.log.style.opacity = "1";
  clearTimeout(logTimer);
  logTimer = setTimeout(() => { els.log.style.opacity = ".75"; }, 2600);
}

export function floater(text, x, y, color = "#ffd98a", size = 30) {
  const el = document.createElement("div");
  el.className = "floater";
  el.textContent = text;
  el.style.left = `${x}px`; el.style.top = `${y}px`;
  el.style.color = color; el.style.fontSize = `${size}px`;
  els.floaters.appendChild(el);
  setTimeout(() => el.remove(), 1300);
}

export function bannerFlash(text, ms = 1150) {
  els.banner.textContent = text;
  els.banner.classList.remove("hidden");
  els.banner.style.animation = "none";
  void els.banner.offsetWidth;
  els.banner.style.animation = "";
  setTimeout(() => els.banner.classList.add("hidden"), ms);
}

export function shakeStage() {
  const stage = $("stage");
  stage.classList.remove("shake");
  void stage.offsetWidth;
  stage.classList.add("shake");
}

export function flashPortrait(who) {
  const el = $(who === "player" ? "player-card" : "opponent-card");
  el.classList.remove("hit-flash");
  void el.offsetWidth;
  el.classList.add("hit-flash");
}
