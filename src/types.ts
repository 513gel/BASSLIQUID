export type VisualFamily = 'ripple' | 'ferro';
export type Palette = 'acid' | 'blood' | 'ice' | 'mono';
export type Settings = { family: VisualFamily; palette: Palette; intensity: number; smoothing: number; seed: string };

export const defaultSettings: Settings = { family: 'ripple', palette: 'acid', intensity: 0.8, smoothing: 0.68, seed: '13TH-ONI' };
