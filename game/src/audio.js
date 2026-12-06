// Sound: tiny WebAudio synth blips, no files. Silent until the first
// gesture creates the context; every call is safe before that.
let ctx = null;

function ac() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

function tone(freq, durMs, type, gain) {
  const c = ac();
  if (!c) return;
  try {
    if (c.state === 'suspended') void c.resume();
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + durMs / 1000);
    o.connect(g);
    g.connect(c.destination);
    o.start();
    o.stop(c.currentTime + durMs / 1000);
  } catch {
    // Sound is garnish; a failure never breaks the game.
  }
}

export function blip() {
  tone(620, 70, 'sine', 0.08);
}

export function thud() {
  tone(140, 160, 'triangle', 0.12);
}

export function chime() {
  tone(660, 140, 'sine', 0.1);
  setTimeout(() => tone(990, 220, 'sine', 0.1), 110);
}
