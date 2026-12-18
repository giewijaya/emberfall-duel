// Emberfall Duel — every sound is synthesized with WebAudio; no audio files.
let ctx = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;

function ensureCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, { type = "sine", dur = 0.18, gain = 0.16, slide = 0, delay = 0 } = {}) {
  if (muted) return;
  try {
    const ac = ensureCtx();
    const t = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ac.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch { /* audio is decoration; never break the duel for it */ }
}

function noise({ dur = 0.16, gain = 0.14, freq = 900, delay = 0 } = {}) {
  if (muted) return;
  try {
    const ac = ensureCtx();
    const t = ac.currentTime + delay;
    const len = Math.floor(ac.sampleRate * dur);
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource(); src.buffer = buffer;
    const filter = ac.createBiquadFilter(); filter.type = "bandpass"; filter.frequency.value = freq;
    const amp = ac.createGain(); amp.gain.value = gain;
    src.connect(filter).connect(amp).connect(ac.destination);
    src.start(t);
  } catch { /* see tone() */ }
}

export const sfx = {
  draw:    () => noise({ dur: 0.1, gain: 0.07, freq: 1800 }),
  play:    () => { noise({ dur: 0.14, gain: 0.11, freq: 1200 }); tone(520, { type: "triangle", dur: 0.12, gain: 0.07, slide: 260 }); },
  strike:  () => { noise({ dur: 0.2, gain: 0.2, freq: 500 }); tone(150, { type: "square", dur: 0.18, gain: 0.11, slide: -80 }); },
  hurt:    () => tone(220, { type: "sawtooth", dur: 0.22, gain: 0.1, slide: -110 }),
  guard:   () => { tone(660, { type: "triangle", dur: 0.22, gain: 0.1 }); tone(990, { type: "triangle", dur: 0.26, gain: 0.07, delay: 0.05 }); },
  trick:   () => [523, 659, 784].forEach((f, i) => tone(f, { type: "sine", dur: 0.16, gain: 0.08, delay: i * 0.055 })),
  resonance: () => [784, 1046].forEach((f, i) => tone(f, { type: "triangle", dur: 0.2, gain: 0.1, delay: i * 0.06 })),
  harmony: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, { type: "triangle", dur: 0.34, gain: 0.11, delay: i * 0.07 })),
  heal:    () => tone(587, { type: "sine", dur: 0.3, gain: 0.09, slide: 220 }),
  poison:  () => tone(330, { type: "sawtooth", dur: 0.2, gain: 0.05, slide: -140 }),
  click:   () => tone(740, { type: "triangle", dur: 0.07, gain: 0.06 }),
  denied:  () => tone(180, { type: "square", dur: 0.14, gain: 0.07 }),
  win:     () => [523, 659, 784, 1046].forEach((f, i) => tone(f, { type: "triangle", dur: 0.42, gain: 0.13, delay: i * 0.13 })),
  lose:    () => [392, 330, 262, 196].forEach((f, i) => tone(f, { type: "triangle", dur: 0.46, gain: 0.12, delay: i * 0.17 })),
};

// A slow ember-lit arpeggio under the duel; starts on first user gesture.
const SCALE = [220, 261.6, 329.6, 392, 493.9, 392, 329.6, 261.6];
export function startMusic() {
  if (musicTimer) return;
  musicTimer = setInterval(() => {
    if (muted || document.hidden) return;
    const f = SCALE[musicStep % SCALE.length];
    tone(f, { type: "triangle", dur: 0.9, gain: 0.028 });
    if (musicStep % 4 === 0) tone(f / 2, { type: "sine", dur: 1.7, gain: 0.035 });
    musicStep++;
  }, 460);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
export const isMuted = () => muted;
