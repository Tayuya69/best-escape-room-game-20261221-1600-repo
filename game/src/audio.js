// audio.js — cheerful parlour sounds, all synthesized with WebAudio.
// No audio files, no network: dial clicks, keypad beeps, chimes, a jingle.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, start, dur, type = "sine", gain = 0.12) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export function clickSound() { tone(880, 0, 0.06, "triangle", 0.06); }
export function dialClickSound() { tone(1400, 0, 0.04, "square", 0.035); }
export function keypadBeepSound(digit) {
  const n = Number(digit);
  tone(620 + (Number.isFinite(n) ? n : 0) * 45, 0, 0.11, "sine", 0.09);
}
export function wrongSound() { tone(196, 0, 0.22, "sawtooth", 0.05); tone(147, 0.1, 0.26, "sawtooth", 0.05); }
export function pickupSound() { tone(1046, 0, 0.1, "triangle", 0.1); tone(1568, 0.08, 0.16, "triangle", 0.1); }
export function unlockSound() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.09, 0.24, "triangle", 0.11));
}
export function crankSound(progress) { tone(300 + progress * 6, 0, 0.07, "square", 0.045); }
export function leverSound(flavour) {
  const base = { mint: 784, berry: 988, lemon: 1175 }[flavour] || 880;
  tone(base, 0, 0.18, "triangle", 0.11);
  tone(base * 1.5, 0.07, 0.2, "triangle", 0.07);
}
export function victoryJingle() {
  [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.13, 0.34, "triangle", 0.12));
}
export function freezerHumSound() { tone(96, 0, 0.7, "sine", 0.05); tone(144, 0, 0.7, "sine", 0.03); }
