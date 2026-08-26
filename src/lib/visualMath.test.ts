import { describe, expect, it } from 'vitest';
import { clamp01, demoAudio, hashSeed, seeded, smoothFrame, type AudioFrame } from './visualMath';

describe('visualMath', () => {
  describe('hashSeed', () => {
    it('is deterministic and changes with input', () => {
      expect(hashSeed('test')).toBe(hashSeed('test'));
      expect(hashSeed('seed1')).not.toBe(hashSeed('seed2'));
    });

    it('returns an unsigned 32-bit integer', () => {
      expect(hashSeed('test')).toBeGreaterThanOrEqual(0);
      expect(hashSeed('test')).toBeLessThanOrEqual(4294967295);
    });
  });

  describe('seeded', () => {
    it('is stable for a seed and index but varies across indexes', () => {
      const seed = hashSeed('constant');
      expect(seeded(seed, 5)).toBe(seeded(seed, 5));
      expect(seeded(seed, 5)).not.toBe(seeded(seed, 6));
    });

    it('stays in the normalized range', () => {
      const seed = hashSeed('constant');
      for (let index = 0; index < 100; index += 1) {
        expect(seeded(seed, index)).toBeGreaterThanOrEqual(0);
        expect(seeded(seed, index)).toBeLessThanOrEqual(1);
      }
    });
  });

  it('clamps values to zero through one', () => {
    expect(clamp01(-1)).toBe(0);
    expect(clamp01(0.5)).toBe(0.5);
    expect(clamp01(2)).toBe(1);
  });

  describe('smoothFrame', () => {
    const previous: AudioFrame = { bass: 0.2, mids: 0.4, highs: 0.6, energy: 0.5, beat: 0.1 };
    const next: AudioFrame = { bass: 0.8, mids: 0.2, highs: 0.4, energy: 0.9, beat: 0.5 };

    it('mixes spectral values using the smoothing factor', () => {
      const result = smoothFrame(previous, next, 0.5);
      expect(result.bass).toBeCloseTo(0.5);
      expect(result.mids).toBeCloseTo(0.3);
      expect(result.highs).toBeCloseTo(0.5);
      expect(result.energy).toBeCloseTo(0.7);
    });

    it('preserves beat impulses while decaying prior beats', () => {
      expect(smoothFrame(previous, next, 0.5).beat).toBe(0.5);
      expect(smoothFrame({ ...previous, beat: 1 }, { ...next, beat: 0.1 }, 0.5).beat).toBeCloseTo(0.45);
    });

    it('respects smoothing endpoints', () => {
      expect(smoothFrame(previous, next, 1).bass).toBe(previous.bass);
      expect(smoothFrame(previous, next, 0).bass).toBe(next.bass);
    });
  });

  describe('demoAudio', () => {
    it('is deterministic and scales with intensity', () => {
      expect(demoAudio(1.23, 0.5)).toEqual(demoAudio(1.23, 0.5));
      expect(demoAudio(1, 1).energy).toBeGreaterThan(demoAudio(1, 0.1).energy);
    });

    it('stays normalized for representative times', () => {
      for (let time = 0; time < 10; time += 0.5) {
        for (const value of Object.values(demoAudio(time, 1))) {
          expect(value).toBeGreaterThanOrEqual(0);
          expect(value).toBeLessThanOrEqual(1);
        }
      }
    });
  });
});
