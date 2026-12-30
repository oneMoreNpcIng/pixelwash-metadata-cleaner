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
import { deflateSync } from 'node:zlib';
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
const jr = await Core.inspect(jpegDirty);
for (const code of ['exif', 'gps', 'software', 'author', 'xmp', 'c2pa', 'photoshop', 'comment']) {
  check('inspect finds ' + code, codes(jr).includes(code), codes(jr).join(','));
}
check('software value read', jr.findings.some((f) => f.code === 'software' && f.detail.includes('SecretSoft')));
check('author value read', jr.findings.some((f) => f.code === 'author' && f.detail.includes('Jane Doe')));
const jc = Core.clean(jpegDirty);
check('clean restores original bytes exactly (lossless)', eq(jc.bytes, jpegOrig),
  jc.bytes.length + ' vs ' + jpegOrig.length);
check('removed list covers APP1/APP13/COM/APP11', jc.removed.length === 5, jc.removed.join(','));
check('re-inspect after clean: zero findings', (await Core.inspect(jc.bytes)).findings.length === 0);

// Multi-segment JPEG XT APP11 JUMBF correlation (En=1 Z=1,2 stripped; unrelated En=2 preserved)
const markerZ2 = 'INERT_CONTINUATION_PAYLOAD_Z2';
const app11Seg1 = jpegSegment(0xeb, ascii('JP\x00\x01\x00\x00\x00\x01\x00\x00\x00\x30jumbc2pa-manifest-part1'));
const app11Seg2 = jpegSegment(0xeb, ascii('JP\x00\x01\x00\x00\x00\x02' + markerZ2));
const app11Unrelated = jpegSegment(0xeb, ascii('JP\x00\x02\x00\x00\x00\x01\x00\x00\x00\x18hdrmHDR-GAIN-MAP'));
const jpegApp11Expected = Core.concat([
  jpegOrig.subarray(0, 2),
  app11Unrelated,
  jpegOrig.subarray(2),
]);
const jpegApp11Dirty = Core.concat([
  jpegOrig.subarray(0, 2),
  app11Seg1,
  app11Unrelated,
  app11Seg2,
  jpegOrig.subarray(2),
]);
const jrApp11 = await Core.inspect(jpegApp11Dirty);
check('multi-segment APP11 JUMBF inspect reports both Z=1 and Z=2 as c2pa (ignores unrelated En=2)',
  jrApp11.findings.filter((f) => f.code === 'c2pa').length === 2 && jrApp11.findings.length === 2,
  JSON.stringify(jrApp11.findings));
const jcApp11 = Core.clean(jpegApp11Dirty);
check('multi-segment APP11 JUMBF clean strips both segments and preserves unrelated En=2 losslessly',
  jcApp11.bytes !== null &&
  eq(jcApp11.bytes, jpegApp11Expected) &&
  jcApp11.removed.length === 2 &&
  !Buffer.from(jcApp11.bytes).toString('latin1').includes(markerZ2) &&
  Buffer.from(jcApp11.bytes).toString('latin1').includes('HDR-GAIN-MAP'),
  (jcApp11.bytes ? jcApp11.bytes.length : 'null') + ' vs ' + jpegApp11Expected.length);
check('multi-segment APP11 JUMBF re-inspect after clean: zero findings',
  jcApp11.bytes !== null && (await Core.inspect(jcApp11.bytes)).findings.length === 0);

// Out-of-order multi-segment APP11 JUMBF (Z=2 before Z=1)
const jpegApp11OutOfOrder = Core.concat([
  jpegOrig.subarray(0, 2),
  app11Seg2,
  app11Unrelated,
  app11Seg1,
  jpegOrig.subarray(2),
]);
const jrApp11Ooo = await Core.inspect(jpegApp11OutOfOrder);
check('out-of-order APP11 JUMBF (Z=2 before Z=1) inspect reports both segments',
  jrApp11Ooo.findings.filter((f) => f.code === 'c2pa').length === 2,
  JSON.stringify(jrApp11Ooo.findings));
const jcApp11Ooo = Core.clean(jpegApp11OutOfOrder);
check('out-of-order APP11 JUMBF clean strips both segments and preserves unrelated En=2',
  jcApp11Ooo.bytes !== null &&
  eq(jcApp11Ooo.bytes, jpegApp11Expected) &&
  !Buffer.from(jcApp11Ooo.bytes).toString('latin1').includes(markerZ2) &&
  (await Core.inspect(jcApp11Ooo.bytes)).findings.length === 0);

// Split TBox across APP11 packets (LBox + 'ju' in Z=1, 'mb' + payload in Z=2)
const app11Split1 = jpegSegment(0xeb, ascii('JP\x00\x03\x00\x00\x00\x01\x00\x00\x00\x20ju'));
const app11Split2 = jpegSegment(0xeb, ascii('JP\x00\x03\x00\x00\x00\x02mbSPLIT_TBOX_PAYLOAD'));
const jpegApp11Split = Core.concat([
  jpegOrig.subarray(0, 2),
  app11Split2,
  app11Split1,
  jpegOrig.subarray(2),
]);
const jrApp11Split = await Core.inspect(jpegApp11Split);
check('split TBox APP11 JUMBF inspect detects reassembled jumb box type across packets',
  jrApp11Split.findings.filter((f) => f.code === 'c2pa').length === 2,
  JSON.stringify(jrApp11Split.findings));
const jcApp11Split = Core.clean(jpegApp11Split);
check('split TBox APP11 JUMBF clean strips both packets and restores original bytes',
  jcApp11Split.bytes !== null &&
  eq(jcApp11Split.bytes, jpegOrig) &&
  !Buffer.from(jcApp11Split.bytes).toString('latin1').includes('SPLIT_TBOX_PAYLOAD') &&
  (await Core.inspect(jcApp11Split.bytes)).findings.length === 0);

// Truncated/malformed APP11 payload shorter than 8 bytes handled safely without throwing
const app11Short = jpegSegment(0xeb, ascii('JP\x00\x01'));
const jpegApp11Short = Core.concat([
  jpegOrig.subarray(0, 2),
  app11Short,
  jpegOrig.subarray(2),
]);
const jrApp11Short = await Core.inspect(jpegApp11Short);
const jcApp11Short = Core.clean(jpegApp11Short);
check('truncated APP11 payload (< 8 bytes) handled safely without throwing',
  jrApp11Short.findings.length === 0 &&
  jcApp11Short.bytes !== null &&
  eq(jcApp11Short.bytes, jpegApp11Short));

// JPEG APPn allowlist: strip non-allowlisted APPn (APP12 Ducky, non-ICC APP2 MPF/FPXR/short, APP3 Meta, APP7)
// while preserving APP0 (JFIF), APP2 (ICC_PROFILE\0), APP14 (Adobe), and pixel scan byte-identically
const app2IccSeg = jpegSegment(0xe2, ascii('ICC_PROFILE\0\x01\x01FAKE_ICC_PROFILE_BYTES'));
const app14AdobeSeg = jpegSegment(0xee, ascii('Adobe\x00\x64\x00\x00\x00\x00\x00'));
const appnDirtyMarkers = [
  { name: 'APP12 Ducky', marker: 0xec, payload: 'Ducky\0\0\x01\0\x04\0\0\0\x50COPYRIGHT_MARKER', canary: 'COPYRIGHT_MARKER' },
  { name: 'APP2 MPF', marker: 0xe2, payload: 'MPF\0II*\0\x08\0\0\0MPF_MARKER', canary: 'MPF_MARKER' },
  { name: 'APP2 FPXR', marker: 0xe2, payload: 'FPXR\0\x00FPXR_MARKER', canary: 'FPXR_MARKER' },
  { name: 'APP2 metadata', marker: 0xe2, payload: 'SHORT', canary: 'SHORT' },
  { name: 'APP3 Meta', marker: 0xe3, payload: 'Meta\0\0META_MARKER', canary: 'META_MARKER' },
  { name: 'APP7 metadata', marker: 0xe7, payload: 'CUSTOM_APP7_MARKER', canary: 'CUSTOM_APP7_MARKER' },
];
const jpegAppnExpected = Core.concat([
  jpegOrig.subarray(0, 2),
  app2IccSeg,
  app14AdobeSeg,
  jpegOrig.subarray(2),
]);
const jpegAppnDirty = Core.concat([
  jpegOrig.subarray(0, 2),
  app2IccSeg,
  ...appnDirtyMarkers.map((m) => jpegSegment(m.marker, ascii(m.payload))),
  app14AdobeSeg,
  jpegOrig.subarray(2),
]);
const jrAppnBefore = await Core.inspect(jpegAppnDirty);
check('JPEG APPn allowlist inspect detects all non-allowlisted APPn segments and ignores ICC/Adobe/JFIF',
  jrAppnBefore.findings.length === appnDirtyMarkers.length &&
  jrAppnBefore.findings.every((f) => f.code === 'app'),
  JSON.stringify(jrAppnBefore.findings));
const jcAppn = Core.clean(jpegAppnDirty);
const cleanedAppnStr = jcAppn.bytes ? Buffer.from(jcAppn.bytes).toString('latin1') : '';
check('JPEG APPn allowlist clean strips non-allowlisted APPn and preserves ICC/Adobe/JFIF/scan byte-identically',
  jcAppn.bytes !== null &&
  eq(jcAppn.bytes, jpegAppnExpected) &&
  appnDirtyMarkers.every((m) => !cleanedAppnStr.includes(m.canary)) &&
  cleanedAppnStr.includes('ICC_PROFILE\0\x01\x01FAKE_ICC_PROFILE_BYTES') &&
  cleanedAppnStr.includes('Adobe\x00\x64'),
  (jcAppn.bytes ? jcAppn.bytes.length : 'null') + ' vs ' + jpegAppnExpected.length);
check('JPEG APPn allowlist clean records descriptive removed labels',
  appnDirtyMarkers.every((m) => jcAppn.removed.includes(m.name)),
  jcAppn.removed.join(', '));
check('JPEG APPn allowlist re-inspect after clean: zero findings',
  jcAppn.bytes !== null && (await Core.inspect(jcAppn.bytes)).findings.length === 0);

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
const jrSinglePad = await Core.inspect(jpegSinglePadDirty);
for (const code of ['exif', 'gps', 'software', 'author', 'comment']) {
  check('single 0xFF padded JPEG inspect finds ' + code, codes(jrSinglePad).includes(code), codes(jrSinglePad).join(','));
}
const jcSinglePad = Core.clean(jpegSinglePadDirty);
check('single 0xFF padded JPEG cleans losslessly (preserves kept fill byte, drops removed fill bytes)',
  jcSinglePad.bytes !== null && eq(jcSinglePad.bytes, jpegSinglePadExpected),
  (jcSinglePad.bytes ? jcSinglePad.bytes.length : 'null') + ' vs ' + jpegSinglePadExpected.length);
check('single 0xFF padded JPEG re-inspect after clean: zero findings',
  jcSinglePad.bytes !== null && (await Core.inspect(jcSinglePad.bytes)).findings.length === 0);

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
const jrMultiPad = await Core.inspect(jpegMultiPadDirty);
for (const code of ['exif', 'gps', 'xmp', 'c2pa', 'software', 'author']) {
  check('multi 0xFF padded JPEG inspect finds ' + code, codes(jrMultiPad).includes(code), codes(jrMultiPad).join(','));
}
const jcMultiPad = Core.clean(jpegMultiPadDirty);
check('multi 0xFF padded JPEG cleans losslessly',
  jcMultiPad.bytes !== null && eq(jcMultiPad.bytes, jpegMultiPadExpected),
  (jcMultiPad.bytes ? jcMultiPad.bytes.length : 'null') + ' vs ' + jpegMultiPadExpected.length);
check('multi 0xFF padded JPEG re-inspect after clean: zero findings',
  jcMultiPad.bytes !== null && (await Core.inspect(jcMultiPad.bytes)).findings.length === 0);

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

// Post-SOS pre-EOI metadata (COM + APP1 EXIF, including 0xFF fill bytes before marker)
const jpegBeforeEoi = jpegOrig.subarray(0, jpegOrig.length - 2);
const jpegEoi = jpegOrig.subarray(jpegOrig.length - 2);
const jpegPostSos = Core.concat([
  jpegBeforeEoi,
  jpegSegment(0xfe, ascii('INERT_POST_SOS_COM_MARKER')),
  new Uint8Array([0xff, 0xff]),
  jpegSegment(0xe1, Core.concat([ascii('Exif\0\0'), tiff])),
  jpegEoi,
]);
const jrPostSos = await Core.inspect(jpegPostSos);
for (const code of ['comment', 'exif', 'gps', 'software', 'author']) {
  check('post-SOS pre-EOI JPEG inspect finds ' + code, codes(jrPostSos).includes(code), codes(jrPostSos).join(','));
}
const jcPostSos = Core.clean(jpegPostSos);
check('post-SOS pre-EOI JPEG clean strips metadata and restores original bytes exactly',
  jcPostSos.bytes !== null && eq(jcPostSos.bytes, jpegOrig),
  (jcPostSos.bytes ? jcPostSos.bytes.length : 'null') + ' vs ' + jpegOrig.length);
check('post-SOS pre-EOI JPEG clean leaves no marker bytes and zero re-inspect findings',
  jcPostSos.bytes !== null &&
  !Buffer.from(jcPostSos.bytes).toString('latin1').includes('INERT_POST_SOS_COM_MARKER') &&
  (await Core.inspect(jcPostSos.bytes)).findings.length === 0);

// Multi-scan progressive JPEG with stuffed 0xFF 0x00, RST0..RST7 (including padded RST), and inter-scan + post-scan metadata
const sosSegOrig = jpegOrigSegs.find((s) => s.sos);
const jpegBeforeSos = jpegOrig.subarray(0, sosSegOrig.start);
const sosHeaderOnly = jpegOrig.subarray(sosSegOrig.start, sosSegOrig.dataStart + (jpegOrig[sosSegOrig.start + 2] << 8 | jpegOrig[sosSegOrig.start + 3]) - 2);
const scan1Entropy = new Uint8Array([0x12, 0xff, 0x00, 0x34, 0xff, 0xd0, 0x56, 0xff, 0xff, 0xd1, 0x78]);
const scan2Entropy = new Uint8Array([0x9a, 0xff, 0x00, 0xbc, 0xff, 0xd7, 0xde]);
const progressiveClean = Core.concat([
  jpegBeforeSos,
  sosHeaderOnly,
  scan1Entropy,
  sosHeaderOnly,
  scan2Entropy,
  jpegEoi,
]);
const progressiveDirty = Core.concat([
  jpegBeforeSos,
  sosHeaderOnly,
  scan1Entropy,
  jpegSegment(0xfe, ascii('INTER_SCAN_SECRET_COMMENT')),
  jpegSegment(0xe1, Core.concat([ascii('Exif\0\0'), tiff])),
  sosHeaderOnly,
  scan2Entropy,
  jpegSegment(0xeb, ascii('\0\0\0\x10jumbc2pa-post-scan')),
  jpegEoi,
]);
const jrProg = await Core.inspect(progressiveDirty);
for (const code of ['comment', 'exif', 'gps', 'software', 'author', 'c2pa']) {
  check('multi-scan progressive JPEG inspect finds ' + code, codes(jrProg).includes(code), codes(jrProg).join(','));
}
const jcProg = Core.clean(progressiveDirty);
check('multi-scan progressive JPEG clean strips inter-scan and post-scan metadata losslessly',
  jcProg.bytes !== null && eq(jcProg.bytes, progressiveClean),
  (jcProg.bytes ? jcProg.bytes.length : 'null') + ' vs ' + progressiveClean.length);
check('multi-scan progressive JPEG clean leaves zero re-inspect findings',
  jcProg.bytes !== null && (await Core.inspect(jcProg.bytes)).findings.length === 0);

// Post-EOI trailing metadata (APP1 EXIF block appended after EOI)
const jpegPostEoi = Core.concat([
  jpegOrig,
  jpegSegment(0xe1, Core.concat([ascii('Exif\0\0'), ascii('INERT_POST_EOI_EXIF_MARKER')])),
]);
const jrPostEoi = await Core.inspect(jpegPostEoi);
check('post-EOI trailing bytes JPEG inspect reports trailing finding',
  codes(jrPostEoi).includes('trailing'), codes(jrPostEoi).join(','));
const jcPostEoi = Core.clean(jpegPostEoi);
check('post-EOI trailing bytes JPEG clean drops trailing bytes and restores original bytes exactly',
  jcPostEoi.bytes !== null && eq(jcPostEoi.bytes, jpegOrig),
  (jcPostEoi.bytes ? jcPostEoi.bytes.length : 'null') + ' vs ' + jpegOrig.length);
check('post-EOI trailing bytes JPEG clean leaves no marker bytes and zero re-inspect findings',
  jcPostEoi.bytes !== null &&
  !Buffer.from(jcPostEoi.bytes).toString('latin1').includes('INERT_POST_EOI_EXIF_MARKER') &&
  (await Core.inspect(jcPostEoi.bytes)).findings.length === 0);

// Truncated JPEG missing EOI (mid-scan and truncated SOS header) must stop safely and degrade explicitly
const jpegMissingEoi = jpegOrig.subarray(0, jpegOrig.length - 2);
const jcMissingEoi = Core.clean(jpegMissingEoi);
check('truncated JPEG missing EOI degrades explicitly without infinite loop',
  jcMissingEoi.bytes === null && jcMissingEoi.degraded === 'jpeg' && jcMissingEoi.removed.length === 0,
  JSON.stringify(jcMissingEoi));
const jpegTruncSosHdr = Core.concat([jpegBeforeSos, new Uint8Array([0xff, 0xda, 0x00, 0x0c, 0x01])]);
const jcTruncSosHdr = Core.clean(jpegTruncSosHdr);
check('truncated JPEG with incomplete SOS header degrades explicitly',
  jcTruncSosHdr.bytes === null && jcTruncSosHdr.degraded === 'jpeg',
  JSON.stringify(jcTruncSosHdr));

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
const pr = await Core.inspect(pngDirty);
for (const code of ['sd', 'comfyui', 'author', 'exif', 'gps', 'c2pa', 'text']) {
  check('inspect finds ' + code, codes(pr).includes(code), codes(pr).join(','));
}
check('SD parameters excerpt shown', pr.findings.some((f) => f.code === 'sd' && f.detail.includes('Steps: 20')));
check('ComfyUI workflow excerpt shown', pr.findings.some((f) => f.code === 'comfyui' && f.detail.includes('KSampler')));
const pc = Core.clean(pngDirty);
check('clean restores original bytes exactly (lossless)', eq(pc.bytes, pngOrig),
  pc.bytes.length + ' vs ' + pngOrig.length);
check('re-inspect after clean: zero findings', (await Core.inspect(pc.bytes)).findings.length === 0);
// every kept chunk CRC still valid
let crcOk = true;
for (const ch of Core._internals.pngChunks(pc.bytes)) {
  const stored = new DataView(pc.bytes.buffer, pc.bytes.byteOffset + ch.end - 4).getUint32(0, false);
  if (stored !== Core.crc32(pc.bytes.subarray(ch.start + 4, ch.dataEnd))) crcOk = false;
}
check('all chunk CRCs valid after clean', crcOk);

// PNG with compressed zTXt SD prompt, compressed iTXt ComfyUI workflow, XMP iTXt, and kept iCCP profile
const sdPromptStr = 'cinematic portrait, 8k\nSteps: 30, Sampler: DPM++ 2M, CFG scale: 6.5';
const comfyPromptStr = JSON.stringify({ 7: { class_type: 'CLIPTextEncode', inputs: { text: 'secret comfy prompt' } } });
const pngXmpStr = '<x:xmpmeta><rdf:RDF><rdf:Description xmp:CreatorTool="Photoshop 25.0" xmlns:c2pa="http://c2pa.org/"><dc:creator><rdf:Seq><rdf:li>Alice Smith</rdf:li></rdf:Seq></dc:creator></rdf:Description></rdf:RDF></x:xmpmeta>';
const iccpPayload = Core.concat([ascii('Display P3\0'), new Uint8Array([0]), new Uint8Array(deflateSync(Buffer.from('fake-icc-profile-data')))]);
const pngWithIccpOrig = Core.concat([
  pngOrig.subarray(0, ihdrEnd),
  pngChunk('iCCP', iccpPayload),
  pngOrig.subarray(ihdrEnd),
]);
const pngAdvancedDirty = Core.concat([
  pngOrig.subarray(0, ihdrEnd),
  pngChunk('iCCP', iccpPayload),
  pngChunk('zTXt', Core.concat([ascii('parameters\0'), new Uint8Array([0]), new Uint8Array(deflateSync(Buffer.from(sdPromptStr)))])),
  pngChunk('iTXt', Core.concat([ascii('prompt\0'), new Uint8Array([1, 0]), ascii('\0\0'), new Uint8Array(deflateSync(Buffer.from(comfyPromptStr)))])),
  pngChunk('iTXt', Core.concat([ascii('XML:com.adobe.xmp\0'), new Uint8Array([0, 0]), ascii('\0\0'), ascii(pngXmpStr)])),
  pngOrig.subarray(ihdrEnd),
]);
const prAdv = await Core.inspect(pngAdvancedDirty);
check('compressed zTXt SD prompt decoded and classified as sd',
  prAdv.findings.some((f) => f.code === 'sd' && f.detail.includes('Steps: 30')),
  JSON.stringify(prAdv.findings));
check('compressed iTXt ComfyUI prompt decoded and classified as comfyui',
  prAdv.findings.some((f) => f.code === 'comfyui' && f.detail.includes('CLIPTextEncode')),
  JSON.stringify(prAdv.findings));
for (const code of ['xmp', 'software', 'author', 'c2pa']) {
  check('PNG XML:com.adobe.xmp iTXt emits ' + code, codes(prAdv).includes(code), codes(prAdv).join(','));
}
check('PNG XMP CreatorTool and dc:creator extracted',
  prAdv.findings.some((f) => f.code === 'software' && f.detail.includes('Photoshop 25.0')) &&
  prAdv.findings.some((f) => f.code === 'author' && f.detail.includes('Alice Smith')));
check('PNG iCCP reports profile name with kept: true',
  prAdv.findings.some((f) => f.code === 'icc' && f.kept === true && f.detail.includes('Display P3')),
  JSON.stringify(prAdv.findings));

// Compressed iTXt XML:com.adobe.xmp also routes to xmpFindings
const pngCompressedXmp = Core.concat([
  pngOrig.subarray(0, ihdrEnd),
  pngChunk('iTXt', Core.concat([ascii('XML:com.adobe.xmp\0'), new Uint8Array([1, 0]), ascii('\0\0'), new Uint8Array(deflateSync(Buffer.from(pngXmpStr)))])),
  pngOrig.subarray(ihdrEnd),
]);
const prCompXmp = await Core.inspect(pngCompressedXmp);
check('compressed PNG XML:com.adobe.xmp iTXt emits xmp, software, author, c2pa',
  ['xmp', 'software', 'author', 'c2pa'].every((c) => codes(prCompXmp).includes(c)),
  codes(prCompXmp).join(','));

// PNG iCCP stays byte-for-byte intact after clean and recheck leaves only kept finding
const pcAdv = Core.clean(pngAdvancedDirty);
check('PNG clean keeps iCCP chunk byte-for-byte intact',
  eq(pcAdv.bytes, pngWithIccpOrig),
  pcAdv.bytes.length + ' vs ' + pngWithIccpOrig.length);
const prAdvAfter = await Core.inspect(pcAdv.bytes);
check('PNG re-inspect after clean leaves zero removable findings and retains kept iCCP',
  prAdvAfter.findings.filter((f) => !f.kept).length === 0 &&
  prAdvAfter.findings.some((f) => f.code === 'icc' && f.kept === true && f.detail.includes('Display P3')));

// Decompression safety cap prevents memory exhaustion from crafted zlib bomb
const zipBomb = new Uint8Array(deflateSync(Buffer.alloc(2 * 1024 * 1024, 0x41)));
const pngZipBomb = Core.concat([
  pngOrig.subarray(0, ihdrEnd),
  pngChunk('zTXt', Core.concat([ascii('parameters\0'), new Uint8Array([0]), zipBomb])),
  pngOrig.subarray(ihdrEnd),
]);
const prBomb = await Core.inspect(pngZipBomb);
check('oversized zlib stream hits safety cap and falls back to compressed placeholder',
  prBomb.findings.some((f) => f.code === 'sd' && f.detail.includes('(compressed text,')),
  JSON.stringify(prBomb.findings));

// Post-IEND trailing data in PNG
const pngTrailingMarker = ascii('INERT_POST_IEND_TRAILING_MARKER');
const pngPostIend = Core.concat([pngOrig, pngTrailingMarker]);
const prPostIend = await Core.inspect(pngPostIend);
check('post-IEND trailing bytes PNG inspect reports trailing finding',
  prPostIend.findings.some((f) => f.code === 'trailing' && f.detail === 'Trailing data after IEND (' + pngTrailingMarker.length + ' bytes)'),
  JSON.stringify(prPostIend.findings));
const pcPostIend = Core.clean(pngPostIend);
check('post-IEND trailing bytes PNG clean drops trailing bytes and restores original bytes exactly',
  pcPostIend.bytes !== null && eq(pcPostIend.bytes, pngOrig),
  (pcPostIend.bytes ? pcPostIend.bytes.length : 'null') + ' vs ' + pngOrig.length);
check('post-IEND trailing bytes PNG clean logs trailing removal entry',
  pcPostIend.removed.length === 1 &&
  pcPostIend.removed[0] === 'Trailing data after IEND (' + pngTrailingMarker.length + ' bytes)',
  JSON.stringify(pcPostIend.removed));
check('post-IEND trailing bytes PNG clean leaves no marker bytes and zero re-inspect findings',
  pcPostIend.bytes !== null &&
  !Buffer.from(pcPostIend.bytes).toString('latin1').includes('INERT_POST_IEND_TRAILING_MARKER') &&
  (await Core.inspect(pcPostIend.bytes)).findings.length === 0);

// Truncated PNG without IEND must not falsely report trailing data
const pngTruncatedNoIend = pngOrig.subarray(0, pngOrig.length - 12);
const prTruncatedNoIend = await Core.inspect(pngTruncatedNoIend);
check('truncated PNG without IEND does not falsely emit trailing finding',
  !codes(prTruncatedNoIend).includes('trailing'),
  JSON.stringify(prTruncatedNoIend.findings));

// Cyclic & DAG 0x8769 Exif IFD pointer DoS regression tests
const cyclicTiff = (() => {
  const n = 90;
  const buf = new Uint8Array(8 + 2 + n * 12 + 4);
  const dv = new DataView(buf.buffer);
  buf[0] = 0x49; buf[1] = 0x49; dv.setUint16(2, 42, true); dv.setUint32(4, 8, true);
  dv.setUint16(8, n, true);
  for (let i = 0; i < n; i++) {
    const o = 10 + i * 12;
    dv.setUint16(o, 0x8769, true); dv.setUint16(o + 2, 4, true);
    dv.setUint32(o + 4, 1, true); dv.setUint32(o + 8, 8, true);
  }
  return buf;
})();
const pngCyclicExif = Core.concat([
  pngOrig.subarray(0, ihdrEnd),
  pngChunk('eXIf', cyclicTiff),
  pngOrig.subarray(ihdrEnd),
]);
const tCyclic0 = performance.now();
const prCyclic = await Core.inspect(pngCyclicExif);
const dtCyclic = performance.now() - tCyclic0;
check('cyclic 90x 0x8769 EXIF PNG finishes in < 50 ms (' + dtCyclic.toFixed(2) + ' ms)',
  dtCyclic < 50, dtCyclic.toFixed(2) + ' ms');
check('cyclic 90x 0x8769 EXIF PNG reports exif finding',
  codes(prCyclic).includes('exif'), JSON.stringify(prCyclic.findings));

// DAG fan-out: IFD0 has 50x 0x8769 pointers to sub-IFD1, which has 50x 0x8769 pointers to sub-IFD2 with DateTimeOriginal
const dagTiff = (() => {
  const fanout = 50;
  const ifd0Off = 8;
  const ifd0Len = 2 + fanout * 12 + 4;
  const ifd1Off = ifd0Off + ifd0Len;
  const ifd1Len = 2 + fanout * 12 + 4;
  const ifd2Off = ifd1Off + ifd1Len;
  const ifd2Len = 2 + 1 * 12 + 4;
  const dtStr = '2026:01:02 03:04:05\0';
  const strOff = ifd2Off + ifd2Len;
  const buf = new Uint8Array(strOff + dtStr.length);
  const dv = new DataView(buf.buffer);
  buf[0] = 0x49; buf[1] = 0x49; dv.setUint16(2, 42, true); dv.setUint32(4, ifd0Off, true);
  dv.setUint16(ifd0Off, fanout, true);
  for (let i = 0; i < fanout; i++) {
    const o = ifd0Off + 2 + i * 12;
    dv.setUint16(o, 0x8769, true); dv.setUint16(o + 2, 4, true);
    dv.setUint32(o + 4, 1, true); dv.setUint32(o + 8, ifd1Off, true);
  }
  dv.setUint16(ifd1Off, fanout, true);
  for (let i = 0; i < fanout; i++) {
    const o = ifd1Off + 2 + i * 12;
    dv.setUint16(o, 0x8769, true); dv.setUint16(o + 2, 4, true);
    dv.setUint32(o + 4, 1, true); dv.setUint32(o + 8, ifd2Off, true);
  }
  dv.setUint16(ifd2Off, 1, true);
  dv.setUint16(ifd2Off + 2, 0x9003, true); // DateTimeOriginal
  dv.setUint16(ifd2Off + 4, 2, true);      // ASCII
  dv.setUint32(ifd2Off + 6, dtStr.length, true);
  dv.setUint32(ifd2Off + 10, strOff, true);
  buf.set(ascii(dtStr), strOff);
  return buf;
})();
const jpegDagExif = Core.concat([
  jpegOrig.subarray(0, 2),
  jpegSegment(0xe1, Core.concat([ascii('Exif\0\0'), dagTiff])),
  jpegOrig.subarray(2),
]);
const tDag0 = performance.now();
const jrDag = await Core.inspect(jpegDagExif);
const dtDag = performance.now() - tDag0;
check('DAG fan-out 0x8769 EXIF JPEG finishes in < 50 ms (' + dtDag.toFixed(2) + ' ms)',
  dtDag < 50, dtDag.toFixed(2) + ' ms');
check('DAG fan-out 0x8769 EXIF JPEG extracts sub-IFD DateTimeOriginal once',
  jrDag.findings.some((f) => f.code === 'exif' && f.detail.includes('2026:01:02 03:04:05')),
  JSON.stringify(jrDag.findings));

// Out-of-bounds IFD offset and oversized entry count exit cleanly without throwing
const oobTiff = new Uint8Array([0x49, 0x49, 42, 0, 0xff, 0xff, 0xff, 0x7f]);
const oobParsed = Core._internals.parseTiff(oobTiff);
check('out-of-bounds TIFF IFD offset exits cleanly without throwing',
  oobParsed.hasGps === false && oobParsed.gpsEntries === 0);

const hugeCountTiff = (() => {
  const n = 2000;
  const buf = new Uint8Array(8 + 2 + n * 12 + 4);
  const dv = new DataView(buf.buffer);
  buf[0] = 0x49; buf[1] = 0x49; dv.setUint16(2, 42, true); dv.setUint32(4, 8, true);
  dv.setUint16(8, n, true);
  // Put a GPS pointer after the 1024-entry cap to verify traversal stops at the cap
  const late = 10 + 1500 * 12;
  dv.setUint16(late, 0x8825, true); dv.setUint16(late + 2, 4, true);
  dv.setUint32(late + 4, 1, true); dv.setUint32(late + 8, 8, true);
  return buf;
})();
const hugeParsed = Core._internals.parseTiff(hugeCountTiff);
check('parseTiff stops once total entry cap (1024) is reached',
  hugeParsed.hasGps === false, JSON.stringify(hugeParsed));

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
const wr = await Core.inspect(webpDirty);
for (const code of ['exif', 'gps', 'xmp', 'c2pa', 'software']) {
  check('inspect finds ' + code, codes(wr).includes(code), codes(wr).join(','));
}
const wc = Core.clean(webpDirty);
const wchunks = Core._internals.webpChunks(wc.bytes);
check('EXIF/XMP chunks removed', !wchunks.some((c) => c.type === 'EXIF' || c.type === 'XMP '));
check('VP8X EXIF/XMP flags cleared', (wc.bytes[wchunks[0].dataStart] & 0x0c) === 0);
check('RIFF size field correct', new DataView(wc.bytes.buffer, wc.bytes.byteOffset).getUint32(4, true) === wc.bytes.length - 8);
check('re-inspect after clean: zero findings', (await Core.inspect(wc.bytes)).findings.length === 0);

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
const wr2 = await Core.inspect(webpPrefixedDirty);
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
check('re-inspect prefixed/C2PA WebP after clean: zero findings', (await Core.inspect(wc2.bytes)).findings.length === 0);

// WebP with multiple odd-length C2PA/JUMB chunks placed before trailing VP8L image chunk
const webpMultiExpected = buildWebp([
  webpChunk('VP8X', vp8xCleanExpected),
  iccpChunk,
  vp8lChunk,
]);
const webpMultiC2paDirty = buildWebp([
  webpChunk('VP8X', vp8xCleanExpected),
  webpChunk('C2PA', ascii('jumbc2pa-manifest-marker')), // 24 bytes (even)
  iccpChunk,
  webpChunk('JUMB', ascii('jumb-odd-marker-1')),        // 17 bytes (odd)
  webpChunk('C2PA', ascii('c2pa-odd-marker-2')),        // 17 bytes (odd)
  vp8lChunk,
  webpChunk('JUMB', ascii('jumb-tail-marker!')),        // 17 bytes (odd)
]);
const wr3 = await Core.inspect(webpMultiC2paDirty);
check('multi C2PA/JUMB WebP inspect reports all 4 c2pa findings',
  wr3.findings.filter((f) => f.code === 'c2pa').length === 4,
  JSON.stringify(wr3.findings));
const wc3 = Core.clean(webpMultiC2paDirty);
const wchunks3 = Core._internals.webpChunks(wc3.bytes);
const wc3Ascii = Buffer.from(wc3.bytes).toString('latin1');
check('multi C2PA/JUMB WebP clean drops all C2PA/JUMB chunks',
  !wchunks3.some((c) => c.type === 'C2PA' || c.type === 'JUMB') && wc3.removed.length === 4,
  wc3.removed.join(','));
check('multi C2PA/JUMB WebP clean strips all payload markers',
  !wc3Ascii.includes('jumbc2pa-manifest-marker') &&
  !wc3Ascii.includes('jumb-odd-marker-1') &&
  !wc3Ascii.includes('c2pa-odd-marker-2') &&
  !wc3Ascii.includes('jumb-tail-marker!'));
check('multi C2PA/JUMB WebP clean preserves RIFF size and trailing VP8L losslessly',
  new DataView(wc3.bytes.buffer, wc3.bytes.byteOffset).getUint32(4, true) === wc3.bytes.length - 8 &&
  eq(wc3.bytes, webpMultiExpected),
  wc3.bytes.length + ' vs ' + webpMultiExpected.length);
check('multi C2PA/JUMB WebP re-inspect after clean: zero findings',
  (await Core.inspect(wc3.bytes)).findings.length === 0);

// XMP dc:creator linear-time parsing & ReDoS regression tests
const buildWebpWithXmp = (xmpStr) => {
  const flags = new Uint8Array(10);
  flags[0] = 0x04; // XMP flag
  return buildWebp([
    webpChunk('VP8X', flags),
    webpChunk('XMP ', ascii(xmpStr)),
    vp8lChunk,
  ]);
};
const redosPayload = '<dc:creator><rdf:li><'.repeat(16000);
const webpRedos = buildWebpWithXmp(redosPayload);
const t0 = performance.now();
const wrRedos = await Core.inspect(webpRedos);
const dtRedos = performance.now() - t0;
check('crafted WebP XMP ReDoS payload finishes in < 100 ms (' + dtRedos.toFixed(2) + ' ms)',
  dtRedos < 100, dtRedos.toFixed(2) + ' ms');
check('crafted WebP XMP ReDoS payload reports full XMP byte length in xmp finding',
  wrRedos.findings.some((f) => f.code === 'xmp' && f.detail.includes(redosPayload.length + ' bytes')),
  JSON.stringify(wrRedos.findings));
check('crafted WebP XMP ReDoS payload still cleans full XMP chunk losslessly',
  (await Core.inspect(Core.clean(webpRedos).bytes)).findings.length === 0);

const webpRedosClosed = buildWebpWithXmp(redosPayload + '</dc:creator>');
const t1 = performance.now();
await Core.inspect(webpRedosClosed);
const dtRedosClosed = performance.now() - t1;
check('crafted WebP XMP ReDoS payload with closing tag finishes in < 100 ms (' + dtRedosClosed.toFixed(2) + ' ms)',
  dtRedosClosed < 100, dtRedosClosed.toFixed(2) + ' ms');

const wrAuthorValid = await Core.inspect(buildWebpWithXmp(
  '<x:xmpmeta><rdf:RDF><rdf:Description><dc:creator><rdf:Seq><rdf:li>Alice</rdf:li></rdf:Seq></dc:creator></rdf:Description></rdf:RDF></x:xmpmeta>'
));
check('valid XMP dc:creator reports author Alice',
  wrAuthorValid.findings.some((f) => f.code === 'author' && f.detail === 'Alice'),
  JSON.stringify(wrAuthorValid.findings));

const wrAuthorAttr = await Core.inspect(buildWebpWithXmp(
  '<dc:creator\n xml:lang="x-default"><rdf:Seq><rdf:li></rdf:li><rdf:li/><rdf:li>  </rdf:li><rdf:li xml:lang="x-default">  Bob Smith  </rdf:li></rdf:Seq></dc:creator>'
));
check('XMP dc:creator with attributes, whitespace, and empty rdf:li skips to populated author',
  wrAuthorAttr.findings.some((f) => f.code === 'author' && f.detail === 'Bob Smith'),
  JSON.stringify(wrAuthorAttr.findings));

const wrAuthorUnclosed = await Core.inspect(buildWebpWithXmp(
  '<dc:creator><rdf:Seq><rdf:li>Dana</rdf:li>'
));
check('XMP dc:creator with missing closing tag still extracts author Dana',
  wrAuthorUnclosed.findings.some((f) => f.code === 'author' && f.detail === 'Dana'),
  JSON.stringify(wrAuthorUnclosed.findings));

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

const gr = await Core.inspect(gifAnimDirty);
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
check('GIF re-inspect after clean: zero findings', (await Core.inspect(gcAnim.bytes)).findings.length === 0);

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
const grMagic = await Core.inspect(gifMagicXmpDirty);
check('GIF Adobe magic-trailer XMP inspect finds xmp, c2pa, software',
  ['xmp', 'c2pa', 'software'].every((c) => codes(grMagic).includes(c)),
  codes(grMagic).join(','));
const gcMagic = Core.clean(gifMagicXmpDirty);
check('GIF Adobe magic-trailer XMP cleans losslessly',
  gcMagic.bytes !== null && eq(gcMagic.bytes, gifMagicExpected) && (await Core.inspect(gcMagic.bytes)).findings.length === 0);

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
const gr87 = await Core.inspect(gif87Dirty);
check('GIF87a inspect finds comment', gr87.supported && codes(gr87).includes('comment'));
const gc87 = Core.clean(gif87Dirty);
check('GIF87a clean restores original bytes exactly',
  gc87.bytes !== null && eq(gc87.bytes, gif87Orig) && (await Core.inspect(gc87.bytes)).findings.length === 0);

// Already-clean GIF identity
check('already-clean GIF: zero findings, bytes identical',
  (await Core.inspect(gifAnimOrig)).findings.length === 0 &&
  Core.clean(gifAnimOrig).removed.length === 0 &&
  eq(Core.clean(gifAnimOrig).bytes, gifAnimOrig));

// Post-trailer (0x3B) trailing data in GIF
const gifTrailingMarker = ascii('INERT_POST_TRAILER_GIF_MARKER');
const gifPostTrailer = Core.concat([gifAnimOrig, gifTrailingMarker]);
const grPostTrailer = await Core.inspect(gifPostTrailer);
check('post-trailer trailing bytes GIF inspect reports trailing finding',
  grPostTrailer.findings.some((f) => f.code === 'trailing' && f.detail === 'Trailing data after trailer (' + gifTrailingMarker.length + ' bytes)'),
  JSON.stringify(grPostTrailer.findings));
const gcPostTrailer = Core.clean(gifPostTrailer);
check('post-trailer trailing bytes GIF clean drops trailing bytes and restores original bytes exactly',
  gcPostTrailer.bytes !== null && eq(gcPostTrailer.bytes, gifAnimOrig),
  (gcPostTrailer.bytes ? gcPostTrailer.bytes.length : 'null') + ' vs ' + gifAnimOrig.length);
check('post-trailer trailing bytes GIF clean logs trailing removal entry',
  gcPostTrailer.removed.length === 1 &&
  gcPostTrailer.removed[0] === 'Trailing data after trailer (' + gifTrailingMarker.length + ' bytes)',
  JSON.stringify(gcPostTrailer.removed));
check('post-trailer trailing bytes GIF clean leaves no marker bytes and zero re-inspect findings',
  gcPostTrailer.bytes !== null &&
  !Buffer.from(gcPostTrailer.bytes).toString('latin1').includes('INERT_POST_TRAILER_GIF_MARKER') &&
  (await Core.inspect(gcPostTrailer.bytes)).findings.length === 0);

// Malformed / truncated GIFs degrade explicitly without throwing
const gifMissingTrailer = gifAnimOrig.subarray(0, gifAnimOrig.length - 1);
check('truncated GIF without 0x3B trailer does not falsely emit trailing finding',
  !codes(await Core.inspect(gifMissingTrailer)).includes('trailing'));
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

/* ---------- degradation & read-only format coverage ---------- */
console.log('Degradation & Read-only formats');
const gif = ascii('GIF89a' + '\x01\0\x01\0\x80\0\0\0\0\0\xff\xff\xff!\xf9\x04\0\0\0\0\0,\0\0\0\0\x01\0\x01\0\0\x02\x02D\x01\0;');
check('clean 1x1 GIF detected, supported, and unchanged on clean',
  (await Core.inspect(gif)).format === 'gif' && (await Core.inspect(gif)).supported && eq(Core.clean(gif).bytes, gif));
const gifTruncated = gif.subarray(0, gif.length - 1);
const gcTrunc = Core.clean(gifTruncated);
check('truncated GIF clean degrades explicitly (no re-encode)', gcTrunc.bytes === null && gcTrunc.degraded === 'gif');
const heic = Core.concat([new Uint8Array([0, 0, 0, 24]), ascii('ftypheic'), new Uint8Array(16)]);
check('HEIC detected + degraded', Core.clean(heic).degraded === 'heic');
check('unknown bytes degraded', Core.clean(ascii('not an image at all')).bytes === null);
check('already-clean PNG: no findings, bytes unchanged',
  (await Core.inspect(pngOrig)).findings.length === 0 && eq(Core.clean(pngOrig).bytes, pngOrig));

// Format detection for TIFF (II/MM), BMP, ftypheif, and mif1+avif/avis
function isoBox(type, payload) {
  const out = new Uint8Array(8 + payload.length);
  new DataView(out.buffer).setUint32(0, out.length, false);
  out.set(ascii(type), 4);
  out.set(payload, 8);
  return out;
}
function isoFtyp(major, compat = []) {
  return isoBox('ftyp', Core.concat([ascii(major), new Uint8Array(4), ...compat.map(ascii)]));
}
const tiffBE = new Uint8Array([0x4d, 0x4d, 0x00, 0x2a, 0x00, 0x00, 0x00, 0x08, 0x00, 0x00]);
const bmpV5Embedded = (() => {
  const b = new Uint8Array(138 + 32);
  const dv = new DataView(b.buffer);
  b.set(ascii('BM'), 0);
  dv.setUint32(2, b.length, true);
  dv.setUint32(10, 138, true);
  dv.setUint32(14, 124, true); // BITMAPV5HEADER
  dv.setUint32(70, 0x4d424544, true); // PROFILE_EMBEDDED ('MBED')
  dv.setUint32(126, 124, true); // profileData offset from DIB start (14)
  dv.setUint32(130, 32, true);  // profileSize
  return b;
})();
const bmpV5Linked = (() => {
  const pathBytes = ascii('C:\\Users\\alice\\sRGB.icc\0');
  const b = new Uint8Array(138 + pathBytes.length);
  const dv = new DataView(b.buffer);
  b.set(ascii('BM'), 0);
  dv.setUint32(2, b.length, true);
  dv.setUint32(10, 138, true);
  dv.setUint32(14, 124, true); // BITMAPV5HEADER
  dv.setUint32(70, 0x4c494e4b, true); // PROFILE_LINKED ('LINK')
  dv.setUint32(126, 124, true);
  dv.setUint32(130, pathBytes.length, true);
  b.set(pathBytes, 138);
  return b;
})();
const ftypHeif = isoFtyp('heif', ['mif1', 'heic']);
const ftypMif1Avif = isoFtyp('mif1', ['miaf', 'avif']);
const ftypMif1Avis = isoFtyp('mif1', ['miaf', 'avis']);
const ftypMif1Heic = isoFtyp('mif1', ['miaf', 'heic']);

check('detectFormat returns tiff for II TIFF', Core.detectFormat(tiff) === 'tiff');
check('detectFormat returns tiff for MM TIFF', Core.detectFormat(tiffBE) === 'tiff');
check('detectFormat returns bmp for BM header', Core.detectFormat(bmpV5Embedded) === 'bmp');
check('detectFormat returns heic for ftypheif', Core.detectFormat(ftypHeif) === 'heic');
check('detectFormat returns avif for mif1 with compatible brand avif', Core.detectFormat(ftypMif1Avif) === 'avif');
check('detectFormat returns avif for mif1 with compatible brand avis', Core.detectFormat(ftypMif1Avis) === 'avif');
check('detectFormat returns heic for mif1 with compatible brand heic', Core.detectFormat(ftypMif1Heic) === 'heic');

// Read-only TIFF inspection & explicit refusal on clean
const tr = await Core.inspect(tiff);
check('TIFF inspect is read-only (supported: false) and reports exif, gps, software, author',
  tr.format === 'tiff' && tr.supported === false &&
  ['exif', 'gps', 'software', 'author'].every((c) => codes(tr).includes(c)),
  JSON.stringify(tr));
const tc = Core.clean(tiff);
check('TIFF clean refuses explicitly (bytes: null, degraded: tiff)', tc.bytes === null && tc.degraded === 'tiff');

// TIFF 0x02bc XMP deduplication & scan cap regression tests
const tiffXmpDos = (() => {
  const entryCount = 5000;
  const payloadOff = 8 + 2 + entryCount * 12 + 4; // 60014
  const payloadLen = 256 * 1024;                  // 262144
  const buf = new Uint8Array(payloadOff + payloadLen); // 322158 bytes
  const dv = new DataView(buf.buffer);
  buf[0] = 0x49; buf[1] = 0x49; dv.setUint16(2, 42, true); dv.setUint32(4, 8, true);
  dv.setUint16(8, entryCount, true);
  for (let i = 0; i < entryCount; i++) {
    const e = 10 + i * 12;
    dv.setUint16(e, 0x02bc, true); dv.setUint16(e + 2, 1, true);
    dv.setUint32(e + 4, payloadLen, true); dv.setUint32(e + 8, payloadOff, true);
  }
  buf.fill(0x20, payloadOff);
  buf.set(ascii(pngXmpStr), payloadOff);
  return buf;
})();
const tTiffXmp0 = performance.now();
const trXmpDos = await Core.inspect(tiffXmpDos);
const dtTiffXmp = performance.now() - tTiffXmp0;
const xmpDosCount = trXmpDos.findings.filter((f) => f.code === 'xmp').length;
check('TIFF with 5000 repeated 0x02bc XMP tags finishes in < 50 ms (' + dtTiffXmp.toFixed(2) + ' ms)',
  dtTiffXmp < 50, dtTiffXmp.toFixed(2) + ' ms');
check('TIFF with 5000 repeated 0x02bc XMP tags deduplicates to 1 xmp finding and <= 10 total findings',
  xmpDosCount === 1 && trXmpDos.findings.length <= 10 &&
  ['exif', 'xmp', 'software', 'author', 'c2pa'].every((c) => codes(trXmpDos).includes(c)),
  JSON.stringify({ xmpDosCount, total: trXmpDos.findings.length, codes: codes(trXmpDos) }));

// Overlapping non-identical 0x02bc ranges are bounded by the per-TIFF XMP byte budget
const tiffXmpOverlap = (() => {
  const entryCount = 500;
  const payloadOff = 8 + 2 + entryCount * 12 + 4;
  const payloadLen = 256 * 1024;
  const buf = new Uint8Array(payloadOff + payloadLen);
  const dv = new DataView(buf.buffer);
  buf[0] = 0x49; buf[1] = 0x49; dv.setUint16(2, 42, true); dv.setUint32(4, 8, true);
  dv.setUint16(8, entryCount, true);
  for (let i = 0; i < entryCount; i++) {
    const e = 10 + i * 12;
    dv.setUint16(e, 0x02bc, true); dv.setUint16(e + 2, 1, true);
    dv.setUint32(e + 4, payloadLen - i, true); dv.setUint32(e + 8, payloadOff + i, true);
  }
  buf.fill(0x20, payloadOff);
  buf.set(ascii(pngXmpStr), payloadOff);
  return buf;
})();
const tTiffOverlap0 = performance.now();
const trXmpOverlap = await Core.inspect(tiffXmpOverlap);
const dtTiffOverlap = performance.now() - tTiffOverlap0;
const xmpOverlapCount = trXmpOverlap.findings.filter((f) => f.code === 'xmp').length;
check('TIFF with 500 overlapping distinct 0x02bc XMP ranges finishes in < 50 ms (' + dtTiffOverlap.toFixed(2) + ' ms)',
  dtTiffOverlap < 50, dtTiffOverlap.toFixed(2) + ' ms');
check('TIFF with 500 overlapping distinct 0x02bc XMP ranges is capped by byte budget (<= 2 packets)',
  xmpOverlapCount >= 1 && xmpOverlapCount <= 2 && trXmpOverlap.findings.length <= 10,
  JSON.stringify({ xmpOverlapCount, total: trXmpOverlap.findings.length }));

// Many distinct small 0x02bc packets are capped by packet count, and zero-length/OOB entries are skipped safely
const tiffXmpEdge = (() => {
  const validXmp = ascii(pngXmpStr);
  const tinyXmp = ascii('<x:xmpmeta/>');
  // 2 invalid (zero-length, OOB) + 1 valid + 10 distinct tiny XMP packets
  const totalEntries = 13;
  const dataStart = 8 + 2 + totalEntries * 12 + 4;
  const buf = new Uint8Array(dataStart + validXmp.length + 10 * tinyXmp.length);
  const dv = new DataView(buf.buffer);
  buf[0] = 0x49; buf[1] = 0x49; dv.setUint16(2, 42, true); dv.setUint32(4, 8, true);
  dv.setUint16(8, totalEntries, true);
  const setEntry = (idx, len, off) => {
    const e = 10 + idx * 12;
    dv.setUint16(e, 0x02bc, true); dv.setUint16(e + 2, 1, true);
    dv.setUint32(e + 4, len, true); dv.setUint32(e + 8, off, true);
  };
  setEntry(0, 0, dataStart);                   // zero-length -> skipped
  setEntry(1, 100, buf.length + 50);           // out-of-bounds -> skipped
  buf.set(validXmp, dataStart);
  setEntry(2, validXmp.length, dataStart);     // valid packet #1
  let off = dataStart + validXmp.length;
  for (let i = 0; i < 10; i++) {
    buf.set(tinyXmp, off);
    setEntry(3 + i, tinyXmp.length, off);
    off += tinyXmp.length;
  }
  return buf;
})();
const trXmpEdge = await Core.inspect(tiffXmpEdge);
const xmpEdgeCount = trXmpEdge.findings.filter((f) => f.code === 'xmp').length;
check('TIFF skips zero-length/OOB 0x02bc entries and caps distinct XMP packets at 4',
  xmpEdgeCount === 4 &&
  trXmpEdge.findings.some((f) => f.code === 'software' && f.detail.includes('Photoshop 25.0')) &&
  trXmpEdge.findings.some((f) => f.code === 'author' && f.detail.includes('Alice Smith')) &&
  codes(trXmpEdge).includes('c2pa'),
  JSON.stringify({ xmpEdgeCount, findings: trXmpEdge.findings }));

// Read-only BMP inspection & explicit refusal on clean
const brEmb = await Core.inspect(bmpV5Embedded);
check('BMP V5 embedded ICC inspect is read-only and reports icc profile',
  brEmb.format === 'bmp' && brEmb.supported === false &&
  brEmb.findings.some((f) => f.code === 'icc' && f.detail.includes('32 bytes')),
  JSON.stringify(brEmb));
const brLink = await Core.inspect(bmpV5Linked);
check('BMP V5 linked ICC inspect reports linked profile path',
  brLink.format === 'bmp' && brLink.supported === false &&
  brLink.findings.some((f) => f.code === 'icc' && f.detail.includes('sRGB.icc')),
  JSON.stringify(brLink));
const bc = Core.clean(bmpV5Embedded);
check('BMP clean refuses explicitly (bytes: null, degraded: bmp)', bc.bytes === null && bc.degraded === 'bmp');

// Synthetic ISOBMFF builder with meta (iinf/infe + iloc + idat) and uuid (XMP + C2PA)
function buildIsoSample(ftypBox, exifTiff, xmpXmlStr) {
  // Exif item payload: 4-byte offset=6 + "Exif\0\0" + tiff
  const exifPayload = Core.concat([new Uint8Array([0, 0, 0, 6]), ascii('Exif\0\0'), exifTiff]);
  const xmpPayload = ascii(xmpXmlStr);
  // infe v2 for Exif (id=2) and mime XMP (id=3)
  const infeExif = isoBox('infe', Core.concat([new Uint8Array([2, 0, 0, 0, 0, 2, 0, 0]), ascii('Exif'), ascii('Exif\0')]));
  const infeXmp = isoBox('infe', Core.concat([new Uint8Array([2, 0, 0, 0, 0, 3, 0, 0]), ascii('mime'), ascii('XMP\0application/rdf+xml\0')]));
  const iinf = isoBox('iinf', Core.concat([new Uint8Array([0, 0, 0, 0, 0, 2]), infeExif, infeXmp]));
  // iloc v1 with construction_method=1 (idat offset), offset_size=4, length_size=4, base_offset_size=0, index_size=0
  const ilocBuf = new Uint8Array(4 + 2 + 2 + 2 * (2 + 2 + 2 + 2 + 8));
  const idv = new DataView(ilocBuf.buffer);
  ilocBuf[0] = 1; // version 1
  ilocBuf[4] = 0x44; // offset_size=4, length_size=4
  ilocBuf[5] = 0x00; // base_offset_size=0, index_size=0
  idv.setUint16(6, 2, false); // item_count = 2
  // item 2 (Exif): offset=0, len=exifPayload.length
  let p = 8;
  idv.setUint16(p, 2, false); p += 2;
  idv.setUint16(p, 1, false); p += 2; // method=1 (idat)
  idv.setUint16(p, 0, false); p += 2; // data_ref
  idv.setUint16(p, 1, false); p += 2; // extent_count=1
  idv.setUint32(p, 0, false); p += 4;
  idv.setUint32(p, exifPayload.length, false); p += 4;
  // item 3 (XMP): offset=exifPayload.length, len=xmpPayload.length
  idv.setUint16(p, 3, false); p += 2;
  idv.setUint16(p, 1, false); p += 2;
  idv.setUint16(p, 0, false); p += 2;
  idv.setUint16(p, 1, false); p += 2;
  idv.setUint32(p, exifPayload.length, false); p += 4;
  idv.setUint32(p, xmpPayload.length, false);
  const iloc = isoBox('iloc', ilocBuf);
  const idat = isoBox('idat', Core.concat([exifPayload, xmpPayload]));
  const meta = isoBox('meta', Core.concat([new Uint8Array(4), iinf, iloc, idat]));
  // C2PA/JUMBF uuid box
  const c2paUuid = new Uint8Array([0xd8, 0xfe, 0xc3, 0xd6, 0x1b, 0x0e, 0x48, 0x3c, 0x92, 0x97, 0x58, 0x28, 0x87, 0x7e, 0xc4, 0x81]);
  const uuidC2pa = isoBox('uuid', Core.concat([c2paUuid, ascii('jumbc2pa-manifest')]));
  return Core.concat([ftypBox, meta, uuidC2pa]);
}

const heicDirty = buildIsoSample(ftypHeif, tiff, pngXmpStr);
const hr = await Core.inspect(heicDirty);
check('HEIC (ftypheif) inspect is read-only and reports exif, gps, xmp, software, author, c2pa',
  hr.format === 'heic' && hr.supported === false &&
  ['exif', 'gps', 'xmp', 'software', 'author', 'c2pa'].every((c) => codes(hr).includes(c)),
  JSON.stringify(hr));
const hc = Core.clean(heicDirty);
check('HEIC clean refuses explicitly (bytes: null, degraded: heic)', hc.bytes === null && hc.degraded === 'heic');

const avifDirty = buildIsoSample(ftypMif1Avif, tiff, pngXmpStr);
const ar = await Core.inspect(avifDirty);
check('AVIF (mif1+avif) inspect is read-only and reports exif, gps, xmp, software, author, c2pa',
  ar.format === 'avif' && ar.supported === false &&
  ['exif', 'gps', 'xmp', 'software', 'author', 'c2pa'].every((c) => codes(ar).includes(c)),
  JSON.stringify(ar));
const ac = Core.clean(avifDirty);
check('AVIF clean refuses explicitly (bytes: null, degraded: avif)', ac.bytes === null && ac.degraded === 'avif');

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
check('all 12 I18N locales define f_icc, f_trailing, f_app, and statusReadOnly without English fallback',
  expectedLocales.every((loc) => {
    const entry = I18N[loc];
    if (!entry || !entry.f_icc || !entry.f_trailing || !entry.f_app || !entry.statusReadOnly || !entry.statusReadOnly.includes('{n}')) return false;
    if (loc !== 'en' && (entry.f_icc === I18N.en.f_icc || entry.f_trailing === I18N.en.f_trailing || entry.f_app === I18N.en.f_app || entry.statusReadOnly === I18N.en.statusReadOnly)) return false;
    return true;
  }),
  expectedLocales.filter((loc) => !I18N[loc] || !I18N[loc].f_icc || !I18N[loc].f_trailing || !I18N[loc].f_app || !I18N[loc].statusReadOnly).join(','));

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
  createPreviewUrl(svgBytes, await Core.inspect(svgBytes)) === null && createdBlobs.length === 0);
check('createPreviewUrl returns null for HTML without calling createObjectURL',
  createPreviewUrl(htmlBytes, await Core.inspect(htmlBytes)) === null && createdBlobs.length === 0);
check('createPreviewUrl returns null for HEIC without calling createObjectURL',
  createPreviewUrl(heic, await Core.inspect(heic)) === null && createdBlobs.length === 0);
check('createPreviewUrl returns null for AVIF without calling createObjectURL',
  createPreviewUrl(avifBytes, await Core.inspect(avifBytes)) === null && createdBlobs.length === 0);

const jpegUrl = createPreviewUrl(jpegOrig, await Core.inspect(jpegOrig));
const pngUrl = createPreviewUrl(pngOrig, await Core.inspect(pngOrig));
const webpUrl = createPreviewUrl(webpExpectedClean, await Core.inspect(webpExpectedClean));
const gifUrl = createPreviewUrl(gif, await Core.inspect(gif));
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
const unsupportedCard = cardHtml({ id: 1, name: 'inert.svg', url: null, report: await Core.inspect(svgBytes), cleaned: null });
check('cardHtml renders static placeholder and no blob URL when item.url is null',
  unsupportedCard.includes('<div class="thumb" aria-hidden="true"></div>') &&
  !unsupportedCard.includes('<img class="thumb"') &&
  !unsupportedCard.includes('blob:'),
  unsupportedCard);
const supportedCard = cardHtml({ id: 2, name: 'photo.png', url: pngUrl, report: await Core.inspect(pngOrig), cleaned: null });
check('cardHtml renders img.thumb when item.url is present',
  supportedCard.includes('<img class="thumb" alt="" src="' + pngUrl + '">'),
  supportedCard);
const cleanedIccpCard = cardHtml({
  id: 3,
  name: 'icc.png',
  url: pngUrl,
  report: prAdv,
  cleaned: { bytes: pcAdv.bytes, removed: pcAdv.removed, recheck: prAdvAfter },
});
check('cleaned PNG with kept iCCP renders statusCleaned (not statusRecheckFail) and after count 0',
  cleanedIccpCard.includes('statusCleaned') &&
  !cleanedIccpCard.includes('statusRecheckFail') &&
  cleanedIccpCard.includes('after: 0'),
  cleanedIccpCard);
const readOnlyHeicCard = cardHtml({ id: 4, name: 'phone.heic', url: null, report: hr, cleaned: null });
check('read-only HEIC card renders findings above refusal notice',
  readOnlyHeicCard.includes('statusReadOnly') &&
  readOnlyHeicCard.includes('statusUnsupported') &&
  readOnlyHeicCard.indexOf('<ul class="findings">') < readOnlyHeicCard.indexOf('statusUnsupported'),
  readOnlyHeicCard);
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
