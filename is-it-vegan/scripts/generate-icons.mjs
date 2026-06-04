// Generates the PWA icons (no external deps) — a white checkmark on a green
// rounded square. Run with: npm run icons
import { deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "public");

const GREEN = [31, 122, 63];
const GREEN_DARK = [15, 87, 44];
const WHITE = [255, 255, 255];

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const body = Buffer.concat([typeBuf, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  let t = len2 ? ((px - ax) * dx + (py - ay) * dy) / len2 : 0;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + t * dx;
  const cy = ay + t * dy;
  return Math.hypot(px - cx, py - cy);
}

function makePng(size, maskable) {
  // raw RGBA scanlines, each prefixed with a 0 filter byte
  const stride = size * 4 + 1;
  const raw = Buffer.alloc(stride * size);
  const r = size * (maskable ? 0.5 : 0.22); // corner radius (full circle-ish if maskable)
  const cx = size / 2;
  const cy = size / 2;
  const thickness = size * 0.075;

  // checkmark points (relative to size)
  const p = (fx, fy) => [fx * size, fy * size];
  const [a, b] = [p(0.28, 0.52), p(0.44, 0.68)];
  const [c, d] = [p(0.44, 0.68), p(0.72, 0.34)];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // rounded-rect / circle mask for background
      const dx = Math.max(Math.abs(x - cx) - (size / 2 - r), 0);
      const dy = Math.max(Math.abs(y - cy) - (size / 2 - r), 0);
      const inside = Math.hypot(dx, dy) <= r;

      let col = [0, 0, 0];
      let alpha = 0;
      if (inside) {
        // subtle vertical gradient
        const t = y / size;
        col = GREEN.map((v, i) => Math.round(v + (GREEN_DARK[i] - v) * t));
        alpha = 255;
        const dCheck = Math.min(
          distToSegment(x, y, a[0], a[1], b[0], b[1]),
          distToSegment(x, y, c[0], c[1], d[0], d[1]),
        );
        if (dCheck <= thickness) col = WHITE;
      }

      const off = y * stride + 1 + x * 4;
      raw[off] = col[0];
      raw[off + 1] = col[1];
      raw[off + 2] = col[2];
      raw[off + 3] = alpha;
    }
  }

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const idat = deflateSync(raw);
  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

writeFileSync(join(OUT, "icon-192.png"), makePng(192, false));
writeFileSync(join(OUT, "icon-512.png"), makePng(512, false));
writeFileSync(join(OUT, "maskable-512.png"), makePng(512, true));
console.log("Wrote icon-192.png, icon-512.png, maskable-512.png to public/");
