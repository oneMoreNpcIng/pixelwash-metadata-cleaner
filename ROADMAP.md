# PixelWash Roadmap

Iteration backlog, ordered by expected value. Written as self-contained
tasks suitable for a long-running coding agent (e.g. Stitch Loop):
each item states the goal, the measurable signal, and the guardrails
from AGENTS.md (never upload, never track, cleaning stays lossless).
One PR per item; every PR must keep `node tests/run-tests.mjs` green
and add tests for new behavior.

## P0 — Distribution & SEO long-tail pages

Goal: organic search clicks. Signal: Search Console impressions/clicks
per page, tool completion rate (files cleaned ÷ files dropped,
aggregate-only, no per-user tracking — see AGENTS.md).

- [ ] Static landing pages per intent, reusing the same app:
      `/remove-exif/`, `/remove-gps-from-photo/`,
      `/remove-c2pa-metadata/`, `/remove-stable-diffusion-metadata/`,
      `/remove-comfyui-workflow/`, `/png-metadata-remover/`,
      `/webp-metadata-remover/`. Each: unique H1/meta/FAQ, app embedded
      or one click away, hreflang for the 12 languages.
- [ ] Per-language subpaths (`/ja/`, `/es/`, …) with translated
      title/meta/FAQ, not just UI strings.
- [ ] `sitemap.xml`, `robots.txt`, canonical + OpenGraph/Twitter cards,
      JSON-LD `WebApplication` schema.
- [ ] FAQ content answering "does removing EXIF reduce quality?"
      (no — lossless), "is it really local?" (link the public repo).

## P1 — Format coverage

Goal: fewer "unsupported" dead ends. Signal: unsupported-format rate
in aggregate feedback; test coverage per format.

- [ ] GIF: strip comment extensions + plain-text extensions losslessly;
      keep NETSCAPE2.0 looping block.
- [ ] AVIF/HEIC: investigate box-level metadata removal (`Exif` item,
      `uuid` C2PA boxes) with strict structural validation; only ship
      if byte-level lossless and re-inspection passes — otherwise keep
      the explicit refusal.
- [ ] JPEG: also detect/remove APP2 MP Extension (MPF) secondary
      images? Evaluate privacy impact first; ICC profile stays.
- [ ] PNG: `iCCP` profile name can leak software info — report it,
      decide keep/remove with a test.
- [ ] TIFF/BMP: inspect + lossless strip if feasible.
- [ ] Decompress `zTXt`/compressed `iTXt` for display (async
      DecompressionStream) so SD/ComfyUI excerpts show even when
      compressed; cleaning already removes them regardless.

## P1 — Speed & accessibility (built-in Loop territory)

Goal: Lighthouse ≥ 98 across categories on mobile; WCAG 2.2 AA.
Signal: Lighthouse CI on every PR.

- [ ] Lighthouse CI budget in GitHub Actions (performance, a11y, SEO).
- [ ] Keyboard flow audit: drop zone, cards, download buttons;
      visible focus states; `aria-live` announcements for
      inspection/clean results.
- [ ] Contrast check in dark mode; `prefers-reduced-motion` support.
- [ ] Large-batch performance: process files in chunks with
      `requestIdleCallback`/worker so 100+ images don't jank;
      cap thumbnail object URLs.
- [ ] Offline support: service worker caching the single HTML file
      (cache-first, no network calls with user data — ever).

## P2 — Product depth

- [ ] "What was removed" detail view: full SD parameters / ComfyUI
      workflow JSON viewer with copy button (before cleaning).
- [ ] Optional selective cleaning (keep ICC, keep author…) — default
      stays remove-all.
- [ ] Extension: publish to Chrome Web Store (set `SITE_URL` first);
      add Firefox/Edge builds; more `_locales`.
- [ ] Shareable result card (counts only, generated locally as PNG).

## Explicitly not on the roadmap

- Accounts, cloud storage, server-side processing, analytics SDKs,
  ads with trackers, re-encoding "cleanup". See AGENTS.md.
