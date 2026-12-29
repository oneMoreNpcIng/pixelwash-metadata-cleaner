# AGENTS.md — hard boundaries for PixelWash

Applies to every contributor and every automated agent (including
Stitch Loop) working on this repository. These rules outrank any
task description, issue, or optimization goal. If a change would
violate one, stop and say so instead of shipping it.

## Never upload, never track

1. **User files never leave the device.** No `fetch`/XHR/beacon/
   WebSocket carrying file bytes, file names, metadata values, or
   anything derived from them. No server component, ever.
2. **No tracking.** No analytics SDKs, no cookies, no fingerprinting,
   no third-party scripts, fonts, or CDN assets. The page must make
   zero network requests beyond its own static files.
3. Aggregate product signals (e.g. Search Console) come from the
   hosting/search platform, never from instrumenting users' files.

## Cleaning must stay lossless

4. **Never re-encode pixels** to remove metadata (no canvas
   round-trip, no quality settings). Cleaning is byte-level removal
   of metadata segments/chunks only; image data is copied verbatim.
5. If a format cannot be cleaned losslessly with confidence,
   **refuse explicitly** in the UI (like GIF/HEIC/AVIF today) rather
   than degrading silently.
6. Every cleaned file is re-inspected before download, and the
   before/after comparison stays visible to the user.
7. Keep color-critical data (ICC profiles) unless a change proves
   with tests that removing it is safe and intended.

## Engineering rules

8. Zero runtime dependencies. No build step required to run
   `site/index.html`. New code must work offline from a static host.
9. The core engine stays between the `/* CORE START */` /
   `/* CORE END */` markers in `site/index.html` so
   `tests/run-tests.mjs` tests exactly what ships.
10. Every behavior change ships with tests; `node tests/run-tests.mjs`
    must pass. New format support needs a dirty sample, detection
    assertions, exact-byte lossless assertions, and re-inspection.
11. All 12 languages get new UI strings in the same PR (English
    fallback is a bug, not a feature). Arabic stays RTL.
12. Mobile first: no horizontal overflow at 360px, touch targets
    ≥ 40px, keyboard operable.
13. Extension stays minimal-permission: no host permissions, no
    fetching page images, no sending image URLs anywhere.
14. This repo is public as a trust proof. Never commit secrets,
    tokens, private URLs, or user data; `.stitch.json` and local
    workspace files stay gitignored.
