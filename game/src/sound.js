// Tiny sound kit for Lanternwick. Every sound is a few oscillator notes
// made up on the spot; there are no audio files and no network calls.
// The mute choice is remembered in localStorage.
import { MUTE_KEY } from './config.js';

let audioCtx = null;
let muted = false;

try {
  muted = window.localStorage.getItem(MUTE_KEY) === '1';
} catch (err) {
  muted = false;
}

export function isMuted() {
  return muted;
}

export function setMuted(value) {
  muted = !!value;
  try {
    window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch (err) {
    // A browser that refuses storage still gets the in-memory choice.
  }
  return muted;
}

export function toggleMuted() {
  return setMuted(!muted);
}

function context() {
  if (muted) return null;
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  } catch (err) {
    return null;
  }
}

// One short note: a sine or triangle blip that fades out.
function note(freq, start, length, type, gain) {
  const ctx = context();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
    amp.gain.setValueAtTime(0.0001, ctx.currentTime + start);
    amp.gain.exponentialRampToValueAtTime(gain || 0.12, ctx.currentTime + start + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + length);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + length + 0.05);
  } catch (err) {
    // Sound is garnish; a failure here must never break the game.
  }
}

// A note that slides down, for the crow.
function slide(from, to, start, length, gain) {
  const ctx = context();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(from, ctx.currentTime + start);
    osc.frequency.exponentialRampToValueAtTime(to, ctx.currentTime + start + length);
    amp.gain.setValueAtTime(0.0001, ctx.currentTime + start);
    amp.gain.exponentialRampToValueAtTime(gain || 0.07, ctx.currentTime + start + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + length);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + length + 0.05);
  } catch (err) {
    // Sound is garnish; a failure here must never break the game.
  }
}

export const sfx = {
  click() {
    note(660, 0, 0.07, 'triangle', 0.08);
  },
  pickup() {
    note(523, 0, 0.1, 'sine', 0.1);
    note(784, 0.07, 0.14, 'sine', 0.1);
  },
  talk() {
    note(392, 0, 0.09, 'triangle', 0.07);
    note(330, 0.08, 0.1, 'triangle', 0.06);
  },
  caw() {
    slide(900, 420, 0, 0.16, 0.09);
    slide(820, 380, 0.16, 0.18, 0.08);
  },
  unlock() {
    note(311, 0, 0.09, 'triangle', 0.1);
    note(466, 0.08, 0.16, 'triangle', 0.1);
  },
  oil() {
    slide(300, 520, 0, 0.22, 0.06);
  },
  wind() {
    note(262, 0, 0.1, 'sine', 0.09);
    note(330, 0.09, 0.1, 'sine', 0.09);
    note(392, 0.18, 0.16, 'sine', 0.09);
  },
  wrong() {
    note(196, 0, 0.16, 'sine', 0.08);
    note(165, 0.1, 0.2, 'sine', 0.07);
  },
  light() {
    note(523, 0, 0.12, 'sine', 0.1);
    note(659, 0.1, 0.12, 'sine', 0.1);
    note(784, 0.2, 0.3, 'sine', 0.11);
  },
  win() {
    const seq = [523, 659, 784, 1047];
    seq.forEach((f, i) => note(f, i * 0.13, 0.3, 'sine', 0.11));
  },
  step() {
    note(220, 0, 0.05, 'triangle', 0.04);
  },
};
