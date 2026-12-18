// Emberfall Duel — the Four Courts, the card pool and the five Keepers.
// Every card is original: name, court, cost and rules invented for this game.

export const COURTS = {
  ember: { name: "Ember", glyph: "▲", color: "#ff7a3c", motto: "Burn bright, strike first" },
  tide:  { name: "Tide",  glyph: "≈", color: "#3fb6e8", motto: "Flow around every blow" },
  thorn: { name: "Thorn", glyph: "✿", color: "#7ac74f", motto: "Patience with teeth" },
  star:  { name: "Star",  glyph: "✦", color: "#c99aff", motto: "Fate, dealt face-up" },
};

// kind: strike | guard | trick.  fx keys are read by the duel engine.
export const CARD_POOL = [
  // --- Ember: raw damage and burn ---
  { id: "cinder-jab",    name: "Cinder Jab",    court: "ember", cost: 1, kind: "strike", power: 6,
    text: "Deal <b>6</b> damage.", fx: { damage: 6 } },
  { id: "flame-lash",    name: "Flame Lash",    court: "ember", cost: 1, kind: "strike", power: 5,
    text: "Deal <b>5</b> damage. Apply <b>2 Burn</b>.", fx: { damage: 5, burn: 2 } },
  { id: "ember-wall",    name: "Ember Wall",    court: "ember", cost: 1, kind: "guard", power: 7,
    text: "Gain <b>7 Shield</b>. Attackers take <b>2</b>.", fx: { shield: 7, thorns: 2 } },
  { id: "pyre-offering", name: "Pyre Offering", court: "ember", cost: 0, kind: "trick", power: 2,
    text: "Gain <b>2 Energy</b>. Take <b>2</b> damage.", fx: { energy: 2, selfDamage: 2 } },
  { id: "ashen-comet",   name: "Ashen Comet",   court: "ember", cost: 3, kind: "strike", power: 16,
    text: "Deal <b>16</b> damage. Apply <b>3 Burn</b>.", fx: { damage: 16, burn: 3 } },
  { id: "kindle",        name: "Kindle",        court: "ember", cost: 0, kind: "trick", power: 1,
    text: "Draw <b>1</b>. Gain <b>1 Energy</b>.", fx: { draw: 1, energy: 1 } },

  // --- Tide: shield, draw, weaken ---
  { id: "wave-slap",     name: "Wave Slap",     court: "tide", cost: 1, kind: "strike", power: 5,
    text: "Deal <b>5</b> damage. Draw <b>1</b>.", fx: { damage: 5, draw: 1 } },
  { id: "deep-current",  name: "Deep Current",  court: "tide", cost: 1, kind: "guard", power: 9,
    text: "Gain <b>9 Shield</b>.", fx: { shield: 9 } },
  { id: "undertow",      name: "Undertow",      court: "tide", cost: 1, kind: "trick", power: 4,
    text: "<b>Weaken 4</b>: the Keeper's next strike hits for 4 less.", fx: { weaken: 4 } },
  { id: "spring-tide",   name: "Spring Tide",   court: "tide", cost: 2, kind: "trick", power: 8,
    text: "Heal <b>8</b>. Draw <b>1</b>.", fx: { heal: 8, draw: 1 } },
  { id: "tidal-crush",   name: "Tidal Crush",   court: "tide", cost: 2, kind: "strike", power: 11,
    text: "Deal <b>11</b> damage. Gain <b>5 Shield</b>.", fx: { damage: 11, shield: 5 } },
  { id: "mist-veil",     name: "Mist Veil",     court: "tide", cost: 0, kind: "guard", power: 4,
    text: "Gain <b>4 Shield</b>.", fx: { shield: 4 } },

  // --- Thorn: poison, thorns, steady growth ---
  { id: "briar-sting",   name: "Briar Sting",   court: "thorn", cost: 1, kind: "strike", power: 4,
    text: "Deal <b>4</b> damage. Apply <b>3 Poison</b>.", fx: { damage: 4, poison: 3 } },
  { id: "bark-armor",    name: "Bark Armor",    court: "thorn", cost: 1, kind: "guard", power: 8,
    text: "Gain <b>8 Shield</b>.", fx: { shield: 8 } },
  { id: "venom-bloom",   name: "Venom Bloom",   court: "thorn", cost: 2, kind: "trick", power: 5,
    text: "Apply <b>5 Poison</b>. Draw <b>1</b>.", fx: { poison: 5, draw: 1 } },
  { id: "root-snare",    name: "Root Snare",    court: "thorn", cost: 1, kind: "trick", power: 3,
    text: "<b>Weaken 3</b> and gain <b>5 Shield</b>.", fx: { weaken: 3, shield: 5 } },
  { id: "thorn-crown",   name: "Thorn Crown",   court: "thorn", cost: 2, kind: "guard", power: 6,
    text: "Gain <b>6 Shield</b> and <b>+2 Strength</b> this duel.", fx: { shield: 6, strength: 2 } },
  { id: "seed-bomb",     name: "Seed Bomb",     court: "thorn", cost: 2, kind: "strike", power: 10,
    text: "Deal <b>10</b> damage. Heal <b>3</b>.", fx: { damage: 10, heal: 3 } },

  // --- Star: fate, energy, big finishes ---
  { id: "starfall",      name: "Starfall",      court: "star", cost: 2, kind: "strike", power: 12,
    text: "Deal <b>12</b> damage.", fx: { damage: 12 } },
  { id: "omen-reading",  name: "Omen Reading",  court: "star", cost: 1, kind: "trick", power: 2,
    text: "Draw <b>2</b> cards.", fx: { draw: 2 } },
  { id: "lucky-dice",    name: "Lucky Dice",    court: "star", cost: 1, kind: "strike", power: 9,
    text: "Deal <b>4–12</b> damage. Fate decides!", fx: { damageDice: [4, 12] } },
  { id: "moon-shield",   name: "Moon Shield",   court: "star", cost: 1, kind: "guard", power: 6,
    text: "Gain <b>6 Shield</b>. Draw <b>1</b>.", fx: { shield: 6, draw: 1 } },
  { id: "nova-heart",    name: "Nova Heart",    court: "star", cost: 3, kind: "strike", power: 15,
    text: "Deal <b>15</b> damage. Heal <b>5</b>.", fx: { damage: 15, heal: 5 } },
  { id: "fate-twist",    name: "Fate Twist",    court: "star", cost: 0, kind: "trick", power: 1,
    text: "Discard your hand, draw <b>5</b>.", fx: { redraw: 5 } },
];

export const cardById = (id) => CARD_POOL.find((c) => c.id === id);

// The deck every run starts with: two courts deep, two courts splashed,
// so resonance is reachable from the very first hand.
export const STARTER_DECK = [
  "cinder-jab", "cinder-jab", "flame-lash", "ember-wall",
  "wave-slap", "deep-current", "deep-current", "mist-veil",
  "briar-sting", "bark-armor", "starfall", "omen-reading",
];

// Five Keepers, each with a readable intent cycle the player can counter.
export const KEEPERS = [
  { name: "Mira of the Shallows", title: "Keeper of Tide · Duel 1 of 5", court: "tide",
    hp: 34, handSize: 4, gold: 18,
    cycle: [
      { kind: "strike", amount: 6, label: "Strike for 6", hint: "A gentle wave — guard or trade blows." },
      { kind: "guard", amount: 7, label: "Guard +7 Shield", hint: "Strike now, or set up your resonance." },
      { kind: "strike", amount: 8, label: "Strike for 8", hint: "Bigger wave. Shield up!" },
    ] },
  { name: "Bram the Briarbound", title: "Keeper of Thorn · Duel 2 of 5", court: "thorn",
    hp: 46, handSize: 5, gold: 24,
    cycle: [
      { kind: "strike", amount: 8, label: "Strike for 8", hint: "Thorns first, questions later." },
      { kind: "hex", amount: 3, label: "Hex: 3 Poison", hint: "Poison ignores shield — end it fast." },
      { kind: "guard", amount: 10, label: "Guard +10 Shield", hint: "Burn and poison slip past shield." },
      { kind: "strike", amount: 10, label: "Strike for 10", hint: "Weaken or guard this one." },
    ] },
  { name: "Sable the Star-Reader", title: "Keeper of Star · Duel 3 of 5", court: "star",
    hp: 54, handSize: 5, gold: 30,
    cycle: [
      { kind: "charge", amount: 0, label: "Charging…", hint: "Something bright is coming. Guard next turn!" },
      { kind: "strike", amount: 15, label: "Starfall Strike 15", hint: "The charged blow — shield everything!" },
      { kind: "guard", amount: 9, label: "Guard +9 Shield", hint: "She rests. Punish with resonance." },
      { kind: "strike", amount: 9, label: "Strike for 9", hint: "A falling star, right at you." },
    ] },
  { name: "Kael the Emberlord", title: "Keeper of Ember · Duel 4 of 5", court: "ember",
    hp: 64, handSize: 6, gold: 38,
    cycle: [
      { kind: "strike", amount: 11, label: "Strike for 11", hint: "The Emberlord does not knock." },
      { kind: "hex", amount: 3, label: "Hex: 3 Burn", hint: "Burn ticks through shield." },
      { kind: "strike", amount: 13, label: "Strike for 13", hint: "Weaken him or eat the fire." },
      { kind: "guard", amount: 12, label: "Guard +12 Shield", hint: "He reloads. Go all-in now." },
    ] },
  { name: "The Ashen Sovereign", title: "Keeper of All Courts · Final Duel", court: "star",
    hp: 82, handSize: 6, gold: 60,
    cycle: [
      { kind: "strike", amount: 12, label: "Strike for 12", hint: "Every court bows to the Sovereign." },
      { kind: "charge", amount: 0, label: "Charging…", hint: "Grand Harmony or a wall of shield — choose!" },
      { kind: "strike", amount: 18, label: "Sovereign Strike 18", hint: "Block this or the run ends here." },
      { kind: "guard", amount: 14, label: "Guard +14 Shield", hint: "Poison and burn still bite." },
      { kind: "hex", amount: 4, label: "Hex: 4 Poison", hint: "A slow death — race it." },
    ] },
];
