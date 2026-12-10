// Run with: node --test tests/event-share-images.test.mjs
// Event share images (30 Nov 2026): an event page's og:image is its cover cut to a 1200x630 JPEG under
// 300 KB, made by scripts/og-cards/event-covers.mjs, not the full-size cover (originals of up to 8 MB).
// Chat apps fetch the link image to draw the preview. A cover with an AI provenance marker gets no copy,
// since re-encoding would strip the marker. Reads files only: no build, no network, no npm dependencies.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { deflateSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import { provenanceMarkers } from "../scripts/og-cards/provenance.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const RUN = "run node scripts/og-cards/event-covers.mjs";
const MAX_BYTES = 300 * 1024;
const OUT_DIR = path.join(root, "public/images/og/events");

// Every distinct cover file in public/ named in an event's front matter (read plainly, so no gray-matter).
// A cover given as a full URL elsewhere isn't ours to copy, so its event keeps it.
const eventsDir = path.join(root, "content/events");
const covers = [...new Set(fs.readdirSync(eventsDir).filter((f) => f.endsWith(".md")).flatMap((f) => {
  const front = fs.readFileSync(path.join(eventsDir, f), "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
  const m = front.match(/^coverImage:\s*["']?([^"'\r\n]+?)["']?\s*$/m);
  return m && m[1].startsWith("/") ? [m[1]] : [];
}))];
const marked = new Set(covers.filter((c) => provenanceMarkers(fs.readFileSync(path.join(root, "public", c))).length > 0));
const list = JSON.parse(read("src/data/event-share-images.json"));
const outName = (cover) => `${path.basename(cover, path.extname(cover))}.jpg`;

// A JPEG's segments up to its first scan, as { marker, data }.
function jpegSegments(buf, name) {
  assert.ok(buf[0] === 0xff && buf[1] === 0xd8, `${name} is not a JPEG`);
  const segs = [];
  for (let i = 2; i + 4 <= buf.length; ) {
    assert.equal(buf[i], 0xff, `${name}: no marker at byte ${i}`);
    const marker = buf[i + 1];
    if (marker === 0xff) { i += 1; continue; }
    const len = buf.readUInt16BE(i + 2);
    segs.push({ marker, data: buf.subarray(i + 4, i + 2 + len) });
    if (marker === 0xda) break;
    i += 2 + len;
  }
  return segs;
}
const SOF = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);

test("events name covers to check", () => {
  assert.ok(covers.length >= 20, `only ${covers.length} covers`);
});

test("every cover without an AI provenance marker has a share image at /images/og/events/<name>.jpg", () => {
  for (const cover of covers) {
    if (marked.has(cover)) continue;
    const entry = list[cover];
    assert.ok(entry, `${cover} has no share image: ${RUN}`);
    assert.equal(entry.url, `/images/og/events/${outName(cover)}`, cover);
    assert.ok(fs.existsSync(path.join(root, "public", entry.url)), `${entry.url} is missing: ${RUN}`);
    assert.ok(entry.alt?.trim(), `${cover} has no alt`);
    assert.doesNotMatch(entry.alt, /[–—]/, `${cover}: dash in alt`);
  }
});

test("each share image is a 1200x630 JPEG (SOF header), under 300 KB, with no Exif (APP1) segment", () => {
  for (const { url } of Object.values(list)) {
    const buf = fs.readFileSync(path.join(root, "public", url));
    assert.ok(buf.length < MAX_BYTES, `${url} is ${buf.length} bytes`);
    const segs = jpegSegments(buf, url);
    const sof = segs.find((s) => SOF.has(s.marker));
    assert.ok(sof, `${url} has no SOF header`);
    assert.equal(sof.data.readUInt16BE(3), 1200, `${url} width`);
    assert.equal(sof.data.readUInt16BE(1), 630, `${url} height`);
    assert.equal(segs.filter((s) => s.marker === 0xe1).length, 0, `${url} carries an APP1 (Exif or XMP) segment`);
  }
});

test("a cover with an AI provenance marker never gets a share image", () => {
  for (const cover of marked) {
    assert.equal(list[cover], undefined, `${cover} has a marker, so its event keeps the cover`);
    assert.ok(!fs.existsSync(path.join(OUT_DIR, outName(cover))), `${cover} has a marker but a copy exists`);
  }
});

test("the list and the folder hold images only for covers that events use", () => {
  for (const cover of Object.keys(list)) assert.ok(covers.includes(cover), `${cover} is listed but no event uses it: ${RUN}`);
  const urls = new Set(Object.values(list).map((e) => e.url));
  for (const f of fs.readdirSync(OUT_DIR)) assert.ok(urls.has(`/images/og/events/${f}`), `${f} is not in the list: ${RUN}`);
});

test("event pages share the cover's share image, falling back to /api/og, and keep the cover photo on the page", () => {
  const og = read("src/lib/og.ts");
  assert.match(og, /from "@\/data\/event-share-images\.json"/);
  assert.match(og, /export function eventShareImage\(/);
  for (const page of ["src/app/events/[slug]/page.tsx", "src/app/how-i-build-with-ai/[slug]/page.tsx"]) {
    const src = read(page);
    assert.match(src, /withShareCard\(/, page);
    assert.match(src, /images:\s*\[\s*eventShareImage\(e\.coverImage, e\.coverImageAlt\) \?\? \{/, page);
    assert.match(src, /url: e\.coverImage \|\| `\/api\/og\?/, page);
    assert.match(src, /src=\{e\.coverImage\}/, `${page}: the page's own cover image`);
  }
});

// Fixtures: the smallest JPEG and PNG shapes that carry each kind of marker.
const seg = (marker, payload) => {
  const head = Buffer.from([0xff, marker, 0, 0]);
  head.writeUInt16BE(payload.length + 2, 2);
  return Buffer.concat([head, payload]);
};
const jpeg = (...parts) => Buffer.concat([Buffer.from([0xff, 0xd8]), ...parts, Buffer.from([0xff, 0xd9])]);
const scan = (data) => Buffer.concat([seg(0xda, Buffer.from([1, 1, 0, 0, 63, 0])), Buffer.from(data, "latin1")]);
const chunk = (type, data) => {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length, 0);
  head.write(type, 4, "latin1");
  return Buffer.concat([head, data, Buffer.alloc(4)]);
};
const png = (...chunks) => Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", Buffer.alloc(13)), ...chunks, chunk("IEND", Buffer.alloc(0))]);
const JUMBF = Buffer.from("JP\0\x01\0\0\0\x01\0\0\0\x20jumb\0\0\0\x18jumdc2pa", "latin1");
const XMP_AI = Buffer.from('<x:xmpmeta><rdf:Description Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"/></x:xmpmeta>', "latin1");

test("the marker check finds C2PA and IPTC markers, and ignores the same bytes inside picture data", () => {
  assert.deepEqual(provenanceMarkers(jpeg(seg(0xe0, Buffer.from("JFIF\0")), scan("plain"))), []);
  assert.deepEqual(provenanceMarkers(jpeg(seg(0xeb, JUMBF), scan("x"))).sort(), ["c2pa", "jumb", "jumd"]);
  const xmp = Buffer.concat([Buffer.from("http://ns.adobe.com/xap/1.0/\0"), XMP_AI]);
  assert.deepEqual(provenanceMarkers(jpeg(seg(0xe1, xmp), scan("x"))), ["trainedalgorithmicmedia"]);
  assert.deepEqual(provenanceMarkers(jpeg(scan("..jumb..C2PA..jumd.."))), []);
  assert.deepEqual(provenanceMarkers(png(chunk("caBX", JUMBF), chunk("IDAT", Buffer.from("x")))).sort(), ["c2pa", "jumb", "jumd"]);
  const itxt = Buffer.concat([Buffer.from("XML:com.adobe.xmp\0\x01\0\0\0", "latin1"), deflateSync(XMP_AI)]);
  assert.deepEqual(provenanceMarkers(png(chunk("iTXt", itxt))), ["trainedalgorithmicmedia"]);
  assert.deepEqual(provenanceMarkers(png(chunk("IDAT", Buffer.from("jumbc2pajumd")))), []);
  assert.deepEqual(provenanceMarkers(Buffer.from("RIFF\0\0\0\0WEBPC2PA\0\0\0\0", "latin1")), ["c2pa"]);
});
