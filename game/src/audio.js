// audio.js — original sound effects and a tiny two-note chase loop, synthesized with WebAudio.
// No files, no network: every beep is generated at play time.

let ctx = null;
let musicTimer = null;

function ac() {
  if (!ctx) {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function beep(freq, dur, type = 'square', gain = 0.08, delay = 0) {
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + delay;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur);
}

export function sfxJump() { beep(520, 0.12, 'square', 0.06); beep(700, 0.1, 'square', 0.05, 0.06); }
export function sfxCorn() { beep(880, 0.08, 'triangle', 0.09); beep(1174, 0.12, 'triangle', 0.08, 0.07); }
export function sfxHit() { beep(140, 0.3, 'sawtooth', 0.1); beep(90, 0.4, 'sawtooth', 0.08, 0.05); }
export function sfxSpotted() { beep(330, 0.1, 'square', 0.07); beep(330, 0.1, 'square', 0.07, 0.14); }
export function sfxEscape() { [523, 659, 784, 1046].forEach((f, i) => beep(f, 0.22, 'triangle', 0.09, i * 0.13)); }

// Chase loop: alternating low/high notes while a run is on.
export function startMusic() {
  if (musicTimer) return;
  let beat = 0;
  musicTimer = setInterval(() => {
    const notes = [196, 262, 196, 294];
    beep(notes[beat % 4], 0.16, 'triangle', 0.035);
    beat++;
  }, 300);
}

export function stopMusic() {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}