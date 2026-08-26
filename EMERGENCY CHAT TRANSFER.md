# EMERGENCY CHAT TRANSFER

## Objective

Build BASSLIQUID as a standalone public GitHub repository and local-first generative web application, then expose its tested static build through the 13th Oni website.

## Current milestone

Repository baseline. Architecture and the Website integration contract are confirmed; application code has not yet been accepted.

## Project facts

- Local repository: `C:\Users\xxxye\Documents\Codex\2026-08-26\13th-oni-generative-tools\BASSLIQUID`
- Intended GitHub repository: `513gel/BASSLIQUID`
- Default branch: `main`
- Hosting target: `https://13thoni.com/BASSLIQUID/` as a relative-path static bundle; storage namespace `13os:bassliquid:*`. The Website task owns site routing, navigation, and copying the release into `public/BASSLIQUID/`.
- Product constraints: local-first, static-build compatible, deterministic seeds, GPU rendering with fallback, 9:16-first output, no uploads or tracking by default.

## Next work

1. Convert the completed architecture package into the v0.1 product spec.
2. Scaffold the static application under the confirmed subpath contract.
3. Implement and test the first audio-reactive shader pipeline.
4. Profile and render-check desktop/mobile/GPU fallback behavior.
5. Publish a test build and add the 13th Oni launcher route.
