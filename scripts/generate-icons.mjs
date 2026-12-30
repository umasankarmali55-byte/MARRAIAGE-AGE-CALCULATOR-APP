/**
 * Zero-dependency PNG icon generator for PWA icons.
 * Draws a purple-to-pink gradient rounded square with interlocking rings and a heart.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([signature, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

function blend(dst, idx, r, g, b, a) {
  const srcA = Math.max(0, Math.min(1, a));
  const invA = 1 - srcA;
  dst[idx] = Math.round(r * srcA + dst[idx] * invA);
  dst[idx + 1] = Math.round(g * srcA + dst[idx + 1] * invA);
  dst[idx + 2] = Math.round(b * srcA + dst[idx + 2] * invA);
  dst[idx + 3] = Math.round(Math.min(255, dst[idx + 3] + srcA * 255));
}

function renderIcon(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const s = size / 512;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const nx = x / s;
      const ny = y / s;

      // Rounded rect SDF (rx = 112)
      const qx = Math.abs(nx - 256) - (256 - 112);
      const qy = Math.abs(ny - 256) - (256 - 112);
      const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - 112;
      if (outside > 1.5) continue;
      const bgAlpha = Math.max(0, Math.min(1, 0.5 - outside));

      // Diagonal purple -> pink gradient
      const t = Math.max(0, Math.min(1, (nx + ny) / 1024));
      const br = Math.round(109 + (219 - 109) * t);
      const bg = Math.round(40 + (39 - 40) * t);
      const bb = Math.round(217 + (119 - 217) * t);
      blend(rgba, idx, br, bg, bb, bgAlpha);

      // Soft inner halo
      const haloDist = Math.hypot(nx - 256, ny - 256) - 204;
      if (haloDist < 1) {
        blend(rgba, idx, 255, 255, 255, 0.08 * bgAlpha);
      }

      // Ring A (husband, left)
      const dRingA = Math.abs(Math.hypot(nx - 204, ny - 278) - 86) - 14;
      if (dRingA < 1.2) {
        blend(rgba, idx, 238, 246, 255, Math.max(0, Math.min(1, 0.7 - dRingA)) * bgAlpha);
      }

      // Ring B (wife, right)
      const dRingB = Math.abs(Math.hypot(nx - 308, ny - 278) - 86) - 14;
      if (dRingB < 1.2) {
        blend(rgba, idx, 252, 231, 243, Math.max(0, Math.min(1, 0.7 - dRingB)) * bgAlpha);
      }

      // Simple heart above rings
      const hx = (nx - 256) / 36;
      const hy = (132 - ny) / 36;
      const heartEq = Math.pow(hx * hx + hy * hy - 1, 3) - hx * hx * hy * hy * hy;
      if (heartEq <= 0.08) {
        blend(rgba, idx, 255, 241, 242, Math.max(0, Math.min(1, (0.08 - heartEq) * 14)) * bgAlpha);
      }
    }
  }

  return encodePNG(size, size, rgba);
}

const outDir = path.resolve('icons');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'pwa-192x192.png'), renderIcon(192));
fs.writeFileSync(path.join(outDir, 'pwa-512x512.png'), renderIcon(512));
fs.writeFileSync(path.join(outDir, 'apple-touch-icon.png'), renderIcon(192));
console.log('Generated icons: pwa-192x192.png, pwa-512x512.png, apple-touch-icon.png');
