import { GONG_VOLUME } from './constants';

/** Overtones of a thick brass plate, as [ratio, loudness, seconds]. They are not in tune, which is what makes it a school bell. */
const PLATE: ReadonlyArray<readonly [number, number, number]> = [
  [1, 1, 2.6],
  [1.52, 0.7, 2.1],
  [2.11, 0.55, 1.7],
  [2.79, 0.5, 1.2],
  [3.93, 0.34, 0.8],
  [5.4, 0.22, 0.45],
];
const PLATE_HZ = 392;
const STRIKE_SECONDS = 0.05;

let context: AudioContext | undefined;

export function audio(): AudioContext | undefined {
  if (typeof AudioContext === 'undefined') return undefined;
  context ??= new AudioContext();
  // Browsers start it suspended until the visitor presses something. This only ever runs from a press.
  if (context.state === 'suspended') void context.resume();
  return context;
}

function tone(ctx: AudioContext, out: AudioNode, hz: number, loudness: number, seconds: number, at: number): void {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.frequency.value = hz;
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(loudness, at + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  oscillator.connect(gain).connect(out);
  oscillator.start(at);
  oscillator.stop(at + seconds);
}

/** One hit on the brass gong. Made in the browser, so there is no sound file to load. Call it only from a press. */
export function playGong(): void {
  const ctx = audio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const out = ctx.createGain();
  out.gain.value = GONG_VOLUME / PLATE.length;
  out.connect(ctx.destination);
  PLATE.forEach(([ratio, loudness, seconds]) => {
    tone(ctx, out, PLATE_HZ * ratio, loudness, seconds, now);
    // A second voice a hair apart gives the slow "wong-wong" of a real plate.
    tone(ctx, out, PLATE_HZ * ratio * 1.004, loudness * 0.6, seconds, now);
  });
  // The wooden hammer.
  tone(ctx, out, 140, 2.4, STRIKE_SECONDS, now);
}

export type DrumId = 'stomp' | 'bench' | 'dabba' | 'ghungroo' | 'dha' | 'na';

/** What each drum is made of: a pitch that falls (the skin, or the wood) and a puff of filtered noise (the slap). */
interface Drum {
  from: number;
  to: number;
  seconds: number;
  body: number;
  shape: OscillatorType;
  noiseHz: number;
  noiseSeconds: number;
  noise: number;
}
const DRUMS: Record<DrumId, Drum> = {
  stomp: { from: 96, to: 41, seconds: 0.2, body: 1, shape: 'sine', noiseHz: 420, noiseSeconds: 0.03, noise: 0.25 },
  bench: { from: 235, to: 104, seconds: 0.11, body: 0.62, shape: 'triangle', noiseHz: 1300, noiseSeconds: 0.028, noise: 0.5 },
  dabba: { from: 1960, to: 1720, seconds: 0.13, body: 0.11, shape: 'square', noiseHz: 4300, noiseSeconds: 0.09, noise: 0.34 },
  ghungroo: { from: 5230, to: 5180, seconds: 0.07, body: 0.05, shape: 'triangle', noiseHz: 8200, noiseSeconds: 0.05, noise: 0.26 },
  dha: { from: 150, to: 58, seconds: 0.24, body: 0.95, shape: 'sine', noiseHz: 900, noiseSeconds: 0.03, noise: 0.35 },
  na: { from: 520, to: 390, seconds: 0.06, body: 0.34, shape: 'triangle', noiseHz: 3000, noiseSeconds: 0.035, noise: 0.5 },
};
const NOISE_SECONDS = 0.25;
const BEAT_VOLUME = 0.5;

let noise: AudioBuffer | undefined;
let beatOut: GainNode | undefined;

/** Everything in the beat goes through one limiter, so four houses at once are loud but never harsh. */
function beatBus(ctx: AudioContext): GainNode {
  if (beatOut) return beatOut;
  const limiter = ctx.createDynamicsCompressor();
  beatOut = ctx.createGain();
  beatOut.gain.value = BEAT_VOLUME;
  beatOut.connect(limiter).connect(ctx.destination);
  return beatOut;
}

function noiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noise) return noise;
  noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * NOISE_SECONDS), ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  return noise;
}

/** One hit, at an exact moment on the audio clock. */
export function playDrum(ctx: AudioContext, id: DrumId, at: number, loudness = 1): void {
  const drum = DRUMS[id];
  const out = beatBus(ctx);

  const body = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  body.type = drum.shape;
  body.frequency.setValueAtTime(drum.from, at);
  body.frequency.exponentialRampToValueAtTime(drum.to, at + drum.seconds * 0.6);
  bodyGain.gain.setValueAtTime(drum.body * loudness, at);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, at + drum.seconds);
  body.connect(bodyGain).connect(out);
  body.start(at);
  body.stop(at + drum.seconds);

  const slap = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const slapGain = ctx.createGain();
  slap.buffer = noiseBuffer(ctx);
  filter.type = 'bandpass';
  filter.frequency.value = drum.noiseHz;
  slapGain.gain.setValueAtTime(drum.noise * loudness, at);
  slapGain.gain.exponentialRampToValueAtTime(0.0001, at + drum.noiseSeconds);
  slap.connect(filter).connect(slapGain).connect(out);
  slap.start(at);
  slap.stop(at + drum.noiseSeconds);
}
