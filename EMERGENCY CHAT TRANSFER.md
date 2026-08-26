# EMERGENCY CHAT TRANSFER

## Objective and current milestone

Build BASSLIQUID as a standalone local-first audio-reactive web application, then expose its tested static build through 13th Oni. The functional v0.1 foundation is complete locally and awaiting parent integration/push.

## Project facts

- Local repository: `C:\Users\xxxye\Documents\Codex\2026-08-26\13th-oni-generative-tools\BASSLIQUID`
- Intended GitHub repository: `513gel/BASSLIQUID`
- Branch: `main`
- Latest implementation commit: `4d7c887 feat: build BASSLIQUID v0.1 instrument`
- Working tree: clean after the handoff refresh commit.
- Hosting contract: relative-path bundle at `https://13thoni.com/BASSLIQUID/`; the Website task owns routing/navigation and copying the release into `public/BASSLIQUID/`.
- Build contract: Vite `base: './'`; static output in `dist/`.
- Storage namespace: `13os:bassliquid:settings:v1`.
- Privacy: audio stays in the browser; no accounts, analytics, uploads, or runtime network dependencies.

## Completed

- Responsive 13OS editor with a 1080 × 1920 canvas.
- Ripple Tank and Ferro Bloom deterministic visual families.
- Demo signal plus Web Audio microphone and local-file analysis.
- Intensity, smoothing, palette, and seed controls with persistence.
- Full-resolution PNG capture.
- Pure deterministic math/audio mapping tests.

## Verification

- `npm test`: 1 file, 10 tests passed.
- `npm run build`: passed; Vite static bundle generated.
- Browser QA: both families rendered; family/palette/seed persisted after reload; desktop and 390 × 844 layouts rendered; no console errors.
- Not directly verified: physical microphone input, arbitrary audio codecs, and the downloaded PNG outside the browser sandbox.

## Next work

1. Parent task reviews and pushes the standalone repository.
2. Website task copies the reviewed `dist/` into its owned route and adds navigation.
3. Add WebGL2 materials (Viscous Chrome and Smoke Veil), retaining Canvas2D fallback.
4. Add deterministic video/loop export through WebCodecs with MediaRecorder fallback.

## Resume commands

```powershell
Set-Location 'C:\Users\xxxye\Documents\Codex\2026-08-26\13th-oni-generative-tools\BASSLIQUID'
npm install
npm test
npm run build
npm run dev
```

Read this file and `AGENTS.md` first. Never commit `dist/`, `node_modules/`, user audio, exports, or credentials.

## Deployment

- GitHub release: `https://github.com/513gel/BASSLIQUID/releases/tag/v0.1.0`
- Live test route: `https://13thoni.com/BASSLIQUID/`
- Website integration and its 16-route suite passed on 2026-08-26; an external GET returned HTTP 200 with the expected title.
