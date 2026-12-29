// PixelWash core tests — run: node tests/run-tests.mjs
// Extracts the core block verbatim from site/index.html so the tested
// code is exactly the shipped code. Samples are built by injecting
// metadata into real 1x1 images; cleaning must restore the original
// bytes exactly (lossless proof).
import { existsSync, readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildAllFiles, DEFAULT_SITE_URL, PAGES, REPO_URL } from '../scripts/build-pages.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'site/index.html'), 'utf8');
const coreCode = html.split('/* CORE START */')[1].split('/* CORE END */')[0];
const Core = new Function(coreCode + '; return PixelWashCore;')();

let passed = 0, failed = 0;
function check(name, cond, extra = '') {
  if (cond) { passed++; console.log('  ok  ' + name); }
  else { failed++; console.log('FAIL  ' + name + (extra ? ' — ' + extra : '')); }
}
const eq = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const codes = (r) => r.findings.map((f) => f.code);
const b64 = (s) => new Uint8Array(Buffer.from(s, 'base64'));
const ascii = (s) => new Uint8Array([...s].map((c) => c.charCodeAt(0)));

/* ---------- sample builders ---------- */
// Little-endian TIFF with Make/Software/Artist + GPS IFD pointer.
function buildTiff() {
  const strings = [];
  const entries = [
    { tag: 0x010f, value: 'TestCam' },
    { tag: 0x0131, value: 'SecretSoft 1.0' },
    { tag: 0x013b, value: 'Jane Doe' },
  ];
  const headerLen = 8;
  const ifdLen = 2 + (entries.length + 1) * 12 + 4; // +1 for GPS pointer entry
  let strOff = headerLen + ifdLen;
  for (const e of entries) { e.offset = strOff; strOff += e.value.length + 1; }
  const gpsOff = strOff;
  const gpsLen = 2 + 2 * 12 + 4;
  const buf = new Uint8Array(gpsOff + gpsLen);
  const dv = new DataView(buf.buffer);
  buf.set(ascii('II'), 0); dv.setUint16(2, 42, true); dv.setUint32(4, 8, true);
  dv.setUint16(8, entries.length + 1, true);
  entries.forEach((e, i) => {
    const o = 10 + i * 12;
    dv.setUint16(o, e.tag, true); dv.setUint16(o + 2, 2, true);
    dv.setUint32(o + 4, e.value.length + 1, true); dv.setUint32(o + 8, e.offset, true);
    buf.set(ascii(e.value + '\0'), e.offset);
  });
  const g = 10 + entries.length * 12;
  dv.setUint16(g, 0x8825, true); dv.setUint16(g + 2, 4, true);
  dv.setUint32(g + 4, 1, true); dv.setUint32(g + 8, gpsOff, true);
  dv.setUint16(8 + ifdLen - 4, 0, true); // next IFD = none
  dv.setUint16(gpsOff, 2, true); // 2 GPS tags
  dv.setUint16(gpsOff + 2, 0x0001, true); dv.setUint16(gpsOff + 4, 2, true);
  dv.setUint32(gpsOff + 6, 2, true); buf.set(ascii('N\0'), gpsOff + 10);
  dv.setUint16(gpsOff + 14, 0x0002, true); dv.setUint16(gpsOff + 16, 5, true);
  dv.setUint32(gpsOff + 18, 3, true); dv.setUint32(gpsOff + 22, gpsOff, true);
  return buf;
}
function jpegSegment(marker, data) {
  const out = new Uint8Array(4 + data.length);
  out[0] = 0xff; out[1] = marker;
  const len = data.length + 2;
  out[2] = len >> 8; out[3] = len & 0xff;
  out.set(data, 4);
  return out;
}
function pngChunk(type, data) {
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length, false);
  out.set(ascii(type), 4);
  out.set(data, 8);
  const crcInput = out.subarray(4, 8 + data.length);
  dv.setUint32(8 + data.length, Core.crc32(crcInput), false);
  return out;
}
function webpChunk(type, data) {
  const pad = data.length % 2;
  const out = new Uint8Array(8 + data.length + pad);
  out.set(ascii(type), 0);
  new DataView(out.buffer).setUint32(4, data.length, true);
  out.set(data, 8);
  return out;
}
const tiff = buildTiff();

/* ---------- JPEG ---------- */
console.log('JPEG');
const jpegOrig = b64('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AvwH/2Q==');
check('sample is a JPEG', Core.detectFormat(jpegOrig) === 'jpeg');
const xmp = ascii('http://ns.adobe.com/xap/1.0/\0<x:xmpmeta><rdf:RDF><rdf:Description xmp:CreatorTool="AI Gen 2.0" xmlns:c2pa="http://c2pa.org/"/></rdf:RDF></x:xmpmeta>');
const jpegDirty = Core.concat([
  jpegOrig.subarray(0, 2),
  jpegSegment(0xe1, Core.concat([ascii('Exif\0\0'), tiff])),
  jpegSegment(0xe1, xmp),
  jpegSegment(0xed, ascii('Photoshop 3.0\0IPTC caption data')),
  jpegSegment(0xfe, ascii('generated with a secret prompt')),
  jpegSegment(0xeb, ascii('\0\0\0\x10jumbc2pa-manifest-store')),
  jpegOrig.subarray(2),
]);
const jr = Core.inspect(jpegDirty);
for (const code of ['exif', 'gps', 'software', 'author', 'xmp', 'c2pa', 'photoshop', 'comment']) {
  check('inspect finds ' + code, codes(jr).includes(code), codes(jr).join(','));
}
check('software value read', jr.findings.some((f) => f.code === 'software' && f.detail.includes('SecretSoft')));
check('author value read', jr.findings.some((f) => f.code === 'author' && f.detail.includes('Jane Doe')));
const jc = Core.clean(jpegDirty);
check('clean restores original bytes exactly (lossless)', eq(jc.bytes, jpegOrig),
  jc.bytes.length + ' vs ' + jpegOrig.length);
check('removed list covers APP1/APP13/COM/APP11', jc.removed.length === 5, jc.removed.join(','));
check('re-inspect after clean: zero findings', Core.inspect(jc.bytes).findings.length === 0);

// JPEG with single 0xFF fill byte before metadata and non-metadata markers
const jpegOrigSegs = Core._internals.jpegSegments(jpegOrig);
const jpegFirstSeg = jpegOrigSegs[0];
const jpegSinglePadExpected = Core.concat([
  jpegOrig.subarray(0, 2),
  new Uint8Array([0xff]),
  jpegOrig.subarray(2),
]);
const jpegSinglePadDirty = Core.concat([
  jpegOrig.subarray(0, 2),
  new Uint8Array([0xff]),
  jpegSegment(0xe1, Core.concat([ascii('Exif\0\0'), tiff])),
  new Uint8Array([0xff]),
  jpegSegment(0xfe, ascii('padded comment')),
  new Uint8Array([0xff]),
  jpegOrig.subarray(2),
]);
const jrSinglePad = Core.inspect(jpegSinglePadDirty);
for (const code of ['exif', 'gps', 'software', 'author', 'comment']) {
  check('single 0xFF padded JPEG inspect finds ' + code, codes(jrSinglePad).includes(code), codes(jrSinglePad).join(','));
}
const jcSinglePad = Core.clean(jpegSinglePadDirty);
check('single 0xFF padded JPEG cleans losslessly (preserves kept fill byte, drops removed fill bytes)',
  jcSinglePad.bytes !== null && eq(jcSinglePad.bytes, jpegSinglePadExpected),
  (jcSinglePad.bytes ? jcSinglePad.bytes.length : 'null') + ' vs ' + jpegSinglePadExpected.length);
check('single 0xFF padded JPEG re-inspect after clean: zero findings',
  jcSinglePad.bytes !== null && Core.inspect(jcSinglePad.bytes).findings.length === 0);

// JPEG with multiple consecutive 0xFF fill bytes before metadata, non-metadata, and standalone markers
const jpegMultiPadExpected = Core.concat([
  jpegOrig.subarray(0, 2),
  new Uint8Array([0xff, 0xff, 0xff, 0x01]), // padded standalone TEM marker (0x01)
  new Uint8Array([0xff, 0xff, 0xff]),       // multiple fill bytes before first kept segment
  jpegOrig.subarray(jpegFirstSeg.start, jpegFirstSeg.end),
  new Uint8Array([0xff, 0xff]),             // multiple fill bytes before remaining segments
  jpegOrig.subarray(jpegFirstSeg.end),
]);
const jpegMultiPadDirty = Core.concat([
  jpegOrig.subarray(0, 2),
  new Uint8Array([0xff, 0xff, 0xff]),
  jpegSegment(0xe1, Core.concat([ascii('Exif\0\0'), tiff])),
  new Uint8Array([0xff, 0xff, 0xff, 0x01]),
  new Uint8Array([0xff, 0xff, 0xff]),
  jpegOrig.subarray(jpegFirstSeg.start, jpegFirstSeg.end),
  new Uint8Array([0xff, 0xff]),
  jpegSegment(0xe1, xmp),
  new Uint8Array([0xff, 0xff]),
  jpegOrig.subarray(jpegFirstSeg.end),
]);
const jrMultiPad = Core.inspect(jpegMultiPadDirty);
for (const code of ['exif', 'gps', 'xmp', 'c2pa', 'software', 'author']) {
  check('multi 0xFF padded JPEG inspect finds ' + code, codes(jrMultiPad).includes(code), codes(jrMultiPad).join(','));
}
const jcMultiPad = Core.clean(jpegMultiPadDirty);
check('multi 0xFF padded JPEG cleans losslessly',
  jcMultiPad.bytes !== null && eq(jcMultiPad.bytes, jpegMultiPadExpected),
  (jcMultiPad.bytes ? jcMultiPad.bytes.length : 'null') + ' vs ' + jpegMultiPadExpected.length);
check('multi 0xFF padded JPEG re-inspect after clean: zero findings',
  jcMultiPad.bytes !== null && Core.inspect(jcMultiPad.bytes).findings.length === 0);

// Malformed pre-SOS JPEGs must degrade explicitly instead of silently truncating
const jpegMalformedPreSos = Core.concat([
  jpegOrig.subarray(0, 2),
  jpegSegment(0xfe, ascii('comment before corruption')),
  new Uint8Array([0x00, 0x11, 0x22, 0x33]), // invalid non-0xFF byte before SOS
]);
const jcMalformed = Core.clean(jpegMalformedPreSos);
check('malformed pre-SOS JPEG degrades explicitly without truncating',
  jcMalformed.bytes === null && jcMalformed.degraded === 'jpeg' && jcMalformed.removed.length === 0,
  JSON.stringify(jcMalformed));

const jpegTrailingFF = new Uint8Array([0xff, 0xd8, 0xff, 0xff, 0xff]);
const jcTrailingFF = Core.clean(jpegTrailingFF);
check('truncated JPEG ending in 0xFF bytes stops safely and degrades explicitly',
  Core._internals.jpegSegments(jpegTrailingFF).length === 0 &&
  jcTrailingFF.bytes === null && jcTrailingFF.degraded === 'jpeg');

/* ---------- PNG ---------- */
console.log('PNG');
const pngOrig = b64('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/iZk9HQAAAABJRU5ErkJggg=='); // 1x1 red, CRCs verified
check('sample is a PNG', Core.detectFormat(pngOrig) === 'png');
const ihdrEnd = Core._internals.pngChunks(pngOrig)[0].end;
const workflow = JSON.stringify({ 1: { class_type: 'KSampler', inputs: { seed: 42 } } });
const pngDirty = Core.concat([
  pngOrig.subarray(0, ihdrEnd),
  pngChunk('tEXt', ascii('parameters\0masterpiece, best quality\nSteps: 20, Sampler: Euler, CFG scale: 7')),
  pngChunk('tEXt', ascii('Author\0Jane Doe')),
  pngChunk('iTXt', Core.concat([ascii('workflow\0'), new Uint8Array([0, 0]), ascii('\0\0'), ascii(workflow)])),
  pngChunk('zTXt', Core.concat([ascii('Description\0'), new Uint8Array([0]), ascii('compressed-bytes-here')])),
  pngChunk('eXIf', tiff),
  pngChunk('caBX', ascii('jumbc2pa-manifest')),
  pngChunk('tIME', new Uint8Array([0x07, 0xe8, 1, 1, 0, 0, 0])),
  pngOrig.subarray(ihdrEnd),
]);
const pr = Core.inspect(pngDirty);
for (const code of ['sd', 'comfyui', 'author', 'exif', 'gps', 'c2pa', 'text']) {
  check('inspect finds ' + code, codes(pr).includes(code), codes(pr).join(','));
}
check('SD parameters excerpt shown', pr.findings.some((f) => f.code === 'sd' && f.detail.includes('Steps: 20')));
check('ComfyUI workflow excerpt shown', pr.findings.some((f) => f.code === 'comfyui' && f.detail.includes('KSampler')));
const pc = Core.clean(pngDirty);
check('clean restores original bytes exactly (lossless)', eq(pc.bytes, pngOrig),
  pc.bytes.length + ' vs ' + pngOrig.length);
check('re-inspect after clean: zero findings', Core.inspect(pc.bytes).findings.length === 0);
// every kept chunk CRC still valid
let crcOk = true;
for (const ch of Core._internals.pngChunks(pc.bytes)) {
  const stored = new DataView(pc.bytes.buffer, pc.bytes.byteOffset + ch.end - 4).getUint32(0, false);
  if (stored !== Core.crc32(pc.bytes.subarray(ch.start + 4, ch.dataEnd))) crcOk = false;
}
check('all chunk CRCs valid after clean', crcOk);

/* ---------- WebP (synthetic extended file) ---------- */
console.log('WebP');
const vp8xData = new Uint8Array(10);
vp8xData[0] = 0x08 | 0x04; // EXIF + XMP flags
const webpBody = Core.concat([
  webpChunk('VP8X', vp8xData),
  webpChunk('EXIF', tiff),
  webpChunk('XMP ', ascii('<x:xmpmeta xmp:CreatorTool="AI Gen 2.0" c2pa="1"/>')),
  webpChunk('VP8L', new Uint8Array([0x2f, 0x00, 0x00, 0x00, 0x00])),
]);
const webpDirty = new Uint8Array(12 + webpBody.length);
webpDirty.set(ascii('RIFF'), 0);
new DataView(webpDirty.buffer).setUint32(4, 4 + webpBody.length, true);
webpDirty.set(ascii('WEBP'), 8);
webpDirty.set(webpBody, 12);
const wr = Core.inspect(webpDirty);
for (const code of ['exif', 'gps', 'xmp', 'c2pa', 'software']) {
  check('inspect finds ' + code, codes(wr).includes(code), codes(wr).join(','));
}
const wc = Core.clean(webpDirty);
const wchunks = Core._internals.webpChunks(wc.bytes);
check('EXIF/XMP chunks removed', !wchunks.some((c) => c.type === 'EXIF' || c.type === 'XMP '));
check('VP8X EXIF/XMP flags cleared', (wc.bytes[wchunks[0].dataStart] & 0x0c) === 0);
check('RIFF size field correct', new DataView(wc.bytes.buffer, wc.bytes.byteOffset).getUint32(4, true) === wc.bytes.length - 8);
check('re-inspect after clean: zero findings', Core.inspect(wc.bytes).findings.length === 0);

// WebP with Exif\0\0-prefixed EXIF + standalone odd-sized C2PA/JUMB chunks + ICCP/ALPH preservation
const vp8xPrefixed = new Uint8Array(10);
vp8xPrefixed[0] = 0x20 | 0x10 | 0x08 | 0x04; // ICCP + Alpha + EXIF + XMP
const vp8xCleanExpected = new Uint8Array(10);
vp8xCleanExpected[0] = 0x20 | 0x10; // ICCP + Alpha preserved
const iccpChunk = webpChunk('ICCP', new Uint8Array([0x01, 0x02, 0x03, 0x04]));
const alphChunk = webpChunk('ALPH', new Uint8Array([0x00, 0xff]));
const vp8lChunk = webpChunk('VP8L', new Uint8Array([0x2f, 0x00, 0x00, 0x00, 0x00]));
const buildWebp = (chunks) => {
  const body = Core.concat(chunks);
  const out = new Uint8Array(12 + body.length);
  out.set(ascii('RIFF'), 0);
  new DataView(out.buffer).setUint32(4, 4 + body.length, true);
  out.set(ascii('WEBP'), 8);
  out.set(body, 12);
  return out;
};
const webpExpectedClean = buildWebp([
  webpChunk('VP8X', vp8xCleanExpected),
  iccpChunk,
  alphChunk,
  vp8lChunk,
]);
const webpPrefixedDirty = buildWebp([
  webpChunk('VP8X', vp8xPrefixed),
  iccpChunk,
  alphChunk,
  vp8lChunk,
  webpChunk('EXIF', Core.concat([ascii('Exif\0\0'), tiff])),
  webpChunk('C2PA', ascii('jumbc2pa-manifest')), // 17 bytes (odd)
  webpChunk('JUMB', ascii('jumb-box-data')),     // 13 bytes (odd)
]);
const wr2 = Core.inspect(webpPrefixedDirty);
for (const code of ['exif', 'gps', 'software', 'author', 'c2pa']) {
  check('prefixed EXIF/C2PA WebP inspect finds ' + code, codes(wr2).includes(code), codes(wr2).join(','));
}
check('prefixed EXIF software value read', wr2.findings.some((f) => f.code === 'software' && f.detail.includes('SecretSoft')));
check('prefixed EXIF author value read', wr2.findings.some((f) => f.code === 'author' && f.detail.includes('Jane Doe')));
check('standalone C2PA chunk reported', wr2.findings.some((f) => f.code === 'c2pa' && f.detail.includes('C2PA') && f.detail.includes('17 bytes')));
check('standalone JUMB chunk reported', wr2.findings.some((f) => f.code === 'c2pa' && f.detail.includes('JUMB') && f.detail.includes('13 bytes')));
const wc2 = Core.clean(webpPrefixedDirty);
const wchunks2 = Core._internals.webpChunks(wc2.bytes);
check('EXIF/C2PA/JUMB chunks removed', !wchunks2.some((c) => c.type === 'EXIF' || c.type === 'C2PA' || c.type === 'JUMB'));
check('removed list covers EXIF/C2PA/JUMB',
  wc2.removed.includes('EXIF chunk') && wc2.removed.includes('C2PA chunk') && wc2.removed.includes('JUMB chunk'),
  wc2.removed.join(','));
check('VP8X EXIF/XMP flags cleared and ICCP/Alpha preserved',
  (wc2.bytes[wchunks2[0].dataStart] & 0x0c) === 0 && (wc2.bytes[wchunks2[0].dataStart] & 0x30) === 0x30);
check('RIFF size field correct after dropping odd-sized C2PA/JUMB',
  new DataView(wc2.bytes.buffer, wc2.bytes.byteOffset).getUint32(4, true) === wc2.bytes.length - 8);
check('clean preserves ICCP/ALPH/VP8L losslessly (exact bytes)', eq(wc2.bytes, webpExpectedClean),
  wc2.bytes.length + ' vs ' + webpExpectedClean.length);
check('re-inspect prefixed/C2PA WebP after clean: zero findings', Core.inspect(wc2.bytes).findings.length === 0);

/* ---------- GIF ---------- */
console.log('GIF');
function gifSubBlocks(data) {
  const parts = [];
  for (let i = 0; i < data.length; i += 255) {
    const chunk = data.subarray(i, Math.min(i + 255, data.length));
    parts.push(new Uint8Array([chunk.length]), chunk);
  }
  parts.push(new Uint8Array([0]));
  return Core.concat(parts);
}
function gifAppExt(appId, payload, rawPayload = false) {
  return Core.concat([
    new Uint8Array([0x21, 0xff, 11]),
    ascii(appId),
    rawPayload ? payload : gifSubBlocks(payload),
  ]);
}
function gifCommentExt(text) {
  return Core.concat([new Uint8Array([0x21, 0xfe]), gifSubBlocks(ascii(text))]);
}
function gifPlainTextExt(text) {
  const gridHeader = new Uint8Array([12, 0, 0, 0, 0, 1, 0, 1, 0, 8, 8, 0, 1]);
  return Core.concat([new Uint8Array([0x21, 0x01]), gridHeader, gifSubBlocks(ascii(text))]);
}
function gifAdobeMagicTrailer() {
  const t = new Uint8Array(258);
  t[0] = 0x01;
  for (let i = 0; i < 255; i++) t[1 + i] = 0xff - i;
  t[256] = 0x00;
  t[257] = 0x00;
  return t;
}

// 2-frame animated GIF89a with GCT, NETSCAPE2.0, ANIMEXTS1.0, ICCRGBG1012, GCEs, and frame 2 LCT
const gifHeaderLsdGct = Core.concat([
  ascii('GIF89a'),
  new Uint8Array([
    1, 0, 1, 0,       // 1x1 logical screen
    0x80, 0, 0,       // GCT flag=1, size=0 (2 colors = 6 bytes)
    0xff, 0x00, 0x00, // color 0: red
    0x00, 0x00, 0xff, // color 1: blue
  ]),
]);
const gifNetscape = gifAppExt('NETSCAPE2.0', new Uint8Array([0x01, 0x00, 0x00]));
const gifAnimexts = gifAppExt('ANIMEXTS1.0', new Uint8Array([0x01, 0x00, 0x00]));
const gifIcc = gifAppExt('ICCRGBG1012', new Uint8Array([0x10, 0x20, 0x30, 0x40]));
const gifGce1 = new Uint8Array([0x21, 0xf9, 0x04, 0x00, 0x0a, 0x00, 0x00, 0x00]);
const gifFrame1 = new Uint8Array([0x2c, 0, 0, 0, 0, 1, 0, 1, 0, 0x00, 0x02, 0x02, 0x44, 0x01, 0x00]);
const gifGce2 = new Uint8Array([0x21, 0xf9, 0x04, 0x00, 0x14, 0x00, 0x00, 0x00]);
const gifFrame2WithLct = new Uint8Array([
  0x2c, 0, 0, 0, 0, 1, 0, 1, 0, 0x80, // LCT flag=1, size=0 (2 colors = 6 bytes)
  0x00, 0xff, 0x00, 0xff, 0xff, 0x00, // LCT colors
  0x02, 0x02, 0x4c, 0x01, 0x00,       // LZW min code size + data + terminator
]);
const gifTrailer = new Uint8Array([0x3b]);

const gifAnimOrig = Core.concat([
  gifHeaderLsdGct,
  gifNetscape,
  gifAnimexts,
  gifIcc,
  gifGce1,
  gifFrame1,
  gifGce2,
  gifFrame2WithLct,
  gifTrailer,
]);
const gifXmpXml = ascii('<x:xmpmeta><rdf:RDF><rdf:Description xmp:CreatorTool="GifStudio 3.0" xmlns:c2pa="http://c2pa.org/"/></rdf:RDF></x:xmpmeta>');
const gifAnimDirty = Core.concat([
  gifHeaderLsdGct,
  gifNetscape,
  gifCommentExt('hidden gif comment'),
  gifAnimexts,
  gifIcc,
  gifPlainTextExt('overlay watermark text'),
  gifGce1,
  gifFrame1,
  gifAppExt('XMP DataXMP', gifXmpXml),
  gifGce2,
  gifFrame2WithLct,
  gifTrailer,
]);

check('sample is a GIF', Core.detectFormat(gifAnimDirty) === 'gif');
const gifParsed = Core._internals.gifBlocks(gifAnimDirty);
check('_internals.gifBlocks parses valid animated GIF blocks',
  gifParsed.valid && gifParsed.version === 'GIF89a' && gifParsed.headerEnd === gifHeaderLsdGct.length && gifParsed.blocks.length === 11,
  JSON.stringify({ valid: gifParsed.valid, version: gifParsed.version, headerEnd: gifParsed.headerEnd, count: gifParsed.blocks.length }));

const gr = Core.inspect(gifAnimDirty);
check('GIF inspect reports supported: true', gr.format === 'gif' && gr.supported === true);
for (const code of ['comment', 'text', 'xmp', 'c2pa', 'software']) {
  check('GIF inspect finds ' + code, codes(gr).includes(code), codes(gr).join(','));
}
check('GIF comment text read', gr.findings.some((f) => f.code === 'comment' && f.detail.includes('hidden gif comment')));
check('GIF plain-text content read', gr.findings.some((f) => f.code === 'text' && f.detail.includes('overlay watermark text')));
check('GIF XMP CreatorTool read', gr.findings.some((f) => f.code === 'software' && f.detail.includes('GifStudio 3.0')));

const gcAnim = Core.clean(gifAnimDirty);
check('GIF clean restores original animated GIF bytes exactly (lossless, preserves NETSCAPE2.0/ANIMEXTS1.0/ICC/GCE/LCT/LZW)',
  gcAnim.bytes !== null && eq(gcAnim.bytes, gifAnimOrig),
  (gcAnim.bytes ? gcAnim.bytes.length : 'null') + ' vs ' + gifAnimOrig.length);
check('GIF removed list covers Comment, Plain-Text, and XMP DataXMP',
  gcAnim.removed.length === 3 &&
  gcAnim.removed.includes('Comment extension') &&
  gcAnim.removed.includes('Plain-Text extension') &&
  gcAnim.removed.includes('XMP DataXMP extension'),
  gcAnim.removed.join(','));
check('GIF re-inspect after clean: zero findings', Core.inspect(gcAnim.bytes).findings.length === 0);

// Adobe magic-trailer XMP in GIF
const gifMagicXmpDirty = Core.concat([
  gifHeaderLsdGct,
  gifNetscape,
  gifAppExt('XMP DataXMP', Core.concat([gifXmpXml, gifAdobeMagicTrailer()]), true),
  gifGce1,
  gifFrame1,
  gifTrailer,
]);
const gifMagicExpected = Core.concat([gifHeaderLsdGct, gifNetscape, gifGce1, gifFrame1, gifTrailer]);
const grMagic = Core.inspect(gifMagicXmpDirty);
check('GIF Adobe magic-trailer XMP inspect finds xmp, c2pa, software',
  ['xmp', 'c2pa', 'software'].every((c) => codes(grMagic).includes(c)),
  codes(grMagic).join(','));
const gcMagic = Core.clean(gifMagicXmpDirty);
check('GIF Adobe magic-trailer XMP cleans losslessly',
  gcMagic.bytes !== null && eq(gcMagic.bytes, gifMagicExpected) && Core.inspect(gcMagic.bytes).findings.length === 0);

// Dirty GIF87a
const gif87Orig = Core.concat([
  ascii('GIF87a'),
  new Uint8Array([1, 0, 1, 0, 0x80, 0, 0, 0, 0, 0, 255, 255, 255]),
  gifFrame1,
  gifTrailer,
]);
const gif87Dirty = Core.concat([
  gif87Orig.subarray(0, gif87Orig.length - 1),
  gifCommentExt('gif87a secret comment'),
  gifTrailer,
]);
const gr87 = Core.inspect(gif87Dirty);
check('GIF87a inspect finds comment', gr87.supported && codes(gr87).includes('comment'));
const gc87 = Core.clean(gif87Dirty);
check('GIF87a clean restores original bytes exactly',
  gc87.bytes !== null && eq(gc87.bytes, gif87Orig) && Core.inspect(gc87.bytes).findings.length === 0);

// Already-clean GIF identity
check('already-clean GIF: zero findings, bytes identical',
  Core.inspect(gifAnimOrig).findings.length === 0 &&
  Core.clean(gifAnimOrig).removed.length === 0 &&
  eq(Core.clean(gifAnimOrig).bytes, gifAnimOrig));

// Malformed / truncated GIFs degrade explicitly without throwing
const gifMissingTrailer = gifAnimOrig.subarray(0, gifAnimOrig.length - 1);
const gifTruncatedSub = gifAnimOrig.subarray(0, gifAnimOrig.length - 4);
const gifBadIntroducer = Core.concat([gifHeaderLsdGct, new Uint8Array([0x42, 0x00]), gifTrailer]);
const gifBadVersion = Core.concat([ascii('GIF99a'), gifHeaderLsdGct.subarray(6), gifTrailer]);
for (const [label, sample] of [
  ['missing trailer', gifMissingTrailer],
  ['truncated sub-block', gifTruncatedSub],
  ['unrecognized block introducer', gifBadIntroducer],
  ['invalid GIF version', gifBadVersion],
]) {
  const res = Core.clean(sample);
  check('malformed GIF (' + label + ') degrades explicitly',
    res.bytes === null && res.removed.length === 0 && res.degraded === 'gif',
    JSON.stringify(res));
}

/* ---------- ZIP ---------- */
console.log('ZIP');
const zip = Core.makeZip([
  { name: 'a-cleaned.png', data: pc.bytes },
  { name: '照片-cleaned.jpg', data: jc.bytes },
]);
check('zip local header signature', new DataView(zip.buffer, zip.byteOffset).getUint32(0, true) === 0x04034b50);
const eocdOff = zip.length - 22;
const eocd = new DataView(zip.buffer, zip.byteOffset + eocdOff);
check('zip EOCD signature + count', eocd.getUint32(0, true) === 0x06054b50 && eocd.getUint16(10, true) === 2);
try {
  const dir = mkdtempSync(join(tmpdir(), 'pixelwash-'));
  const zipPath = join(dir, 'out.zip');
  writeFileSync(zipPath, zip);
  const listing = execFileSync('python3', ['-c',
    'import zipfile,sys; z=zipfile.ZipFile(sys.argv[1]); print(z.testzip()); print([ (i.filename, i.file_size) for i in z.infolist() ])',
    zipPath], { encoding: 'utf8' });
  check('python zipfile validates CRCs (testzip=None)', listing.includes('None'), listing.trim());
  check('python zipfile lists unicode name', listing.includes('照片-cleaned.jpg'), listing.trim());
} catch (e) {
  check('python zipfile validation ran', false, String(e).slice(0, 200));
}

// Filename sanitization & ZIP Slip regression tests
check('sanitizeFilename strips POSIX traversal', Core.sanitizeFilename('../canary.png') === 'canary.png');
check('sanitizeFilename strips Windows traversal', Core.sanitizeFilename('..\\canary-win.png') === 'canary-win.png');
check('sanitizeFilename strips absolute path', Core.sanitizeFilename('/abs-canary.png') === 'abs-canary.png');
check('sanitizeFilename strips Windows drive + dirs', Core.sanitizeFilename('C:\\evil\\canary.png') === 'canary.png');
check('sanitizeFilename strips bare Windows drive prefix', Core.sanitizeFilename('C:canary.png') === 'canary.png');
check('sanitizeFilename strips NUL and control chars', Core.sanitizeFilename('evil\x00\x1f\x7fname.png') === 'evilname.png');
check('sanitizeFilename replaces remaining colons', Core.sanitizeFilename('photo:12:30.png') === 'photo_12_30.png');
check('sanitizeFilename collapses internal double dots', Core.sanitizeFilename('foo..bar.png') === 'foo.bar.png');
check('sanitizeFilename falls back on traversal-only/dot-only/empty',
  Core.sanitizeFilename('../..') === 'image' &&
  Core.sanitizeFilename('...') === 'image' &&
  Core.sanitizeFilename('/') === 'image' &&
  Core.sanitizeFilename('') === 'image' &&
  Core.sanitizeFilename('..', 'file') === 'file');
check('sanitizeFilename preserves normal Unicode names',
  Core.sanitizeFilename('照片-cleaned.jpg') === '照片-cleaned.jpg' &&
  Core.sanitizeFilename('a-cleaned.png') === 'a-cleaned.png');

// Extract cleanedName from site/index.html and verify single-file & batch naming
const cleanedNameMatch = html.match(/function cleanedName\(item\) \{[\s\S]*?\n\}/);
check('cleanedName function extracted from site/index.html', Boolean(cleanedNameMatch));
const cleanedName = new Function('PixelWashCore', cleanedNameMatch[0] + '; return cleanedName;')(Core);
check('cleanedName sanitizes traversal paths',
  cleanedName({ name: '../canary.png', report: { format: 'png' } }) === 'canary-cleaned.png' &&
  cleanedName({ name: '..\\canary-win.png', report: { format: 'png' } }) === 'canary-win-cleaned.png' &&
  cleanedName({ name: '/abs-canary.png', report: { format: 'png' } }) === 'abs-canary-cleaned.png' &&
  cleanedName({ name: 'C:\\evil\\canary.png', report: { format: 'png' } }) === 'canary-cleaned.png');
check('cleanedName falls back with format extension on traversal/dot-only/empty names',
  cleanedName({ name: '../..', report: { format: 'png' } }) === 'image-cleaned.png' &&
  cleanedName({ name: '...', report: { format: 'jpeg' } }) === 'image-cleaned.jpg' &&
  cleanedName({ name: '/', report: { format: 'webp' } }) === 'image-cleaned.webp' &&
  cleanedName({ name: '/', report: { format: 'gif' } }) === 'image-cleaned.gif');
check('cleanedName preserves GIF extension',
  cleanedName({ name: 'anim.gif', report: { format: 'gif' } }) === 'anim-cleaned.gif');
check('cleanedName preserves normal Unicode names',
  cleanedName({ name: '照片.jpg', report: { format: 'jpeg' } }) === '照片-cleaned.jpg');

// makeZip must sanitize direct caller inputs and deduplicate colliding basenames
const hostileInputs = [
  '../canary.png',
  '..\\canary-win.png',
  '/abs-canary.png',
  'C:\\evil\\canary.png',
  'evil\x00name.png',
  '../..',
  '...',
  'dir1/pic.png',
  'dir2/pic.png',
];
const safeZip = Core.makeZip(hostileInputs.map((name) => ({ name, data: pc.bytes })));
const cleanedZip = Core.makeZip(
  ['../canary.png', '..\\canary-win.png', '/abs-canary.png'].map((n) => ({
    name: cleanedName({ name: n, report: { format: 'png' } }),
    data: pc.bytes,
  }))
);
try {
  const dir = mkdtempSync(join(tmpdir(), 'pixelwash-zipslip-'));
  const safeZipPath = join(dir, 'safe.zip');
  const cleanedZipPath = join(dir, 'cleaned.zip');
  writeFileSync(safeZipPath, safeZip);
  writeFileSync(cleanedZipPath, cleanedZip);
  const pyCheck = 'import json,zipfile,sys; z=zipfile.ZipFile(sys.argv[1]); print(json.dumps({"testzip": z.testzip(), "names": z.namelist()}))';
  const safeRes = JSON.parse(execFileSync('python3', ['-c', pyCheck, safeZipPath], { encoding: 'utf8' }));
  const cleanedRes = JSON.parse(execFileSync('python3', ['-c', pyCheck, cleanedZipPath], { encoding: 'utf8' }));
  const isSafeEntry = (n) => n.length > 0 && !n.includes('..') && !/[\/\\:\x00-\x1f\x7f]/.test(n);

  check('makeZip hostile inputs produce valid ZIP (testzip=None)', safeRes.testzip === null, JSON.stringify(safeRes));
  check('makeZip hostile entries have no traversal, separators, colons, or control chars',
    safeRes.names.length === hostileInputs.length && safeRes.names.every(isSafeEntry),
    JSON.stringify(safeRes.names));
  check('makeZip deduplicates colliding sanitized basenames',
    new Set(safeRes.names).size === hostileInputs.length &&
    safeRes.names.includes('pic.png') &&
    safeRes.names.includes('pic (2).png') &&
    safeRes.names.includes('file') &&
    safeRes.names.includes('file (2)'),
    JSON.stringify(safeRes.names));
  check('cleanedName + makeZip entries are all flat and safe',
    cleanedRes.testzip === null &&
    cleanedRes.names.length === 3 &&
    cleanedRes.names.every(isSafeEntry) &&
    cleanedRes.names[0] === 'canary-cleaned.png' &&
    cleanedRes.names[1] === 'canary-win-cleaned.png' &&
    cleanedRes.names[2] === 'abs-canary-cleaned.png',
    JSON.stringify(cleanedRes));
} catch (e) {
  check('python zipfile security validation ran', false, String(e).slice(0, 200));
}

/* ---------- degradation paths ---------- */
console.log('Degradation');
const gif = ascii('GIF89a' + '\x01\0\x01\0\x80\0\0\0\0\0\xff\xff\xff!\xf9\x04\0\0\0\0\0,\0\0\0\0\x01\0\x01\0\0\x02\x02D\x01\0;');
check('clean 1x1 GIF detected, supported, and unchanged on clean',
  Core.inspect(gif).format === 'gif' && Core.inspect(gif).supported && eq(Core.clean(gif).bytes, gif));
const gifTruncated = gif.subarray(0, gif.length - 1);
const gcTrunc = Core.clean(gifTruncated);
check('truncated GIF clean degrades explicitly (no re-encode)', gcTrunc.bytes === null && gcTrunc.degraded === 'gif');
const heic = Core.concat([new Uint8Array([0, 0, 0, 24]), ascii('ftypheic'), new Uint8Array(16)]);
check('HEIC detected + degraded', Core.clean(heic).degraded === 'heic');
check('unknown bytes degraded', Core.clean(ascii('not an image at all')).bytes === null);
check('already-clean PNG: no findings, bytes unchanged',
  Core.inspect(pngOrig).findings.length === 0 && eq(Core.clean(pngOrig).bytes, pngOrig));

/* ---------- I18N (12 locales) ---------- */
console.log('I18N');
const i18nMatch = html.match(/const I18N = \{[\s\S]*?\n\};/);
check('I18N table extracted from site/index.html', Boolean(i18nMatch));
const I18N = new Function(i18nMatch[0] + '; return I18N;')();
const expectedLocales = ['en', 'zh', 'ja', 'ko', 'es', 'fr', 'de', 'pt', 'it', 'ru', 'ar', 'hi'];
check('all 12 I18N locales list GIF in dropHint and statusUnsupported',
  expectedLocales.every((loc) => I18N[loc] && I18N[loc].dropHint.includes('GIF') && I18N[loc].statusUnsupported.includes('GIF')),
  expectedLocales.filter((loc) => !I18N[loc] || !I18N[loc].dropHint.includes('GIF') || !I18N[loc].statusUnsupported.includes('GIF')).join(','));
check('all 12 I18N locales define statusDegraded',
  expectedLocales.every((loc) => I18N[loc] && typeof I18N[loc].statusDegraded === 'string' && I18N[loc].statusDegraded.includes('{fmt}')),
  expectedLocales.filter((loc) => !I18N[loc] || !I18N[loc].statusDegraded).join(','));

/* ---------- preview blob URL restrictions ---------- */
console.log('Preview security');
const fileInputMatch = html.match(/<input[^>]*id="fileInput"[^>]*>/);
check('fileInput element found in site/index.html', Boolean(fileInputMatch));
const acceptMatch = fileInputMatch && fileInputMatch[0].match(/accept="([^"]+)"/);
const acceptVal = acceptMatch ? acceptMatch[1] : '';
check('fileInput accept excludes wildcard image/* and svg',
  acceptVal.length > 0 && !acceptVal.includes('image/*') && !acceptVal.toLowerCase().includes('svg'),
  acceptVal);
check('fileInput accept includes explicit raster allowlist',
  ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].every((m) => acceptVal.includes(m)),
  acceptVal);

const previewHelperMatch = html.match(/const PREVIEW_MIME_BY_FORMAT =[\s\S]*?function createPreviewUrl\(buf, report\) \{[\s\S]*?\n\}/);
check('createPreviewUrl extracted from site/index.html', Boolean(previewHelperMatch));
const createdBlobs = [];
const mockURL = {
  createObjectURL(blob) {
    createdBlobs.push(blob);
    return 'blob:https://example.test/' + createdBlobs.length;
  },
};
const createPreviewUrl = new Function('URL', previewHelperMatch[0] + '; return createPreviewUrl;')(mockURL);

const svgBytes = ascii('<svg xmlns="http://www.w3.org/2000/svg"><title>inert</title></svg>');
const htmlBytes = ascii('<!doctype html><html><body>hi</body></html>');
const avifBytes = Core.concat([new Uint8Array([0, 0, 0, 24]), ascii('ftypavif'), new Uint8Array(16)]);

check('createPreviewUrl returns null for SVG without calling createObjectURL',
  createPreviewUrl(svgBytes, Core.inspect(svgBytes)) === null && createdBlobs.length === 0);
check('createPreviewUrl returns null for HTML without calling createObjectURL',
  createPreviewUrl(htmlBytes, Core.inspect(htmlBytes)) === null && createdBlobs.length === 0);
check('createPreviewUrl returns null for HEIC without calling createObjectURL',
  createPreviewUrl(heic, Core.inspect(heic)) === null && createdBlobs.length === 0);
check('createPreviewUrl returns null for AVIF without calling createObjectURL',
  createPreviewUrl(avifBytes, Core.inspect(avifBytes)) === null && createdBlobs.length === 0);

const jpegUrl = createPreviewUrl(jpegOrig, Core.inspect(jpegOrig));
const pngUrl = createPreviewUrl(pngOrig, Core.inspect(pngOrig));
const webpUrl = createPreviewUrl(webpExpectedClean, Core.inspect(webpExpectedClean));
const gifUrl = createPreviewUrl(gif, Core.inspect(gif));
check('createPreviewUrl creates typed raster blobs for verified jpeg/png/webp/gif',
  Boolean(jpegUrl && pngUrl && webpUrl && gifUrl) &&
  createdBlobs.length === 4 &&
  createdBlobs[0].type === 'image/jpeg' &&
  createdBlobs[1].type === 'image/png' &&
  createdBlobs[2].type === 'image/webp' &&
  createdBlobs[3].type === 'image/gif',
  createdBlobs.map((b) => b.type).join(','));

const escMatch = html.match(/function esc\(s\) \{[\s\S]*?\n\}/);
const fmtSizeMatch = html.match(/function fmtSize\(n\) \{[\s\S]*?\n\}/);
const statusHtmlMatch = html.match(/function statusHtml\(item\) \{[\s\S]*?\n\}/);
const cardFnMatch = html.match(/function cardHtml\(item\) \{[\s\S]*?\n\}/);
check('cardHtml extracted from site/index.html', Boolean(escMatch && fmtSizeMatch && statusHtmlMatch && cardFnMatch));
const cardHtml = new Function('t', [escMatch[0], fmtSizeMatch[0], statusHtmlMatch[0], cardFnMatch[0], 'return cardHtml;'].join('\n'))((k) => k);
const unsupportedCard = cardHtml({ id: 1, name: 'inert.svg', url: null, report: Core.inspect(svgBytes), cleaned: null });
check('cardHtml renders static placeholder and no blob URL when item.url is null',
  unsupportedCard.includes('<div class="thumb" aria-hidden="true"></div>') &&
  !unsupportedCard.includes('<img class="thumb"') &&
  !unsupportedCard.includes('blob:'),
  unsupportedCard);
const supportedCard = cardHtml({ id: 2, name: 'photo.png', url: pngUrl, report: Core.inspect(pngOrig), cleaned: null });
check('cardHtml renders img.thumb when item.url is present',
  supportedCard.includes('<img class="thumb" alt="" src="' + pngUrl + '">'),
  supportedCard);
check('clearBtn guards URL.revokeObjectURL when item.url is null',
  /if\s*\(\s*i\.url\s*\)\s*URL\.revokeObjectURL\(\s*i\.url\s*\)/.test(html));

/* ---------- Intent landing pages, SEO, sitemap, robots & generator sync ---------- */
console.log('Landing pages & SEO');
const expectedSlugs = [
  'remove-exif',
  'remove-gps-from-photo',
  'remove-c2pa-metadata',
  'remove-stable-diffusion-metadata',
  'remove-comfyui-workflow',
  'png-metadata-remover',
  'webp-metadata-remover',
];
check('generator defines all 7 P0 intent routes',
  PAGES.length === 7 && expectedSlugs.every((s) => PAGES.some((p) => p.slug === s)),
  PAGES.map((p) => p.slug).join(','));

// Shared I18N completeness across all 12 locales
const enKeys = Object.keys(I18N.en);
check('all 12 I18N locales define every key from en with non-empty strings',
  expectedLocales.every((loc) => I18N[loc] && enKeys.every((k) => typeof I18N[loc][k] === 'string' && I18N[loc][k].trim().length > 0)),
  expectedLocales.filter((loc) => !I18N[loc] || enKeys.some((k) => !I18N[loc][k])).join(','));

// Homepage canonical, OpenGraph, WebApplication JSON-LD, and internal nav to all 7 routes
check('homepage has canonical, OpenGraph, and WebApplication JSON-LD',
  html.includes('<link rel="canonical" href="' + DEFAULT_SITE_URL + '/">') &&
  html.includes('<meta property="og:title"') &&
  html.includes('<meta property="og:description"') &&
  html.includes('<meta property="og:url" content="' + DEFAULT_SITE_URL + '/">') &&
  html.includes('"@type":"WebApplication"'));
check('homepage internal nav links to all 7 intent routes',
  expectedSlugs.every((slug) => html.includes('href="./' + slug + '/"')));

// Run generator in memory and verify zero drift on disk
const generatedFiles = buildAllFiles(html, DEFAULT_SITE_URL);
check('generator produces 19 files (7 landing pages + sitemap + robots, mirrored at repo root for Pages, plus root index.html)', generatedFiles.size === 19, String(generatedFiles.size));

const seenTitles = new Set();
const seenDescs = new Set();
const seenCanonicals = new Set();
const seenH1s = new Set();

const homepageTitle = (html.match(/<title>([^<]+)<\/title>/) || [])[1] || '';
const homepageDesc = (html.match(/<meta name="description" content="([^"]+)">/) || [])[1] || '';
seenTitles.add(homepageTitle);
seenDescs.add(homepageDesc);
seenCanonicals.add(DEFAULT_SITE_URL + '/');

for (const [relPath, expectedContent] of generatedFiles.entries()) {
  const absPath = join(root, relPath);
  const exists = existsSync(absPath);
  check(relPath + ' exists on disk', exists);
  const actualContent = exists ? readFileSync(absPath, 'utf8') : '';
  check(relPath + ' matches in-memory generator output (no drift)', actualContent === expectedContent);
}

for (const slug of expectedSlugs) {
  const relPath = `site/${slug}/index.html`;
  const pageHtml = readFileSync(join(root, relPath), 'utf8');

  // Verbatim core engine parity
  const pageCore = pageHtml.split('/* CORE START */')[1]?.split('/* CORE END */')[0];
  check(slug + ' embeds verbatim PixelWashCore block', pageCore === coreCode);

  // Unique title, description, canonical, H1, OpenGraph
  const title = (pageHtml.match(/<title>([^<]+)<\/title>/) || [])[1] || '';
  const desc = (pageHtml.match(/<meta name="description" content="([^"]+)">/) || [])[1] || '';
  const canonical = (pageHtml.match(/<link rel="canonical" href="([^"]+)">/) || [])[1] || '';
  const h1 = (pageHtml.match(/<h1 id="pageH1">([^<]+)<\/h1>/) || [])[1] || '';
  const expectedCanonical = `${DEFAULT_SITE_URL}/${slug}/`;

  check(slug + ' has unique title, description, canonical, and H1',
    Boolean(title && desc && h1) &&
    canonical === expectedCanonical &&
    !seenTitles.has(title) &&
    !seenDescs.has(desc) &&
    !seenCanonicals.has(canonical) &&
    !seenH1s.has(h1),
    JSON.stringify({ title, canonical, h1 }));
  seenTitles.add(title);
  seenDescs.add(desc);
  seenCanonicals.add(canonical);
  seenH1s.add(h1);

  check(slug + ' has OpenGraph and Twitter meta tags',
    pageHtml.includes('<meta property="og:title"') &&
    pageHtml.includes('<meta property="og:description"') &&
    pageHtml.includes('<meta property="og:url" content="' + expectedCanonical + '">') &&
    pageHtml.includes('<meta name="twitter:card" content="summary">'));

  // JSON-LD WebApplication + FAQPage validation
  const ldMatch = pageHtml.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/);
  let ldOk = false;
  if (ldMatch) {
    try {
      const ld = JSON.parse(ldMatch[1]);
      const graph = Array.isArray(ld['@graph']) ? ld['@graph'] : [];
      const webApp = graph.find((n) => n['@type'] === 'WebApplication');
      const faqPage = graph.find((n) => n['@type'] === 'FAQPage');
      ldOk = Boolean(
        webApp && webApp.url === expectedCanonical && webApp.codeRepository === REPO_URL &&
        faqPage && Array.isArray(faqPage.mainEntity) && faqPage.mainEntity.length >= 3 &&
        faqPage.mainEntity.every((q) => q['@type'] === 'Question' && q.name && q.acceptedAnswer?.text)
      );
    } catch (_) { ldOk = false; }
  }
  check(slug + ' has valid WebApplication + FAQPage JSON-LD', ldOk);

  // FAQ section with lossless, privacy, and public repo proof link
  check(slug + ' includes FAQ disclosures and public repo link',
    pageHtml.includes('<section class="faq"') &&
    (pageHtml.match(/<details[\s>]/g) || []).length >= 3 &&
    pageHtml.includes('href="' + REPO_URL + '"'));

  // Internal navigation links back to / and all 6 sibling routes
  const siblings = expectedSlugs.filter((s) => s !== slug);
  check(slug + ' links back to ../ and all 6 sibling intent routes',
    pageHtml.includes('href="../"') &&
    siblings.every((sib) => pageHtml.includes('href="../' + sib + '/"')));

  // 12-language PAGE_I18N completeness without English fallback
  const pageI18nMatch = pageHtml.match(/const PAGE_I18N = (\{[\s\S]*?\});/);
  const pageI18n = pageI18nMatch ? JSON.parse(pageI18nMatch[1]) : null;
  const enPage = pageI18n?.en;
  const all12Valid = Boolean(pageI18n && enPage) && expectedLocales.every((loc) => {
    const p = pageI18n[loc];
    if (!p || !p.title || !p.h1 || !p.intro || !Array.isArray(p.faq) || p.faq.length !== enPage.faq.length) return false;
    if (!p.faq.every((f) => f.q && f.a)) return false;
    if (loc !== 'en') {
      if (p.h1 === enPage.h1 || p.intro === enPage.intro) return false;
      if (p.faq.some((f, i) => f.q === enPage.faq[i].q || f.a === enPage.faq[i].a)) return false;
    }
    return true;
  });
  check(slug + ' PAGE_I18N has complete 12-language translations without English fallback', all12Valid);

  // Offline / zero external network requests check
  check(slug + ' makes zero external script/stylesheet/network calls',
    !/<script[^>]+src=/i.test(pageHtml) &&
    !/<link[^>]+rel="stylesheet"/i.test(pageHtml) &&
    !/\b(fetch|XMLHttpRequest|sendBeacon)\s*\(/i.test(pageHtml));
}

// Execute PixelWashCore extracted from a generated landing page to verify standalone lossless cleaning
const sampleLandingHtml = readFileSync(join(root, 'site/remove-exif/index.html'), 'utf8');
const sampleLandingCoreCode = sampleLandingHtml.split('/* CORE START */')[1].split('/* CORE END */')[0];
const LandingCore = new Function(sampleLandingCoreCode + '; return PixelWashCore;')();
check('generated landing page embedded engine cleans JPEG, PNG, WebP, and GIF losslessly',
  eq(LandingCore.clean(jpegDirty).bytes, jpegOrig) &&
  eq(LandingCore.clean(pngDirty).bytes, pngOrig) &&
  eq(LandingCore.clean(webpPrefixedDirty).bytes, webpExpectedClean) &&
  eq(LandingCore.clean(gifAnimDirty).bytes, gifAnimOrig));

// Sitemap & robots.txt validation
const sitemapXml = readFileSync(join(root, 'site/sitemap.xml'), 'utf8');
const robotsTxt = readFileSync(join(root, 'site/robots.txt'), 'utf8');
check('site/sitemap.xml lists homepage and all 7 landing routes',
  sitemapXml.includes(`<loc>${DEFAULT_SITE_URL}/</loc>`) &&
  expectedSlugs.every((slug) => sitemapXml.includes(`<loc>${DEFAULT_SITE_URL}/${slug}/</loc>`)));
check('site/robots.txt allows crawling and references sitemap.xml',
  robotsTxt.includes('User-agent: *') &&
  robotsTxt.includes('Allow: /') &&
  robotsTxt.includes(`Sitemap: ${DEFAULT_SITE_URL}/sitemap.xml`));

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
