// Emberfall Duel — entry point: input, screen flow, event feedback, embers.
import { COURTS, cardById } from "./cards.js";
import { Duel } from "./duel.js";
import { sfx, startMusic, toggleMute } from "./audio.js";
import {
  els, showScreen, cardElement, renderTable, renderDraft, renderEnd,
  setLog, floater, bannerFlash, shakeStage, flashPortrait,
} from "./render.js";
import { stagedGame } from "./shots.js";

const params = new URLSearchParams(location.search);
const shot = params.get("shot");
let seed = params.has("seed") ? Number(params.get("seed")) : (Math.random() * 1e9) | 0;
if (shot) document.body.classList.add("no-anim");
let game = shot ? stagedGame(shot, seed) : new Duel(seed);

const ENEMY_POS = [250, 150];
const PLAYER_POS = [300, 468];

function refresh() {
  if (game.phase === "duel") { showScreen("table"); renderTable(game, playFromHand); }
  else if (game.phase === "draft") { showScreen("draft"); renderDraft(game, chooseDraft); }
  else if (game.phase === "won" || game.phase === "lost") {
    showScreen("end"); renderEnd(game, game.phase === "won");
  } else showScreen("title");
}

function playFromHand(index, el) {
  startMusic();
  const card = cardById(game.hand[index]);
  if (!card) return;
  if (card.cost > game.energy || game.enemyActing) {
    sfx.denied();
    setLog(`Not enough energy for ${card.name} (costs ${card.cost}, you have ${game.energy}).`);
    if (el) { el.classList.add("shake"); setTimeout(() => el.classList.remove("shake"), 450); }
    return;
  }
  if (el) el.classList.add("playing");
  setTimeout(() => { if (game.playCard(index)) refresh(); }, el ? 190 : 0);
}

function chooseDraft(cardId) {
  sfx.trick();
  game.chooseDraft(cardId);
  bannerFlash(`DUEL ${game.keeperIndex + 1} — ${game.keeper.name.toUpperCase()}`, 1400);
  setLog(`${game.keeper.name} awaits. Read the intent banner!`);
  refresh();
}

function handleEvent(type, data) {
  switch (type) {
    case "draw": sfx.draw(); break;
    case "log": setLog(data); break;
    case "turn":
      if (game.turn > 1) setLog(`Turn ${game.turn} — ${game.keeper.name} intends: ${game.intent.label}.`);
      break;
    case "played":
      sfx.play();
      setLog(data.resonant
        ? `${data.card.name} resonates with the ${COURTS[data.card.court].name} Court — +2 power!`
        : `You play ${data.card.name}.`);
      break;
    case "dice": floater(`🎲 ${data}`, 640, 330, "#c99aff", 34); break;
    case "damage": {
      const [x, y] = data.who === "enemy" ? ENEMY_POS : PLAYER_POS;
      floater(`-${data.amount}`, x, y, data.who === "enemy" ? "#ffb84d" : "#ff7a6b", 38);
      flashPortrait(data.who);
      if (data.who === "enemy") sfx.strike(); else { sfx.hurt(); shakeStage(); }
      break;
    }
    case "blocked": {
      const [x, y] = data.who === "enemy" ? ENEMY_POS : PLAYER_POS;
      floater(`🛡 blocked ${data.amount}`, x, y + 42, "#bfe3ff", 21);
      break;
    }
    case "shield":
      sfx.guard();
      floater(`🛡 +${data.amount} Shield`,
        ...(data.who === "enemy" ? ENEMY_POS : PLAYER_POS), "#bfe3ff", 24);
      break;
    case "heal": sfx.heal(); floater(`♥ +${data}`, ...PLAYER_POS, "#7ee08a", 30); break;
    case "status": {
      const icons = { burn: "🔥 Burn", poison: "☠ Poison", weaken: "▼ Weakened", strength: "▲ Strength" };
      const colors = { burn: "#ff9d5c", poison: "#a8e063", weaken: "#c99aff", strength: "#ffd98a" };
      floater(`${icons[data.kind]} +${data.amount}`,
        ...(data.who === "enemy" ? ENEMY_POS : PLAYER_POS), colors[data.kind], 24);
      if (data.kind === "poison" || data.kind === "burn") sfx.poison();
      break;
    }
    case "statusTick":
      setLog(`${data.who === "enemy" ? game.keeper.name : "You"} ${data.who === "enemy" ? "takes" : "take"} ${data.amount} ${data.kind} damage.`);
      break;
    case "resonance": sfx.resonance(); break;
    case "harmony":
      sfx.harmony();
      bannerFlash("✦ GRAND HARMONY ✦");
      setLog("All four courts in one turn — Grand Harmony: 8 damage and draw 2!");
      break;
    case "denied": sfx.denied(); break;
    case "enemyTurn":
      setLog(`${game.keeper.name} acts: ${game.intent.label}…`);
      refresh();
      break;
    case "enemyStrike": setLog(`${game.keeper.name} strikes for ${data}!`); break;
    case "enemyCharge":
      sfx.trick();
      setLog(`${game.keeper.name} is charging a huge strike — guard next turn!`);
      break;
    case "thorns": floater(`✿ thorns ${data}`, ...ENEMY_POS, "#a8e063", 22); break;
    case "duelWon": sfx.win(); bannerFlash("⚔ DUEL WON ⚔"); break;
    case "runWon": sfx.win(); break;
    case "runLost": sfx.lose(); shakeStage(); break;
    case "render": refresh(); break;
  }
  if (["damage", "shield", "heal", "status", "played"].includes(type) && game.phase === "duel") {
    renderTable(game, playFromHand);
  }
  if (["duelWon", "runWon", "runLost"].includes(type)) {
    setTimeout(refresh, type === "duelWon" ? 950 : 650);
  }
};

// ---------- title screen dressing ----------
document.getElementById("title-courts").innerHTML = Object.values(COURTS)
  .map((c) => `<span style="color:${c.color}" title="${c.name} Court — ${c.motto}">${c.glyph}</span>`).join("");
const titleCards = document.getElementById("title-cards");
["ashen-comet", "tidal-crush", "venom-bloom", "nova-heart"].forEach((id, i) => {
  const el = cardElement(cardById(id), { rotation: (i - 1.5) * 3.4 });
  el.style.animationDelay = `${i * 0.45}s`;
  titleCards.appendChild(el);
});
document.getElementById("seed-label").textContent = params.has("seed") ? seed : "random";

// ---------- buttons & keys ----------
function beginRun() {
  startMusic(); sfx.click();
  game = new Duel(seed);
  game.onEvent = handleEvent;
  game.startRun();
  bannerFlash(`DUEL 1 — ${game.keeper.name.toUpperCase()}`, 1400);
  setLog("Click a card to play it. Watch the intent banner — guard before big strikes!");
  refresh();
}
document.getElementById("btn-start").addEventListener("click", beginRun);
document.getElementById("btn-again").addEventListener("click", () => { seed = (Math.random() * 1e9) | 0; beginRun(); });
document.getElementById("btn-to-title").addEventListener("click", () => { game.phase = "title"; refresh(); });
document.getElementById("btn-restart").addEventListener("click", () => { seed = (Math.random() * 1e9) | 0; beginRun(); });
document.getElementById("btn-end-turn").addEventListener("click", () => { startMusic(); game.endTurn(); });
document.getElementById("btn-skip-draft").addEventListener("click", () => chooseDraft(null));
document.getElementById("btn-seed").addEventListener("click", () => {
  seed = (Math.random() * 1e9) | 0;
  document.getElementById("seed-label").textContent = seed;
  sfx.click();
});
const help = els.help;
const toggleHelp = (show) => help.classList.toggle("hidden", !show);
document.getElementById("btn-how").addEventListener("click", () => toggleHelp(true));
document.getElementById("btn-help").addEventListener("click", () => toggleHelp(true));
document.getElementById("btn-close-help").addEventListener("click", () => toggleHelp(false));
help.addEventListener("click", (e) => { if (e.target === help) toggleHelp(false); });
const muteBtn = document.getElementById("btn-mute");
function flipMute() { muteBtn.textContent = toggleMute() ? "✕" : "♪"; }
muteBtn.addEventListener("click", flipMute);

document.addEventListener("keydown", (e) => {
  if (e.key === "h" || e.key === "H" || e.key === "Escape") {
    toggleHelp(help.classList.contains("hidden") && e.key !== "Escape");
    return;
  }
  if (e.key === "m" || e.key === "M") { flipMute(); return; }
  if (game.phase === "title" && (e.key === "Enter" || e.key === " ")) { beginRun(); return; }
  if (game.phase !== "duel") return;
  if (e.key >= "1" && e.key <= "7") {
    const i = Number(e.key) - 1;
    if (i < game.hand.length) playFromHand(i, els.hand.children[i]);
  } else if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    startMusic();
    game.endTurn();
  } else if (e.key === "r" || e.key === "R") {
    seed = (Math.random() * 1e9) | 0;
    beginRun();
  }
});

// ---------- drifting embers behind everything ----------
const canvas = document.getElementById("embers");
const ctx2d = canvas.getContext("2d");
const particles = Array.from({ length: 90 }, () => ({
  x: Math.random() * 1280, y: Math.random() * 720,
  r: 0.8 + Math.random() * 2.4, vy: -(0.16 + Math.random() * 0.5),
  sway: Math.random() * Math.PI * 2, hue: 24 + Math.random() * 30,
}));
function drawEmbers(t) {
  ctx2d.clearRect(0, 0, 1280, 720);
  for (const p of particles) {
    p.y += p.vy;
    p.x += Math.sin(t / 900 + p.sway) * 0.24;
    if (p.y < -6) { p.y = 726; p.x = Math.random() * 1280; }
    const glow = 0.35 + 0.3 * Math.sin(t / 420 + p.sway);
    ctx2d.beginPath();
    ctx2d.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx2d.fillStyle = `hsla(${p.hue}, 95%, 64%, ${glow})`;
    ctx2d.fill();
  }
  requestAnimationFrame(drawEmbers);
}
requestAnimationFrame(drawEmbers);

// Fit the 1280×720 stage into smaller windows without distorting it.
function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720, 1.6);
  document.getElementById("stage").style.transform = `scale(${scale})`;
}
addEventListener("resize", fitStage);
fitStage();

game.onEvent = handleEvent;
if (shot === "table") setLog("Bram intends a 10-damage strike — your Ember Wall would resonate (+2)!");
refresh();
