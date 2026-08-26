# BASSLIQUID

BASSLIQUID is a local-first audio-reactive visual instrument for reels, shorts, loops, and live visuals. v0.1 turns a demo pulse, microphone, or local audio file into a full-resolution 9:16 canvas without uploading the audio anywhere.

## v0.1 features

- Ripple Tank and Ferro Bloom visual families
- Instant demo signal, microphone input, and local audio-file analysis
- Bass/mid/high/energy/beat mapping with intensity and smoothing controls
- Four palettes, deterministic text seeds, and namespaced persistence
- Full-resolution 1080 × 1920 PNG capture
- Responsive 13OS interface and relative-path static build
- No accounts, analytics, cloud uploads, or runtime network dependencies

## Run locally

Requires a current Node.js LTS release.

```powershell
npm install
npm run dev
```

Open the URL printed by Vite. Microphone access requires browser permission; local audio begins after file selection.

## Verify and build

```powershell
npm test
npm run build
```

Production output is written to `dist/`. Vite's `base: './'` keeps the bundle relocatable at the confirmed `https://13thoni.com/BASSLIQUID/` route.

## Architecture

- React + TypeScript + Vite
- Canvas2D deterministic renderer at a fixed 1080 × 1920 backing resolution
- Web Audio analyser for microphone and local-file sources
- Pure seeded visual/audio mapping utilities covered by Vitest
- Settings stored under `13os:bassliquid:settings:v1`

The next rendering milestone is an optional WebGL2 shader backend plus video/loop export. Canvas2D remains the compatibility fallback.
