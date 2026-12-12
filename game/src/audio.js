// Tiny synthesized sound effects (WebAudio, no audio files): card snaps, hits that thud,
// a bell that tolls. Created lazily on the first user gesture; M toggles mute.

let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null) {
  if (muted || !ensureCtx()) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export const sfx = {
  card: () => tone(620, 0.09, 'triangle', 0.08, 920),
  hit: () => tone(160, 0.16, 'square', 0.1, 70),
  block: () => tone(320, 0.12, 'triangle', 0.09, 210),
  heal: () => { tone(520, 0.18, 'sine', 0.08); setTimeout(() => tone(780, 0.22, 'sine', 0.08), 90); },
  gold: () => { tone(1180, 0.08, 'square', 0.05); setTimeout(() => tone(1560, 0.12, 'square', 0.05), 60); },
  death: () => tone(300, 0.4, 'sawtooth', 0.07, 60),
  bell: () => { tone(196, 1.4, 'sine', 0.16); tone(294, 1.1, 'sine', 0.07); },
  turn: () => tone(440, 0.1, 'triangle', 0.06, 560),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.1), i * 130)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.36, 'triangle', 0.1), i * 170)),
};
