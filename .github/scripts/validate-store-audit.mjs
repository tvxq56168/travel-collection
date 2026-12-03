import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';

// Content invariants: audit overlays must not remove saved places or rewrite the itinerary.
const normalize = text => text.replace(/\r\n/g, '\n');
const app = normalize(readFileSync('src/App.tsx', 'utf8'));
const baseline = normalize(execFileSync(process.env.GIT_EXE || 'git', ['show', '1e75832:src/App.tsx'], { encoding: 'utf8' }));
const literal = source => source.match(/const (?:placeRecords|places): Place\[\] = (\[[\s\S]*?\n\]);/)[1];
assert.equal(literal(app), literal(baseline), 'Saved place records changed outside the audit overlay');
const places = vm.runInNewContext('(' + literal(app) + ')', Object.create(null));
const audit = JSON.parse(readFileSync('src/data/store-audit.json', 'utf8'));
assert.equal(places.length, 56);
assert.deepEqual(Object.keys(audit).sort(), Array.from(places, p => p.id).sort());
const block = (source, marker) => {
  const start = source.indexOf(marker);
  assert.ok(start >= 0, marker);
  const tail = source.slice(start);
  const next = tail.slice(marker.length).search(/\n(?:const |function |export default )/);
  return next < 0 ? tail : tail.slice(0, marker.length + next);
};
for (const marker of ['const dayPlans =', 'const timelineItems:', 'function DayTwoRoute(', 'function ItineraryPage(']) {
  assert.equal(block(app, marker), block(baseline, marker), 'Itinerary changed: ' + marker);
}
for (const p of places) {
  const a = audit[p.id];
  assert.ok(p.name && /[가-힣]/.test(a.corrections.ko || p.ko), p.id + ': bilingual name');
  assert.equal(a.schedule.days.length, 7, p.id + ': seven days');
  assert.ok(a.schedule.closed && a.schedule.breakTime && a.schedule.lastOrder);
  assert.match(a.reviewedAt, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(a.sources.length > 0, p.id + ': source or explicit C reference');
  assert.ok(a.sources.every(s => /^https:\/\//.test(s.url) && s.scope && ['A','B','C'].includes(s.grade)));
  if (a.pending.length) assert.equal(a.overallGrade, 'C', p.id + ': pending must remain C');
  if (p.category === 'food' && p.id !== 'mangwon-market') assert.ok(a.menu.length, p.id + ': menu');
  for (const item of [...a.menu, ...a.products, ...a.recommendations]) {
    assert.ok(/[가-힣]/.test(item.ko) && item.name && item.price, p.id + ': bilingual item');
    if (item.originalTextChecked === false) assert.equal(item.price, '價格待確認');
  }
  assert.ok(a.recommendations.length && a.recommendations.every(r => r.reason), p.id + ': recommendation status');
}
assert.equal(audit['ace-mart-sinchon'].photo.url, '/images/ace-mart-user.jpg');
assert.equal(audit['make-better-things'].photo.url, '/images/make-better-things-store.jpg');
for (const id of ['beidelli', 'loe', 'hetras']) assert.equal(audit[id].photo.show, false);
await import('./restore-itinerary-images.mjs');
console.log('[AUDIT OK] 56 saved places retained, itinerary unchanged, bilingual rows and scoped evidence valid.');
