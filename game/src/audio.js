// Garden Harvest — audio.js
// Synthesised sound effects with plain WebAudio oscillators: no audio files,
// no network. One clear job: short bleeps for plant, water, coin and day.

let audioCtx = null;

export function ensureAudio() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function blip(freq, dur, type, vol) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol || 0.08, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur);
}

export function playSound(name) {
  if (name === 'plant') blip(320, 0.12, 'triangle', 0.09);
  else if (name === 'water') { blip(520, 0.1, 'sine', 0.07); setTimeout(() => blip(660, 0.12, 'sine', 0.07), 90); }
  else if (name === 'coin') { blip(880, 0.09, 'square', 0.06); setTimeout(() => blip(1320, 0.14, 'square', 0.06), 80); }
  else if (name === 'day') { blip(440, 0.15, 'triangle', 0.08); setTimeout(() => blip(554, 0.15, 'triangle', 0.08), 120); setTimeout(() => blip(659, 0.2, 'triangle', 0.08), 240); }
}
