// Synthesised night-market sounds: gamelan-ish chimes, a soft wrong
// thud, and a completion jingle. No audio files, no network.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
  return muted;
}

export function isMuted() {
  return muted;
}

function ensureCtx() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// One struck metal note with a bright partial, like a small bonang.
function strike(freq, at, dur, gain) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  for (const [mult, g] of [[1, gain], [2.76, gain * 0.35], [5.4, gain * 0.12]]) {
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq * mult;
    amp.gain.setValueAtTime(g, at);
    amp.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(amp).connect(ac.destination);
    osc.start(at);
    osc.stop(at + dur + 0.05);
  }
}

// Pelog-flavoured ladder; each find chime climbs with the streak.
const LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

export function playFind(streak) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const step = LADDER[Math.min(Math.max(streak - 1, 0), LADDER.length - 1)];
  strike(step, ac.currentTime, 0.9, 0.16);
  strike(step * 1.5, ac.currentTime + 0.07, 0.7, 0.08);
}

export function playWrong() {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(140, ac.currentTime);
  osc.frequency.exponentialRampToValueAtTime(70, ac.currentTime + 0.18);
  amp.gain.setValueAtTime(0.14, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.22);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + 0.25);
}

export function playHint() {
  const ac = ensureCtx();
  if (!ac || muted) return;
  strike(1318.5, ac.currentTime, 0.5, 0.07);
  strike(1567.98, ac.currentTime + 0.12, 0.6, 0.07);
}

export function playComplete() {
  const ac = ensureCtx();
  if (!ac || muted) return;
  LADDER.forEach((f, i) => strike(f, ac.currentTime + i * 0.11, 1.1, 0.13));
  strike(1046.5, ac.currentTime + LADDER.length * 0.11, 1.6, 0.16);
}
