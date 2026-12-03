import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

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

  throw new Error('Unsupported image format for ' + label + '. Keep the original JPEG, PNG, or WebP file.');
}

const imageDefinitions = [
  { label: 'Make Better Things tart', fileName: 'make-better-things-tart.jpg', width: 1920, height: 2560, sha256: '8d04e0edcfa1ae28f79bec06d956fe9f313976e5b3311480707d08f13b61ad5b' },
  { label: 'Make Better Things storefront', fileName: 'make-better-things-store.jpg', width: 1440, height: 1920, sha256: '75f13853c61b37cb1ee61ba346f38f8c0dc1eafd0f437f36ead0d3e050516974' },
  { label: 'ACE Mart strawberry', fileName: 'ace-mart-user.jpg', width: 4284, height: 5712, sha256: '2e442d6a7acf838605d4782c93f141901b0a88c0ce273d7b060ede61aac1afff' },
];

for (const definition of imageDefinitions) {
  const imagePath = join('public/images', definition.fileName);
  if (!existsSync(imagePath)) {
    throw new Error('Missing required original photo: ' + imagePath);
  }

  const bytes = readFileSync(imagePath);
  const { extension, width, height } = imageInfo(bytes, definition.label);
  if (extension !== 'jpg') {
    throw new Error('Unexpected file format for ' + definition.fileName + ': detected ' + extension);
  }

  const sha256 = createHash('sha256').update(bytes).digest('hex');
  if (width !== definition.width || height !== definition.height || sha256 !== definition.sha256) {
    throw new Error('Original photo dimensions or SHA-256 mismatch: ' + definition.fileName);
  }
  console.log('[PHOTO OK] ' + definition.fileName + ': ' + width + 'x' + height + ', ' + bytes.length + ' bytes, SHA-256 ' + sha256 + ', existing file left untouched.');
}

console.log('Photo validation complete. No images were resized, re-encoded, converted, or overwritten.');
