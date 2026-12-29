# PixelWash 🫧

**AI image metadata checker & local batch cleaner.**
Drop images in, see exactly what hidden metadata they carry — EXIF, GPS
location, C2PA content credentials, Stable Diffusion `parameters`,
ComfyUI `workflow`/`prompt` JSON, XMP, Photoshop/IPTC, comments,
software/author fields — then strip it all in one click.

## 100% local. The public code is the proof.

PixelWash has **no server**. The site is a single static HTML file with
zero dependencies, zero CDN calls, zero analytics, zero cookies. Your
images are read as bytes in your browser tab and never leave your
device. This repository is public on purpose: anyone can audit the
source and confirm there is nowhere for your files to be uploaded to.
That auditability *is* the product's trust model.

## Lossless by construction

Cleaning is byte-level surgery, not re-encoding:

| Format | Removed | Kept byte-for-byte |
|---|---|---|
| JPEG | APP1 (EXIF + XMP), APP13 (Photoshop/IPTC), COM, APP11 C2PA/JUMBF | JFIF header, ICC profile, quant/Huffman tables, scan data |
| PNG | `tEXt`, `iTXt`, `zTXt`, `eXIf`, `caBX` (C2PA), `tIME` | IHDR, PLTE, IDAT, color chunks |
| WebP | `EXIF`, `XMP `, `C2PA`, `JUMB` chunks (+ VP8X flags cleared) | VP8/VP8L image data, ICC, alpha, animation |

Pixels are never decoded or re-encoded, so a cleaned file is
bit-identical in image data to the original. The test suite proves
this: metadata injected into real 1×1 images is removed and the
original bytes are restored *exactly*.

Every cleaned file is automatically re-inspected and shown
before/after (findings count, size, removed segments) before download.
Batch download is a store-only ZIP generated locally (own CRC32
implementation, no library).

Formats PixelWash can't clean losslessly yet (GIF, HEIC, AVIF) are
**refused with an explicit message** rather than silently re-encoded —
re-encoding would lose quality and might still keep metadata.

## Features

- Drag & drop, file picker, or paste; batch inspection + batch clean
- Per-file findings with values (camera, software, author, GPS
  presence, SD prompt excerpt, ComfyUI workflow excerpt…)
- Single download + ZIP download, duplicate-name handling
- 12 languages: English, 中文， 日本語， 한국어， Español, Français,
  Deutsch, Português, Italiano, Русский, العربية (RTL), हिन्दी
- Chrome extension (`extension/`): right-click any image → open
  PixelWash. It never fetches the image or sends its URL anywhere
  (permission: `contextMenus` only).

## Run it

Open `site/index.html` in any modern browser, or serve the `site/`
folder with any static host. That's it — there is no build step.

## Test

```sh
node tests/run-tests.mjs
```

The tests extract the core engine verbatim from `site/index.html`
(so shipped code == tested code), build dirty JPEG/PNG/WebP samples,
and assert detection, exact-byte lossless cleaning, CRC validity,
ZIP validity (cross-checked with Python's `zipfile`), and explicit
degradation for unsupported formats.

## Layout

```
site/index.html     the whole app (core engine + i18n + UI, no deps)
extension/          MV3 right-click helper (set SITE_URL before publishing)
tests/run-tests.mjs node test suite
icon.png            app icon
ROADMAP.md          iteration backlog (Stitch Loop tasks)
AGENTS.md           hard boundaries for any agent/contributor
```

## License

MIT — see [LICENSE](LICENSE).
