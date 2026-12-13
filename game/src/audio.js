// Every sound is synthesised with WebAudio: water, casts, bites, the reel's
// ratchet and the small brass bell that rings when a fish lands. No files.

let ctx = null;
let master = null;
let wavesOn = false;

export function wakeAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  startWaves();
}

function noiseBuffer(seconds) {
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function startWaves() {
  if (wavesOn || !ctx) return;
  wavesOn = true;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(4);
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = 0.045;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.028;
  lfo.connect(lfoGain).connect(gain.gain);
  src.connect(filter).connect(gain).connect(master);
  src.start();
  lfo.start();
}

function blip(freqFrom, freqTo, seconds, type, volume) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const now = ctx.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), now + seconds);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  osc.connect(gain).connect(master);
  osc.start(now);
  osc.stop(now + seconds + 0.02);
}

function splashNoise(seconds, volume, cutoff) {
  if (!ctx) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(seconds);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = cutoff;
  filter.Q.value = 0.8;
  const gain = ctx.createGain();
  const now = ctx.currentTime;
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  src.connect(filter).connect(gain).connect(master);
  src.start(now);
}

export const sfx = {
  cast() { splashNoise(0.35, 0.10, 1600); blip(900, 300, 0.28, 'sine', 0.05); },
  plip() { blip(620, 180, 0.16, 'sine', 0.16); splashNoise(0.12, 0.05, 2400); },
  nibble() { blip(480, 260, 0.09, 'sine', 0.07); },
  take() { blip(300, 90, 0.3, 'triangle', 0.22); splashNoise(0.3, 0.16, 900); },
  strike() { splashNoise(0.2, 0.14, 2000); blip(700, 1400, 0.12, 'sine', 0.08); },
  reelClick(fast) { blip(fast ? 2100 : 1500, 900, 0.03, 'square', 0.035); },
  strain() { blip(140, 110, 0.18, 'sawtooth', 0.05); },
  snap() { blip(1800, 200, 0.25, 'square', 0.14); splashNoise(0.2, 0.1, 3000); },
  leap() { splashNoise(0.45, 0.2, 1100); },
  landed() {
    blip(1320, 1320, 0.5, 'sine', 0.12);
    setTimeout(() => blip(1760, 1760, 0.6, 'sine', 0.1), 110);
    splashNoise(0.25, 0.12, 700);
  },
  coin() { blip(1560, 1560, 0.09, 'square', 0.06); setTimeout(() => blip(2090, 2090, 0.16, 'square', 0.06), 70); },
  denied() { blip(220, 160, 0.18, 'triangle', 0.1); },
  gull() { blip(1150, 760, 0.32, 'sine', 0.045); setTimeout(() => blip(1250, 820, 0.28, 'sine', 0.035), 190); },
};
