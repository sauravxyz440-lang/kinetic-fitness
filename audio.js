// Subtle Web Audio feedback for timers and completed sets (no external files)

let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function beep(freq = 520, duration = 0.08, volume = 0.08, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSetComplete(enabled = true) {
  if (!enabled) return;
  beep(587.33, 0.07, 0.06, 0);
  beep(880, 0.1, 0.06, 0.06);
}

export function playRestDone(enabled = true) {
  if (!enabled) return;
  beep(659.25, 0.12, 0.08, 0);
  beep(783.99, 0.12, 0.08, 0.14);
  beep(1046.5, 0.22, 0.09, 0.28);
}

export function playWorkoutComplete(enabled = true) {
  if (!enabled) return;
  beep(523.25, 0.12, 0.07, 0);
  beep(659.25, 0.12, 0.07, 0.11);
  beep(783.99, 0.14, 0.08, 0.22);
  beep(1046.5, 0.28, 0.09, 0.34);
}
