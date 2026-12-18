// Emberfall Duel — all artwork is drawn in code as inline SVG:
// card scenes per court and kind, and hooded portraits for every duelist.
import { COURTS } from "./cards.js";

const SKIES = {
  ember: ["#3d1206", "#8a2f0e", "#ff9d3c"],
  tide:  ["#06263d", "#0f5e8a", "#5fd2ff"],
  thorn: ["#122e08", "#2f6e1e", "#a8e063"],
  star:  ["#1c0b3d", "#4a2390", "#c99aff"],
};

function hashSeed(text) {
  let h = 2166136261;
  for (const ch of text) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822519); return ((h >>> 9) % 1000) / 1000; };
}

function kindIcon(kind, color) {
  if (kind === "strike") return `
    <g transform="translate(70 34) rotate(38)">
      <path d="M0 -30 L6 -12 L3 16 L-3 16 L-6 -12 Z" fill="#f4f7ff" stroke="#8a93b8" stroke-width="1.6"/>
      <rect x="-13" y="16" width="26" height="5" rx="2.5" fill="${color}"/>
      <rect x="-3" y="21" width="6" height="11" rx="3" fill="#5a3a1c"/>
      <circle cx="0" cy="36" r="4.5" fill="${color}"/>
    </g>`;
  if (kind === "guard") return `
    <g transform="translate(70 40)">
      <path d="M0 -32 L26 -22 V6 Q26 26 0 38 Q-26 26 -26 6 V-22 Z"
        fill="${color}" fill-opacity=".32" stroke="${color}" stroke-width="3.4"/>
      <path d="M0 -22 L17 -15 V5 Q17 19 0 28 Q-17 19 -17 5 V-15 Z"
        fill="none" stroke="#ffffff" stroke-opacity=".65" stroke-width="2"/>
      <circle cx="0" cy="2" r="6" fill="#ffffff" fill-opacity=".9"/>
    </g>`;
  return `
    <g transform="translate(70 40)" fill="${color}">
      <path d="M0 -34 L7 -9 L32 -9 L12 5 L19 30 L0 15 L-19 30 L-12 5 L-32 -9 L-7 -9 Z"
        fill-opacity=".9" stroke="#ffffff" stroke-opacity=".7" stroke-width="1.6"/>
      <circle cx="0" cy="0" r="6" fill="#ffffff"/>
    </g>`;
}

// A little painted scene for a card face: court sky, moon, hills, glyph, icon.
export function cardArt(card) {
  const [deep, mid, bright] = SKIES[card.court];
  const rnd = hashSeed(card.id);
  let stars = "";
  for (let i = 0; i < 16; i++) {
    stars += `<circle cx="${(rnd() * 140).toFixed(0)}" cy="${(rnd() * 52).toFixed(0)}"
      r="${(0.8 + rnd() * 1.5).toFixed(1)}" fill="#ffffff" fill-opacity="${(0.35 + rnd() * 0.6).toFixed(2)}"/>`;
  }
  const moonX = 22 + rnd() * 96;
  return `<svg viewBox="0 0 140 84" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="sky-${card.id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${deep}"/><stop offset=".62" stop-color="${mid}"/>
      <stop offset="1" stop-color="${bright}"/></linearGradient></defs>
    <rect width="140" height="84" fill="url(#sky-${card.id})"/>${stars}
    <circle cx="${moonX.toFixed(0)}" cy="19" r="11" fill="#fff6da" fill-opacity=".92"/>
    <circle cx="${(moonX - 5).toFixed(0)}" cy="15" r="9" fill="${mid}" fill-opacity=".55"/>
    <path d="M0 84 L34 52 L66 72 L98 48 L140 74 V84 Z" fill="#0d0618" fill-opacity=".82"/>
    <path d="M0 84 L48 62 L92 78 L140 60 V84 Z" fill="#070310" fill-opacity=".92"/>
    <text x="70" y="80" text-anchor="middle" font-size="17" fill="${bright}"
      fill-opacity=".85" font-weight="900">${COURTS[card.court].glyph}</text>
    ${kindIcon(card.kind, bright)}
  </svg>`;
}

// Hooded duelist portrait; court colour and crown style set them apart.
export function portrait({ court, crown = false, sovereign = false }) {
  const [deep, mid, bright] = SKIES[court];
  const crownShape = sovereign
    ? `<path d="M28 26 L40 6 L52 22 L64 2 L76 22 L88 6 L100 26 L96 36 H32 Z"
         fill="#ffd98a" stroke="#a86e14" stroke-width="2"/>
       <circle cx="64" cy="16" r="5" fill="#ff5c7a"/><circle cx="40" cy="24" r="4" fill="#5fd2ff"/>
       <circle cx="88" cy="24" r="4" fill="#a8e063"/>`
    : crown
      ? `<path d="M38 30 L50 14 L64 28 L78 14 L90 30 L86 38 H42 Z" fill="${bright}"
           stroke="#ffffff" stroke-opacity=".6" stroke-width="1.6"/>`
      : `<circle cx="64" cy="24" r="7" fill="${bright}"/>`;
  return `<svg viewBox="0 0 128 128" aria-hidden="true">
    <defs><radialGradient id="bg-${court}-${sovereign ? "s" : crown ? "c" : "p"}" cx=".5" cy=".34" r=".95">
      <stop offset="0" stop-color="${mid}"/><stop offset="1" stop-color="${deep}"/></radialGradient></defs>
    <rect width="128" height="128" fill="url(#bg-${court}-${sovereign ? "s" : crown ? "c" : "p"})"/>
    <circle cx="64" cy="56" r="44" fill="none" stroke="${bright}" stroke-opacity=".5" stroke-width="2"/>
    <circle cx="64" cy="56" r="50" fill="none" stroke="${bright}" stroke-opacity=".22" stroke-width="5"/>
    <path d="M18 128 Q22 88 64 82 Q106 88 110 128 Z" fill="#170b2b"/>
    <path d="M18 128 Q22 88 64 82 Q106 88 110 128" fill="none" stroke="${bright}" stroke-width="3"/>
    <path d="M64 26 Q96 30 94 66 Q92 96 64 100 Q36 96 34 66 Q32 30 64 26 Z" fill="#241238"
      stroke="${bright}" stroke-width="2.6"/>
    <ellipse cx="64" cy="64" rx="21" ry="25" fill="#f2c99a"/>
    <path d="M43 58 Q64 40 85 58 L85 48 Q64 32 43 48 Z" fill="#170b2b"/>
    <circle cx="56" cy="64" r="3.2" fill="#241238"/><circle cx="72" cy="64" r="3.2" fill="#241238"/>
    <path d="M57 79 Q64 84 71 79" fill="none" stroke="#8a4a2a" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="48" cy="73" r="4.4" fill="#ff9d8a" fill-opacity=".55"/>
    <circle cx="80" cy="73" r="4.4" fill="#ff9d8a" fill-opacity=".55"/>
    ${crownShape}
    <text x="64" y="122" text-anchor="middle" font-size="17" font-weight="900" fill="${bright}">${COURTS[court].glyph}</text>
  </svg>`;
}

export const playerPortrait = () => portrait({ court: "ember", crown: true });
export const keeperPortrait = (keeper, index) =>
  portrait({ court: keeper.court, crown: index >= 2, sovereign: index === 4 });
