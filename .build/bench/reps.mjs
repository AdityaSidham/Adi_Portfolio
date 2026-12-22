// A rep-counting benchmark anyone can rerun: node .build/bench/reps.mjs
// Simulated elbow angles, not video. Each set has a known number of full curls and half curls, camera jitter of a few
// degrees and pauses near the middle. Two counters read the same angles:
//   one line:    a rep every time the elbow closes past 90 degrees
//   two lines:   FitForm's rule from rules.js, armed above 160 degrees and counted below 30
// Writes reps.json, which the FitForm case study prints.
import { writeFileSync } from 'node:fs';
import { newSet, step } from '../../assets/js/rules.js';

let seed = 20240501;
const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, between = (a, b) => a + rnd() * (b - a);
const bell = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());

const FPS = 25, SETS = 200, JITTER = 4;
function makeSet() {
  const angles = []; let at = 172, full = 0, half = 0;
  const to = (goal, s) => { const from = at, n = Math.max(2, Math.round(s * FPS)); for (let i = 1; i <= n; i++) { const t = i / n; angles.push(from + (goal - from) * (3 * t * t - 2 * t * t * t) + bell() * JITTER); } at = goal; };
  const hold = s => { for (let i = 0; i < s * FPS; i++) angles.push(at + bell() * JITTER); };
  hold(.4);
  for (let i = 0; i < 10; i++) {
    if (rnd() < .7) { // a full curl, now and then with a pause on the way up. The closed elbow varies from person to person.
      full++; if (rnd() < .2) { to(between(84, 96), .5); hold(.5); }
      to(between(16, 34), between(.6, 1.1)); hold(.1);
    } else { half++; to(between(60, 85), between(.4, .8)); hold(.1); }
    to(between(166, 176), between(.6, 1.1)); hold(.15);
  }
  return { angles, full, half };
}
const counters = {
  one: angles => { let n = 0, closed = false; for (const a of angles) { if (!closed && a < 90) { n++; closed = true; } else if (closed && a >= 90) closed = false; } return n; },
  two: angles => angles.reduce((s, a) => step(s, 'curl', a), newSet()).reps,
};
const sum = { sets: SETS, full: 0, half: 0, one: { counted: 0, extra: 0, missed: 0 }, two: { counted: 0, extra: 0, missed: 0 } };
for (let i = 0; i < SETS; i++) {
  const s = makeSet(); sum.full += s.full; sum.half += s.half;
  for (const k of ['one', 'two']) { const n = counters[k](s.angles); sum[k].counted += n; sum[k].extra += Math.max(0, n - s.full); sum[k].missed += Math.max(0, s.full - n); }
}
writeFileSync(new URL('./reps.json', import.meta.url), JSON.stringify(sum, null, 1) + '\n');
console.log(sum);
