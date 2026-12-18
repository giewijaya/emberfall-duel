// Emberfall Duel — deterministic staged scenes for screenshots (?shot=…&seed=…).
// Each scene is a real game state rendered by the normal render path.
import { Duel } from "./duel.js";

export function stagedGame(shot, seed) {
  const game = new Duel(seed);
  if (shot === "title") return game;

  if (shot === "table") {
    // Mid-duel against the second Keeper: resonance lit, statuses ticking,
    // a heavy strike telegraphed, five cards in hand with a resonant pair.
    game.startRun();
    game.keeperIndex = 1;
    game.startDuel(1);
    game.score = 1840; game.gold = 18; game.turn = 4;
    game.enemyHp = 29; game.enemyShield = 0;
    game.enemyBurn = 2; game.enemyPoison = 3;
    game.playerHp = 24; game.playerShield = 9; game.strength = 2;
    game.energy = 2;
    game.intentIndex = 3; // Strike for 10
    game.courtsThisTurn = ["ember", "ember", "tide"];
    game.playedThisTurn = ["flame-lash", "cinder-jab", "deep-current"];
    game.hand = ["ember-wall", "briar-sting", "starfall", "wave-slap", "omen-reading"];
    game.drawPile = game.deckList.slice(0, 6);
    game.discardPile = ["mist-veil", "bark-armor", "cinder-jab"];
    return game;
  }

  if (shot === "victory") {
    // The draft after beating the third Keeper — a win screen with choices.
    game.startRun();
    game.keeperIndex = 2;
    game.score = 4210; game.gold = 72; game.playerHp = 21;
    game.deckList.push("flame-lash", "tidal-crush");
    game.phase = "draft";
    game.draftChoices = ["ashen-comet", "spring-tide", "thorn-crown"];
    return game;
  }

  if (shot === "defeat") {
    game.startRun();
    game.keeperIndex = 3;
    game.startDuel(3);
    game.score = 3980; game.gold = 72; game.harmonies = 2;
    game.deckList.push("flame-lash", "tidal-crush", "venom-bloom");
    game.playerHp = 0;
    game.phase = "lost";
    return game;
  }

  return game;
}
