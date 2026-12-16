// AI provenance markers in an image file (30 Nov 2026). The project rule: never strip a marker; Lachlan
// decides what happens to a marked image. A re-encoded copy drops every marker, so event-covers.mjs makes
// no share image from a marked cover, and tests/event-share-images.test.mjs checks that it didn't.
//
// Looks for, ignoring case: a C2PA manifest ("c2pa", and the JUMBF boxes "jumb" and "jumd" that hold it),
// and IPTC's digital source type "trainedAlgorithmicMedia" (which also matches
// "compositeWithTrainedAlgorithmicMedia") in XMP or IPTC. It searches every byte except the compressed
// picture itself (a JPEG's entropy-coded scans, a PNG's IDAT), where any four bytes can happen to spell
// "jumb", and it inflates a PNG's compressed text chunks first. Any other format is searched byte for byte.
import { inflateSync } from "node:zlib";

const NEEDLES = ["c2pa", "jumb", "jumd", "trainedalgorithmicmedia"];
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** The markers found in an image file's bytes, e.g. ["c2pa", "jumb"]. Empty when there are none. */
export function provenanceMarkers(buf) {
  const found = new Set();
  for (const part of metadataParts(buf)) {
    const text = part.toString("latin1").toLowerCase();
    for (const needle of NEEDLES) if (text.includes(needle)) found.add(needle);
  }
  return [...found];
}

function metadataParts(buf) {
  if (buf[0] === 0xff && buf[1] === 0xd8) return jpegParts(buf);
  if (buf.subarray(0, 8).equals(PNG_SIGNATURE)) return pngParts(buf);
  return [buf];
}

// Every JPEG segment (APPn holds EXIF, XMP, IPTC and C2PA's JUMBF) and anything after the end of the
// image, skipping only the entropy-coded data that follows each start-of-scan header.
function jpegParts(buf) {
  const parts = [];
  let i = 2;
  while (i + 1 < buf.length) {
    if (buf[i] !== 0xff) { parts.push(buf.subarray(i)); break; } // not a marker: search the rest as it is
    const m = buf[i + 1];
    if (m === 0xff) { i += 1; continue; } // fill byte
    if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { i += 2; continue; } // no length field
    if (m === 0xd9) { parts.push(buf.subarray(i + 2)); break; } // end of image: whatever follows it
    if (i + 4 > buf.length) { parts.push(buf.subarray(i)); break; }
    const end = i + 2 + buf.readUInt16BE(i + 2);
    parts.push(buf.subarray(i + 4, end));
    i = end;
    if (m === 0xda) {
      // Scan data runs to the next marker: 0xFF followed by anything but 0x00 (stuffing) or a restart.
      while (i + 1 < buf.length && !(buf[i] === 0xff && buf[i + 1] !== 0x00 && (buf[i + 1] < 0xd0 || buf[i + 1] > 0xd7))) i += 1;
    }
  }
  return parts;
}

// Every PNG chunk but the picture data (IDAT, and APNG's fdAT), with zTXt and compressed iTXt (where
// XMP can sit) inflated, and anything after IEND. C2PA's chunk is caBX.
function pngParts(buf) {
  const parts = [];
  let i = 8;
  while (i + 8 <= buf.length) {
    const len = buf.readUInt32BE(i);
    const type = buf.toString("latin1", i + 4, i + 8);
    const data = buf.subarray(i + 8, i + 8 + len);
    i += 12 + len;
    if (type === "IDAT" || type === "fdAT") continue;
    parts.push(data);
    if (type === "zTXt" || type === "iTXt") parts.push(inflateText(type, data));
    if (type === "IEND") break;
  }
  parts.push(buf.subarray(Math.min(i, buf.length)));
  return parts;
}

function inflateText(type, data) {
  try {
    const k = data.indexOf(0); // end of the keyword
    if (type === "zTXt") return inflateSync(data.subarray(k + 2));
    if (data[k + 1] !== 1) return Buffer.alloc(0); // iTXt stored uncompressed: already searched
    const lang = data.indexOf(0, k + 3);
    const translated = data.indexOf(0, lang + 1);
    return inflateSync(data.subarray(translated + 1));
  } catch {
    return Buffer.alloc(0);
  }
}
