import { existsSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const payloadDirectory = '.github/image-payloads';
const payload = readdirSync(payloadDirectory)
  .filter((name) => {
    if (!name.startsWith('payload-') || !name.endsWith('.txt')) return false;
    const number = name.slice(8, -4);
    return number.length === 2 && number[0] >= '0' && number[0] <= '9' && number[1] >= '0' && number[1] <= '9';
  })
  .sort()
  .map((name) => readFileSync(join(payloadDirectory, name), 'utf8'))
  .join('');

function imagePayload(label) {
  const marker = label + '\n';
  const markerIndex = payload.indexOf(marker);
  if (markerIndex < 0) throw new Error('Missing ' + label + ' image payload');
  const start = markerIndex + marker.length;
  const end = payload.indexOf('\n', start);
  const encoded = payload.slice(start, end < 0 ? undefined : end).trim();
  const bytes = Buffer.from(encoded, 'base64');
  return { bytes, ...imageInfo(bytes, label) };
}

function imageInfo(bytes, label) {
  const ascii = (start, end) => bytes.subarray(start, end).toString('ascii');

  const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (bytes.length >= 24 && bytes.subarray(0, 8).equals(pngSignature)) {
    return {
      extension: 'png',
      width: bytes.readUInt32BE(16),
      height: bytes.readUInt32BE(20),
    };
  }

  if (bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    const sofMarkers = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);
    let offset = 2;
    let width;
    let height;

    while (offset < bytes.length - 4) {
      if (bytes[offset] !== 0xff) {
        offset += 1;
        continue;
      }
      while (bytes[offset] === 0xff) offset += 1;
      const marker = bytes[offset++];
      if (marker === 0xd9 || marker === 0xda) break;
      if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
      if (offset + 2 > bytes.length) break;

      const segmentLength = bytes.readUInt16BE(offset);
      if (segmentLength < 2 || offset + segmentLength > bytes.length) break;
      if (sofMarkers.has(marker)) {
        height = bytes.readUInt16BE(offset + 3);
        width = bytes.readUInt16BE(offset + 5);
        break;
      }
      offset += segmentLength;
    }

    if (!width || !height) throw new Error('Could not read JPEG dimensions for ' + label);
    return { extension: 'jpg', width, height };
  }

  if (bytes.length >= 30 && ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') {
    const chunk = ascii(12, 16);
    let width;
    let height;

    if (chunk === 'VP8X') {
      width = 1 + bytes.readUIntLE(24, 3);
      height = 1 + bytes.readUIntLE(27, 3);
    } else if (chunk === 'VP8L') {
      const b1 = bytes[21];
      const b2 = bytes[22];
      const b3 = bytes[23];
      const b4 = bytes[24];
      width = 1 + (((b2 & 0x3f) << 8) | b1);
      height = 1 + (((b4 & 0x0f) << 10) | (b3 << 2) | ((b2 & 0xc0) >> 6));
    } else if (chunk === 'VP8 ') {
      width = bytes.readUInt16LE(26) & 0x3fff;
      height = bytes.readUInt16LE(28) & 0x3fff;
    }

    if (!width || !height) throw new Error('Could not read WebP dimensions for ' + label);
    return { extension: 'webp', width, height };
  }

  throw new Error('Unsupported image format for ' + label + '; preserve and upload the original JPEG, PNG, or WebP file.');
}

const imageDefinitions = [
  { label: 'TART', baseName: 'make-better-things-tart' },
  { label: 'STORE', baseName: 'make-better-things-store' },
  { label: 'STRAWBERRY', baseName: 'ace-mart-user' },
];

const appPath = 'src/App.tsx';
let app = readFileSync(appPath, 'utf8');

for (const definition of imageDefinitions) {
  const { bytes, extension, width, height } = imagePayload(definition.label);
  const fileName = definition.baseName + '.' + extension;
  const imagePath = join('public/images', fileName);

  for (const oldExtension of ['webp', 'jpg', 'jpeg', 'png']) {
    if (oldExtension === extension) continue;
    const oldPath = join('public/images', definition.baseName + '.' + oldExtension);
    if (existsSync(oldPath)) unlinkSync(oldPath);
    app = app.replaceAll(definition.baseName + '.' + oldExtension, fileName);
  }

  writeFileSync(imagePath, bytes);

  const longestEdge = Math.max(width, height);
  if (longestEdge < 1000) {
    console.warn('[LOW RESOLUTION] ' + fileName + ': ' + width + 'x' + height + '. Replace this payload with the original photo; the website will not upscale it.');
  } else {
    console.log('[PHOTO OK] ' + fileName + ': ' + width + 'x' + height + ', original bytes preserved.');
  }
}

writeFileSync(appPath, app);
console.log('Restored the three photo payloads without re-encoding or changing their file format.');
