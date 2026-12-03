import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const payloadDirectory = '.github/image-payloads';
const payload = readdirSync(payloadDirectory)
  .filter((name) => /^payload-\d{2}\.txt$/.test(name))
  .sort()
  .map((name) => readFileSync(join(payloadDirectory, name), 'utf8'))
  .join('');

function imageBytes(label) {
  const marker = `${label}\n`;
  const markerIndex = payload.indexOf(marker);
  if (markerIndex < 0) throw new Error(`Missing ${label} image payload`);
  const start = markerIndex + marker.length;
  const end = payload.indexOf('\n', start);
  const encoded = payload.slice(start, end < 0 ? undefined : end).trim();
  const bytes = Buffer.from(encoded, 'base64');
  if (bytes.subarray(0, 4).toString() !== 'RIFF' || bytes.subarray(8, 12).toString() !== 'WEBP') {
    throw new Error(`Invalid WebP payload for ${label}`);
  }
  return bytes;
}

writeFileSync('public/images/make-better-things-tart.webp', imageBytes('TART'));
writeFileSync('public/images/make-better-things-store.webp', imageBytes('STORE'));
writeFileSync('public/images/ace-mart-user.webp', imageBytes('STRAWBERRY'));

const appPath = 'src/App.tsx';
const app = readFileSync(appPath, 'utf8');
const updatedApp = app.replaceAll('20261203-5', '20261203-6');
if (updatedApp === app) throw new Error('Image cache version was not found in src/App.tsx');
writeFileSync(appPath, updatedApp);

console.log('Restored the three user-provided itinerary photos and refreshed their cache version.');
