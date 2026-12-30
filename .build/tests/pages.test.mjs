// What the built pages say about FitForm, that they agree with the security policy, and that a demo can't move the page. Build first, then: node --test .build/tests/*.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const file = name => new URL(`../../${name}`, import.meta.url), read = name => readFileSync(file(name), 'utf8');
const APP = 'https://adityasidham.github.io/FitformAPP/', { origin } = new URL(APP), home = read('index.html'), page = read('fitform.html');
const words = html => html.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('both pages can play the demo and open the app', () => {
  for (const html of [home, page]) for (const link of [`href="${APP}?demo"`, `href="${APP}"`]) assert.ok(html.includes(link), link);
});
test('the FitForm page says what is true now', () => {
  const says = words(page);
  for (const fact of ['a 3D coach that checks your reps', 'Live and free to use', 'Rebuilt on my own in 2026 with AI coding tools', 'The 2024 prototype was a team of four', '202421099595', '83%', '15 of 18', '69%', '44%', '40%', '6 in 1,475', '30% fewer']) assert.ok(says.includes(fact), fact);
});
test('the homepage card leads with the new result', () => {
  const card = words(home.slice(home.indexOf('id="scene-fitform"'), home.indexOf('id="scene-chatdb"')));
  for (const fact of ['Live and free to use', '83%', 'videos it had never seen']) assert.ok(card.includes(fact), fact);
});
test('nothing still sells the 2024 version', () => {
  for (const html of [home, page]) for (const old of ['Working prototype', 'Use your camera', 'Try it with your camera', 'data-cam', 'data-do="cam"', 'pose-demo', '10 MB']) assert.ok(!html.includes(old), old);
});
test('the README tells the same story', () => {
  const says = read('README.md').replace(/\s+/g, ' ');
  for (const fact of [`href="${APP}"`, 'on my own in 2026 with AI coding tools', '202421099595', '83% of squat sets', '15 of 18', 'sql.js']) assert.ok(says.includes(fact), fact);
  for (const old of ['a camera that counts a rep', '30% fewer', 'Try it with your camera', 'pose-demo', '10 MB', 'MediaPipe and sql.js', 'Pose tracking in the camera demo']) assert.ok(!says.includes(old), old);
});
test('the policy lets the app into a frame, with the camera, and nobody else', () => {
  const rules = read('_headers'), csp = /Content-Security-Policy: (.*)/.exec(rules)[1];
  assert.ok(csp.split('; ').includes(`frame-src ${origin}`)); assert.deepEqual([...new Set(csp.match(/https?:\/\/[^\s;]+/g))], [origin]);
  assert.ok(rules.includes(`Permissions-Policy: camera=(self "${origin}"), microphone=()`));
});
test('the old camera demo and its model are gone', () => {
  for (const name of ['assets/js/pose-demo.js', 'assets/vendor/mediapipe']) assert.ok(!existsSync(file(name)), name);
});
test('every photo is as big as its page says', () => {
  const size = name => { const b = readFileSync(file(name)); for (let i = 2; i < b.length; i += 2 + b.readUInt16BE(i + 2)) if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xc2) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; };
  for (const html of [home, page]) for (const [, src, w, h] of html.matchAll(/<img [^>]*?src="(assets\/img\/case\/[^"?]+\.jpg)[^>]*? width="(\d+)" height="(\d+)"/g)) assert.deepEqual(size(src), [+w, +h], src);
});
test('a demo can change its words without moving the page', () => {
  const js = read('assets/js/demos.js'), css = read('assets/css/style.css'), quoted = re => js.match(re).flatMap(s => [...s.matchAll(/'([^']+)'/g)].map(m => m[1])), seen = new Set();
  const says = { again: quoted(/\bword\([^)]*\)/g), match: quoted(/\blit \? .*?;/g) };
  for (const name of readdirSync(file('.')).filter(n => n.endsWith('.html'))) for (const [, tag, kind, inside] of read(name).matchAll(/(<button\b[^>]*data-do="(again|match)"[^>]*>)([\s\S]*?)<\/button>/g)) {
    const room = /data-wide="([^"]+)"/.exec(tag)?.[1] ?? ''; seen.add(kind);
    for (const label of [words(inside).trim(), ...says[kind]]) assert.ok(room.length >= label.length, `${name}: the ${kind} button keeps room for "${room}", not for "${label}"`);
  }
  assert.deepEqual([...seen].sort(), ['again', 'match']);
  assert.match(css, /\[data-wide\]::after \{[^}]*attr\(data-wide\)/); assert.doesNotMatch(css, /\.say[^{}]*\{[^}]*min-height: 0/); // the room is really kept, on phones too
});
