import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import type { AudioFrame } from './lib/visualMath';
import { hashSeed, seeded } from './lib/visualMath';
import type { Settings } from './types';

export type VisualCanvasHandle = { snapshot: () => void };
type Props = { settings: Settings; frameRef: React.MutableRefObject<AudioFrame> };

const palettes = {
  acid: ['#05050a', '#c6ff00', '#00ffd5', '#f7fffb'],
  blood: ['#070607', '#ff173d', '#ff7043', '#fff0e8'],
  ice: ['#03070d', '#14a8ff', '#80fff0', '#e8f8ff'],
  mono: ['#050505', '#6f6f6f', '#d8d8d8', '#ffffff'],
};

export const VisualCanvas = forwardRef<VisualCanvasHandle, Props>(function VisualCanvas({ settings, frameRef }, forwardedRef) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useImperativeHandle(forwardedRef, () => ({
    snapshot: () => {
      const link = document.createElement('a');
      link.download = `bassliquid-${settingsRef.current.family}-${settingsRef.current.seed}.png`;
      link.href = canvasRef.current!.toDataURL('image/png');
      link.click();
    },
  }), []);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const context = canvas.getContext('2d')!;
    let animation = 0;
    const start = performance.now();
    const draw = (now: number) => {
      const { family, palette, seed, intensity } = settingsRef.current;
      const colors = palettes[palette];
      const audio = frameRef.current;
      const time = (now - start) / 1000;
      const width = canvas.width;
      const height = canvas.height;
      const seedValue = hashSeed(seed);
      const gradient = context.createRadialGradient(width * 0.5, height * 0.43, 10, width * 0.5, height * 0.48, height * 0.72);
      gradient.addColorStop(0, colors[1] + '22'); gradient.addColorStop(0.48, colors[0]); gradient.addColorStop(1, '#000000');
      context.fillStyle = gradient; context.fillRect(0, 0, width, height);
      context.globalCompositeOperation = 'lighter';
      if (family === 'ripple') drawRipples(context, width, height, time, audio, intensity, seedValue, colors);
      else drawFerro(context, width, height, time, audio, intensity, seedValue, colors);
      context.globalCompositeOperation = 'source-over';
      drawGrain(context, width, height, seedValue + Math.floor(time * 12));
      drawFrame(context, width, height, family, audio, colors);
      animation = requestAnimationFrame(draw);
    };
    animation = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animation);
  }, [frameRef]);

  return <canvas ref={canvasRef} width={1080} height={1920} aria-label="Audio reactive 9 by 16 preview" />;
});

function drawRipples(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, a: AudioFrame, intensity: number, seed: number, colors: string[]) {
  const count = 15;
  for (let i = count; i >= 0; i -= 1) {
    const offset = seeded(seed, i);
    const phase = (t * (0.1 + a.bass * 0.18) + i / count + offset * 0.15) % 1;
    const radius = phase * h * 0.67;
    ctx.beginPath();
    ctx.ellipse(w * (0.5 + Math.sin(t * 0.31 + offset * 8) * 0.05), h * (0.46 + Math.cos(t * 0.23 + offset * 5) * 0.035), radius * 0.72, radius, 0, 0, Math.PI * 2);
    ctx.strokeStyle = colors[1 + (i % 3)] + Math.round((0.12 + (1 - phase) * 0.65) * 255).toString(16).padStart(2, '0');
    ctx.lineWidth = 2 + (a.bass * 18 + a.highs * 7) * intensity;
    ctx.shadowBlur = 12 + a.energy * 60; ctx.shadowColor = colors[2]; ctx.stroke();
  }
  for (let i = 0; i < 32; i += 1) {
    const angle = seeded(seed, i + 50) * Math.PI * 2 + t * (0.05 + a.highs * 0.2);
    const distance = (0.1 + seeded(seed, i + 90) * 0.42) * h;
    const x = w / 2 + Math.cos(angle) * distance * 0.55;
    const y = h * 0.46 + Math.sin(angle) * distance;
    ctx.fillStyle = colors[2] + 'aa'; ctx.fillRect(x, y, 2 + a.highs * 9, 2 + a.highs * 9);
  }
}

function drawFerro(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, a: AudioFrame, intensity: number, seed: number, colors: string[]) {
  ctx.save(); ctx.translate(w / 2, h * 0.47);
  const spikes = 88;
  for (let layer = 4; layer >= 0; layer -= 1) {
    ctx.beginPath();
    for (let i = 0; i <= spikes; i += 1) {
      const angle = (i / spikes) * Math.PI * 2;
      const noise = seeded(seed + layer * 71, i % spikes);
      const tooth = Math.pow(Math.max(0, Math.sin(angle * (7 + layer) + t * (0.7 + a.mids * 2))), 6);
      const radius = 170 + layer * 54 + noise * 28 + tooth * (75 + a.bass * 210) * intensity + Math.sin(angle * 3 - t) * a.mids * 55;
      const x = Math.cos(angle) * radius * (0.86 + layer * 0.025);
      const y = Math.sin(angle) * radius * 1.42;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = colors[Math.min(3, 1 + layer % 3)] + (layer === 0 ? 'ee' : '80');
    ctx.lineWidth = 3 + a.energy * 10; ctx.shadowBlur = 20 + a.bass * 70; ctx.shadowColor = colors[1]; ctx.stroke();
  }
  const core = ctx.createRadialGradient(0, 0, 0, 0, 0, 210 + a.bass * 80);
  core.addColorStop(0, colors[3]); core.addColorStop(0.08, colors[2]); core.addColorStop(0.45, colors[1] + 'aa'); core.addColorStop(1, 'transparent');
  ctx.fillStyle = core; ctx.beginPath(); ctx.arc(0, 0, 250 + a.bass * 90, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}

function drawGrain(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number) {
  ctx.globalAlpha = 0.12;
  for (let i = 0; i < 900; i += 1) {
    const value = seeded(seed, i);
    ctx.fillStyle = value > 0.5 ? '#ffffff' : '#000000';
    ctx.fillRect(seeded(seed + 1, i) * w, seeded(seed + 2, i) * h, 1.5, 1.5);
  }
  ctx.globalAlpha = 1;
}

function drawFrame(ctx: CanvasRenderingContext2D, w: number, h: number, family: string, audio: AudioFrame, colors: string[]) {
  ctx.strokeStyle = colors[1] + '88'; ctx.lineWidth = 2; ctx.strokeRect(38, 38, w - 76, h - 76);
  ctx.fillStyle = '#ffffffcc'; ctx.font = '24px monospace'; ctx.letterSpacing = '5px'; ctx.fillText('13OS // BASSLIQUID', 64, 88);
  ctx.fillStyle = colors[1]; ctx.font = '18px monospace'; ctx.fillText(`${family.toUpperCase()}  E:${audio.energy.toFixed(2)}  B:${audio.bass.toFixed(2)}`, 64, h - 68);
}
