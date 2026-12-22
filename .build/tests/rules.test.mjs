import test from 'node:test';
import assert from 'node:assert/strict';
import { angleAt, newSet, step, labelTier, alerts, bestSide, clash, book, hours } from '../../assets/js/rules.js';

const play = (ex, angles) => angles.reduce((s, a) => step(s, ex, a), newSet());

test('angles', () => {
  assert.equal(Math.round(angleAt([0, 1], [0, 0], [1, 0])), 90);
  assert.equal(Math.round(angleAt([0, -1], [0, 0], [0, 1])), 180);
  assert.equal(Math.round(angleAt([-1, 1], [0, 0], [-1, -1])), 90);
});
test('a full curl counts once', () => {
  assert.equal(play('curl', [170, 90, 25, 22]).reps, 1);
  assert.equal(play('curl', [170, 25, 170, 25]).reps, 2);
});
test('half curls do not count', () => {
  assert.equal(play('curl', [170, 90, 45, 31, 90, 170, 60, 170]).reps, 0);
  assert.equal(play('curl', [25, 150, 25]).reps, 0);
  assert.equal(play('curl', [170, 25, 160, 25]).reps, 1);
});
test('press and squat', () => {
  assert.equal(play('press', [109, 140, 170]).reps, 1);
  assert.equal(play('press', [110, 170]).reps, 0);
  assert.equal(play('squat', [172, 129, 100, 172, 90]).reps, 2);
  assert.equal(play('squat', [172, 131, 172]).reps, 0);
});
test('label tiers', () => assert.deepEqual([94, 90, 89, 70, 69].map(labelTier), ['high', 'high', 'review', 'review', 'verify']));
test('the text still goes out when Wi-Fi is down', () => {
  assert.deepEqual(alerts(700, false), { buzzer: true, lcd: true, sms: true, wifi: false });
  assert.deepEqual(alerts(399, true), { buzzer: false, lcd: false, sms: false, wifi: false });
});
test('the camera measures the side it sees better', () => {
  const m = Array.from({ length: 33 }, () => ({ x: 0, y: 0, visibility: .1 }));
  [[12, .5, .2], [14, .5, .5], [16, .7, .5]].forEach(([i, x, y]) => { m[i] = { x, y, visibility: .9 }; });
  const s = bestSide(m, 'curl', 640, 480);
  assert.deepEqual(s.ids, [12, 14, 16]); assert.equal(s.seen, .9); assert.equal(Math.round(s.angle), 90);
});

test('back-to-back shifts pass, shared time does not', () => {
  const s = (from, to, day = 'Mon') => ({ day, from, to });
  assert.equal(clash(s(9, 12), s(12, 15)), false); assert.equal(clash(s(12, 15), s(9, 12)), false);
  assert.equal(clash(s(9, 12), s(11, 14)), true); assert.equal(clash(s(9, 17), s(11, 12)), true); assert.equal(clash(s(9, 12), s(9, 12)), true);
  assert.equal(clash(s(9, 12), s(9, 12, 'Tue')), false);
  assert.equal(clash(s(9, 12), s(12, 15), true), true); // the <= mistake
});
test('a shift needs availability and no overlap', () => {
  const free = [{ day: 'Mon', from: 9, to: 17 }], had = [{ day: 'Mon', from: 9, to: 12 }];
  assert.equal(book({ day: 'Mon', from: 12, to: 15 }, free, had).ok, true);
  assert.equal(book({ day: 'Mon', from: 11, to: 14 }, free, had).why, 'overlap');
  assert.equal(book({ day: 'Mon', from: 16, to: 19 }, free, had).why, 'away');
  assert.equal(book({ day: 'Tue', from: 9, to: 12 }, free, had).why, 'away');
  assert.equal(hours([{ from: 9, to: 12 }, { from: 12, to: 15 }]), 6);
});
test('a squat a little above parallel still counts, which the case study says', () => assert.equal(play('squat', [172, 129, 172]).reps, 1));
