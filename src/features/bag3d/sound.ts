import { useSoundStore } from '@/hooks/useSound';
import { audio } from '@/lib/audio';
import { noiseBuffer } from '@/lib/noise';

/** What a thing from the bag sounds like against the others. */
export type ThingSound = 'soft' | 'wood' | 'steel' | 'glass' | 'paper';

const VOLUME = 0.32;
const QUIET = 0.0001;

/** Two tones and a puff of noise each. `ring` is how long it hums. */
const KNOCKS: Record<ThingSound, { hz: number; ring: number; body: number; noiseHz: number; noise: number }> = {
  soft: { hz: 170, ring: 0.09, body: 0.8, noiseHz: 700, noise: 0.35 },
  wood: { hz: 420, ring: 0.07, body: 0.6, noiseHz: 1500, noise: 0.35 },
  steel: { hz: 2150, ring: 0.42, body: 0.16, noiseHz: 5200, noise: 0.14 },
  glass: { hz: 3300, ring: 0.16, body: 0.16, noiseHz: 6500, noise: 0.1 },
  paper: { hz: 240, ring: 0.03, body: 0.12, noiseHz: 3600, noise: 0.55 },
};
/** A second tone, off the first by this much, so metal and glass sound like metal and glass. */
const OVERTONE = 1.52;

/** Teeth per second in the recording of the zip, before it is sped up or slowed down. */
const TEETH_PER_SECOND = 120;

let out: GainNode | undefined;
function bus(ctx: AudioContext): GainNode {
  if (out) return out;
  out = ctx.createGain();
  out.gain.value = VOLUME;
  out.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
  return out;
}

/** Call it from the press itself: browsers only let sound start there. */
export function wakeSound(): void {
  if (useSoundStore.getState().isOn) audio();
}

function ready(): AudioContext | undefined {
  if (!useSoundStore.getState().isOn) return undefined;
  const ctx = audio();
  return ctx?.state === 'running' ? ctx : undefined;
}

/** One thing knocking against another. `pitch` keeps a handful of them from sounding the same. */
export function knock(sound: ThingSound, loudness = 1, pitch = 1): void {
  const ctx = ready();
  if (!ctx) return;
  const { hz, ring, body, noiseHz, noise } = KNOCKS[sound];
  const now = ctx.currentTime;
  for (const [ratio, share] of [[1, 1], [OVERTONE, 0.45]] as const) {
    const tone = ctx.createOscillator();
    const gain = ctx.createGain();
    tone.type = 'sine';
    tone.frequency.setValueAtTime(hz * ratio * pitch * 1.12, now);
    tone.frequency.exponentialRampToValueAtTime(hz * ratio * pitch, now + 0.03);
    gain.gain.setValueAtTime(body * share * loudness, now);
    gain.gain.exponentialRampToValueAtTime(QUIET, now + ring);
    tone.connect(gain).connect(bus(ctx));
    tone.start(now);
    tone.stop(now + ring);
  }
  const puff = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  puff.buffer = noiseBuffer(ctx);
  filter.type = 'bandpass';
  filter.frequency.value = noiseHz;
  gain.gain.setValueAtTime(noise * loudness, now);
  gain.gain.exponentialRampToValueAtTime(QUIET, now + 0.07);
  puff.connect(filter).connect(gain).connect(bus(ctx));
  puff.start(now);
  puff.stop(now + 0.08);
}

let teeth: AudioBuffer | undefined;
/** A second of tiny clicks, one per tooth. */
function teethBuffer(ctx: AudioContext): AudioBuffer {
  if (teeth) return teeth;
  teeth = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const samples = teeth.getChannelData(0);
  const gap = ctx.sampleRate / TEETH_PER_SECOND;
  for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * Math.exp(-(i % gap) / (gap * 0.16));
  return teeth;
}

/** The zip running. The faster it goes the higher and louder it is, and it stops when the zip stops. */
export class ZipSound {
  private parts: { source: AudioBufferSourceNode; filter: BiquadFilterNode; gain: GainNode } | undefined;

  /** `speed` is how much of the zip runs per second; `along` is where the slider is, 0 to 1. */
  move(speed: number, along: number): void {
    if (speed < 0.05) {
      this.stop();
      return;
    }
    const ctx = ready();
    if (!ctx) return;
    this.parts ??= this.start(ctx);
    const { source, filter, gain } = this.parts;
    const now = ctx.currentTime;
    source.playbackRate.setTargetAtTime(0.55 + Math.min(speed, 3) * 0.35, now, 0.04);
    filter.frequency.setTargetAtTime(1500 + along * 2300, now, 0.04);
    gain.gain.setTargetAtTime(Math.min(0.8, 0.25 + speed * 0.22), now, 0.02);
  }

  stop(): void {
    if (!this.parts) return;
    const { source, gain } = this.parts;
    this.parts = undefined;
    const now = source.context.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(0, now, 0.015);
    source.stop(now + 0.1);
  }

  private start(ctx: AudioContext): NonNullable<ZipSound['parts']> {
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = teethBuffer(ctx);
    source.loop = true;
    filter.type = 'bandpass';
    filter.Q.value = 0.9;
    gain.gain.value = 0;
    source.connect(filter).connect(gain).connect(bus(ctx));
    source.start();
    return { source, filter, gain };
  }
}

/** The place itself: muffled while it is dark, then wide open. */
const AIR = { MUFFLED_HZ: 160, OPEN_HZ: 2400, VOLUME: 0.16, FOLLOW: 0.06 } as const;

/** Air rushing in as the place appears. `open` takes the same 0 to 1 as everything else. */
export class AirSound {
  private parts: { source: AudioBufferSourceNode; filter: BiquadFilterNode; gain: GainNode } | undefined;

  open(progress: number): void {
    if (progress === 0) {
      this.stop();
      return;
    }
    const ctx = ready();
    if (!ctx) return;
    this.parts ??= this.start(ctx);
    const { filter, gain } = this.parts;
    const now = ctx.currentTime;
    filter.frequency.setTargetAtTime(AIR.MUFFLED_HZ * (AIR.OPEN_HZ / AIR.MUFFLED_HZ) ** progress, now, AIR.FOLLOW);
    gain.gain.setTargetAtTime(AIR.VOLUME * progress, now, AIR.FOLLOW);
  }

  stop(): void {
    if (!this.parts) return;
    const { source, gain } = this.parts;
    this.parts = undefined;
    const now = source.context.currentTime;
    gain.gain.setTargetAtTime(0, now, 0.03);
    source.stop(now + 0.2);
  }

  private start(ctx: AudioContext): NonNullable<AirSound['parts']> {
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = noiseBuffer(ctx);
    source.loop = true;
    filter.type = 'lowpass';
    filter.frequency.value = AIR.MUFFLED_HZ;
    gain.gain.value = 0;
    source.connect(filter).connect(gain).connect(bus(ctx));
    source.start();
    return { source, filter, gain };
  }
}
