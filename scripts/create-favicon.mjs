import { deflateSync } from 'node:zlib';
import { writeFile } from 'node:fs/promises';

const size = 32;
const pixels = Buffer.alloc(size * size * 4);
const center = (size - 1) / 2;

for (let y = 0; y < size; y += 1) {
  for (let x = 0; x < size; x += 1) {
    const dx = x - center;
    const dy = y - center;
    const radius = Math.hypot(dx, dy);
    const spoke = Math.abs(dx) < 0.85 || Math.abs(dy) < 0.85 || Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.85;
    const ring = radius > 5.2 && radius < 6.5;
    const core = radius < 2.2;
    const color = core ? [157, 255, 122] : spoke || ring ? [255, 92, 97] : [18, 9, 12];
    const offset = (y * size + x) * 4;
    pixels.set([...color, 255], offset);
  }
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const name = Buffer.from(type);
  const result = Buffer.alloc(12 + data.length);
  result.writeUInt32BE(data.length, 0);
  name.copy(result, 4);
  data.copy(result, 8);
  result.writeUInt32BE(crc32(Buffer.concat([name, data])), 8 + data.length);
  return result;
}

const rows = Buffer.alloc(size * (size * 4 + 1));
for (let y = 0; y < size; y += 1) pixels.copy(rows, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(size, 0);
ihdr.writeUInt32BE(size, 4);
ihdr.set([8, 6, 0, 0, 0], 8);
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(rows)),
  chunk('IEND', Buffer.alloc(0)),
]);

const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
header.set([size, size, 0, 0], 6);
header.writeUInt16LE(1, 10);
header.writeUInt16LE(32, 12);
header.writeUInt32LE(png.length, 14);
header.writeUInt32LE(22, 18);
await writeFile(new URL('../dist/favicon.ico', import.meta.url), Buffer.concat([header, png]));
console.log('Created dist/favicon.ico.');

