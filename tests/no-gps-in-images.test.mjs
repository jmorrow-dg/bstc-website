// Run with: node --test tests/no-gps-in-images.test.mjs
// No image on the site says where it was taken (1 Dec 2026). Two May 2024 night photos still carried the
// phone's GPS position in their EXIF, so anyone who saved them could read it. This finds an EXIF block in
// every JPEG (APP1), PNG (eXIf chunk) and WebP (EXIF chunk) under public/ and fails if its first directory
// points to a GPS directory (tag 0x8825). Reads file headers only: no build, no network, no exiftool.
// To clean a new photo: exiftool -gps:all= -xmp:geotag= -overwrite_original <file> (the picture is unchanged).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HEAD_BYTES = 512 * 1024; // every container below keeps its metadata ahead of the picture data

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]);
}

function head(file) {
  const fd = fs.openSync(file, "r");
  try {
    const buf = Buffer.alloc(Math.min(HEAD_BYTES, fs.fstatSync(fd).size));
    fs.readSync(fd, buf, 0, buf.length, 0);
    return buf;
  } finally {
    fs.closeSync(fd);
  }
}

// A TIFF block (the body of every EXIF block): does its first directory hold a GPS pointer?
export function tiffHasGps(t) {
  if (t.length < 8) return false;
  const order = t.subarray(0, 2).toString("latin1");
  if (order !== "II" && order !== "MM") return false;
  const le = order === "II";
  const u16 = (o) => (le ? t.readUInt16LE(o) : t.readUInt16BE(o));
  const u32 = (o) => (le ? t.readUInt32LE(o) : t.readUInt32BE(o));
  if (u16(2) !== 42) return false;
  const ifd = u32(4);
  if (ifd + 2 > t.length) return false;
  const count = u16(ifd);
  for (let i = 0; i < count; i++) {
    const entry = ifd + 2 + i * 12;
    if (entry + 12 > t.length) break;
    if (u16(entry) === 0x8825) return true;
  }
  return false;
}

// Every EXIF block in a file's header, as TIFF blocks.
export function exifBlocks(buf) {
  const blocks = [];
  const exifBody = (b) => (b.subarray(0, 6).toString("latin1") === "Exif\0\0" ? b.subarray(6) : b);
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    // JPEG: walk the marker segments up to the start of the scan.
    let o = 2;
    while (o + 4 <= buf.length && buf[o] === 0xff) {
      const marker = buf[o + 1];
      if (marker === 0xda || marker === 0xd9) break;
      if (marker === 0xff) { o += 1; continue; }
      const len = buf.readUInt16BE(o + 2);
      const body = buf.subarray(o + 4, o + 2 + len);
      if (marker === 0xe1 && body.subarray(0, 6).toString("latin1") === "Exif\0\0") blocks.push(body.subarray(6));
      o += 2 + len;
    }
  } else if (buf.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    // PNG: walk the chunks.
    let o = 8;
    while (o + 8 <= buf.length) {
      const len = buf.readUInt32BE(o);
      const type = buf.subarray(o + 4, o + 8).toString("latin1");
      if (type === "eXIf") blocks.push(exifBody(buf.subarray(o + 8, o + 8 + len)));
      if (type === "IDAT" || type === "IEND") break;
      o += 12 + len;
    }
  } else if (buf.subarray(0, 4).toString("latin1") === "RIFF" && buf.subarray(8, 12).toString("latin1") === "WEBP") {
    // WebP: walk the RIFF chunks (each padded to an even length).
    let o = 12;
    while (o + 8 <= buf.length) {
      const type = buf.subarray(o, o + 4).toString("latin1");
      const len = buf.readUInt32LE(o + 4);
      if (type === "EXIF") blocks.push(exifBody(buf.subarray(o + 8, o + 8 + len)));
      o += 8 + len + (len % 2);
    }
  }
  return blocks;
}

const images = walk(path.join(root, "public"))
  .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
  .map((f) => path.relative(root, f).split(path.sep).join("/"));

test("the check finds a GPS pointer in each container, and none in a clean block", () => {
  const tiff = (withGps, le = true) => {
    const t = Buffer.alloc(8 + 2 + 12 + 4);
    t.write(le ? "II" : "MM", 0, "latin1");
    const w16 = (v, o) => (le ? t.writeUInt16LE(v, o) : t.writeUInt16BE(v, o));
    const w32 = (v, o) => (le ? t.writeUInt32LE(v, o) : t.writeUInt32BE(v, o));
    w16(42, 2); w32(8, 4); w16(1, 8); w16(withGps ? 0x8825 : 0x0110, 10);
    return t;
  };
  const exif = (t) => Buffer.concat([Buffer.from("Exif\0\0", "latin1"), t]);
  const app1 = (t) => {
    const body = exif(t);
    const seg = Buffer.alloc(4); seg[0] = 0xff; seg[1] = 0xe1; seg.writeUInt16BE(body.length + 2, 2);
    return Buffer.concat([Buffer.from([0xff, 0xd8]), seg, body, Buffer.from([0xff, 0xda, 0, 2])]);
  };
  const pngChunk = (type, data) => {
    const c = Buffer.alloc(12 + data.length);
    c.writeUInt32BE(data.length, 0); c.write(type, 4, "latin1"); data.copy(c, 8);
    return c;
  };
  const png = (t) => Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), pngChunk("eXIf", t), pngChunk("IEND", Buffer.alloc(0))]);
  const webp = (t) => {
    const body = exif(t);
    const chunk = Buffer.alloc(8 + body.length + (body.length % 2));
    chunk.write("EXIF", 0, "latin1"); chunk.writeUInt32LE(body.length, 4); body.copy(chunk, 8);
    const riff = Buffer.alloc(12); riff.write("RIFF", 0, "latin1"); riff.writeUInt32LE(4 + chunk.length, 4); riff.write("WEBP", 8, "latin1");
    return Buffer.concat([riff, chunk]);
  };
  for (const [name, make] of [["JPEG", app1], ["PNG", png], ["WebP", webp]]) {
    for (const le of [true, false]) {
      assert.equal(exifBlocks(make(tiff(true, le))).some(tiffHasGps), true, `${name} (${le ? "II" : "MM"}) with GPS`);
      assert.equal(exifBlocks(make(tiff(false, le))).some(tiffHasGps), false, `${name} (${le ? "II" : "MM"}) without GPS`);
    }
  }
});

test("no image under public/ carries a GPS position", () => {
  assert.ok(images.length > 50, `found ${images.length} images under public/, expected the site's photos`);
  const withGps = images.filter((f) => exifBlocks(head(path.join(root, f))).some(tiffHasGps));
  assert.deepEqual(withGps, [], `remove the location with: exiftool -gps:all= -xmp:geotag= -overwrite_original <file>`);
});
