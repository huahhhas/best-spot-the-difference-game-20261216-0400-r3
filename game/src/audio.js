// Tiny WebAudio chimes, created lazily on the first click so the page
// never makes a sound (or a network request) before the player asks.
let ctx = null;
let muted = false;

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function tone(freq, at, dur, type = "sine", gain = 0.12) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ctx.currentTime + at);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(ctx.currentTime + at); osc.stop(ctx.currentTime + at + dur + 0.02);
  } catch { /* sound is decoration; never break the game for it */ }
}

export const sfx = {
  found(streak) { tone(660 + streak * 40, 0, 0.16); tone(990 + streak * 40, 0.07, 0.22); },
  wrong() { tone(180, 0, 0.18, "triangle", 0.1); },
  hint() { tone(880, 0, 0.12); tone(1174, 0.1, 0.18); },
  complete() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.3)); },
  click() { tone(520, 0, 0.06, "triangle", 0.06); },
};
