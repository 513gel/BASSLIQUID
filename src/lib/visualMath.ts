export type AudioFrame = { bass: number; mids: number; highs: number; energy: number; beat: number };

export function hashSeed(seed: string): number {
  let value = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    value ^= seed.charCodeAt(i);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

export function seeded(seed: number, index: number): number {
  let value = (seed + Math.imul(index + 1, 0x9e3779b1)) >>> 0;
  value ^= value >>> 16;
  value = Math.imul(value, 0x21f0aaad);
  value ^= value >>> 15;
  value = Math.imul(value, 0x735a2d97);
  value ^= value >>> 15;
  return (value >>> 0) / 4294967296;
}

export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function smoothFrame(previous: AudioFrame, next: AudioFrame, smoothing: number): AudioFrame {
  const retain = clamp01(smoothing);
  const mix = (a: number, b: number) => a * retain + b * (1 - retain);
  return {
    bass: mix(previous.bass, next.bass),
    mids: mix(previous.mids, next.mids),
    highs: mix(previous.highs, next.highs),
    energy: mix(previous.energy, next.energy),
    beat: Math.max(next.beat, previous.beat * retain * 0.9),
  };
}

export function demoAudio(time: number, intensity: number): AudioFrame {
  const pulse = Math.pow((Math.sin(time * 2.2) + 1) / 2, 5);
  const bass = clamp01(0.22 + pulse * 0.72);
  const mids = clamp01(0.28 + Math.sin(time * 4.1 + 0.7) * 0.16 + pulse * 0.28);
  const highs = clamp01(0.18 + Math.sin(time * 8.3) * 0.1 + pulse * 0.2);
  return { bass: bass * intensity, mids: mids * intensity, highs: highs * intensity, energy: (bass * 0.55 + mids * 0.3 + highs * 0.15) * intensity, beat: pulse * intensity };
}
