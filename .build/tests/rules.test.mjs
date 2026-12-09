import test from 'node:test';
import assert from 'node:assert/strict';
import { angleAt, newSet, step, labelTier, alerts, bestSide } from '../../assets/js/rules.js';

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
