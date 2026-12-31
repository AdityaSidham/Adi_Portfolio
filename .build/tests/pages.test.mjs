// What the built pages say about FitForm, that they agree with the security policy, and that nothing moves by itself, not while a page loads and not while a demo plays. Build first, then: node --test .build/tests/*.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const file = name => new URL(`../../${name}`, import.meta.url), read = name => readFileSync(file(name), 'utf8');
const APP = 'https://adityasidham.github.io/FitformAPP/', { origin } = new URL(APP), home = read('index.html'), page = read('fitform.html'), pages = readdirSync(file('.')).filter(n => n.endsWith('.html'));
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
  for (const name of pages) for (const [, tag, kind, inside] of read(name).matchAll(/(<button\b[^>]*data-do="(again|match)"[^>]*>)([\s\S]*?)<\/button>/g)) {
    const room = /data-wide="([^"]+)"/.exec(tag)?.[1] ?? ''; seen.add(kind);
    for (const label of [words(inside).trim(), ...says[kind]]) assert.ok(room.length >= label.length, `${name}: the ${kind} button keeps room for "${room}", not for "${label}"`);
  }
  assert.deepEqual([...seen].sort(), ['again', 'match']);
  assert.match(css, /\[data-wide\]::after \{[^}]*attr\(data-wide\)/); assert.doesNotMatch(css, /\.say[^{}]*\{[^}]*min-height: 0/); // the room is really kept, on phones too
  const km = /\.run-km b \{([^}]*)\}/.exec(css)[1]; assert.ok(/display: inline-block/.test(km) && /min-width: ([\d.]+)em/.exec(km)?.[1] >= 2.98, 'the km counter keeps room for its widest number: 10.0 is 2.97em wide');
});
test('a row of choices never leaves one over', () => {
  const css = read('assets/css/style.css'), rows = pages.flatMap(name => [...read(name).matchAll(/<fieldset class="(seg[^"]*)">([\s\S]*?)<\/fieldset>/g)].map(([, kind, inside]) => [name, kind, inside.match(/<input\b/g).length]));
  for (const [name, kind, n] of rows) assert.ok(n <= 3 || (n === 6 && kind === 'seg six'), `${name}: ${n} choices in a "${kind}" row don't break evenly`);
  assert.deepEqual(rows.filter(([, , n]) => n === 6).map(([name]) => name).sort(), ['face-and-hand.html', 'index.html']); // raised fingers, 0 to 5
  const share = +/@media \(max-width: 480px\) \{\s*\.six label \{ flex-basis: (\d+)%/.exec(css)?.[1]; assert.ok(share > 25 && share <= 33, 'three of the six share a line on a phone');
  const least = +/\.trays \.six span \{ min-width: (\d+)px/.exec(css)?.[1]; assert.ok(least * 6 - 7.5 <= 223, 'all six fit on one line in the narrowest card, which is 223px inside on a small laptop');
});

test('the text waits for its fonts, and never changes after it shows', async () => {
  const css = read('assets/css/style.css'), families = [...css.matchAll(/@font-face \{ font-family: "([^"]+)"/g)].map(m => m[1]).sort(), plain = /\.plain \{([^}]*)\}/.exec(css)?.[1] ?? '';
  // the page's own script, with pretend fonts and a pretend clock
  const visit = (code, fonts) => {
    const on = new Set(), asked = []; let clock = null;
    const document = { documentElement: { classList: { add: c => on.add(c), remove: c => on.delete(c) } }, fonts: fonts && { load: x => { asked.push(/"([^"]+)"/.exec(x)[1]); return fonts; } } };
    new Function('document', 'setTimeout', 'clearTimeout', code)(document, (then, ms) => { clock = { then, ms }; return 1; }, () => { clock = null; });
    return { asked, limit: clock?.ms, timeUp: () => clock?.then(), sees: () => on.has('wait') ? 'no text yet' : on.has('plain') ? 'system fonts' : 'own fonts' };
  };
  for (const name of pages) {
    const html = read(name), code = /<script>([\s\S]*?)<\/script>/.exec(html.slice(html.indexOf('rel="stylesheet"'), html.indexOf('</head>')))?.[1] ?? '', settle = () => new Promise(r => setTimeout(r));
    let come; const quick = visit(code, new Promise(r => { come = r; })); assert.deepEqual(quick.asked.sort(), families, `${name} asks for every font`); assert.equal(quick.sees(), 'no text yet', name); assert.ok(quick.limit <= 1000, name);
    come(); await settle(); assert.equal(quick.sees(), 'own fonts', name); quick.timeUp(); assert.equal(quick.sees(), 'own fonts', `${name}: the clock stops`);
    const slow = visit(code, new Promise(r => { come = r; })); slow.timeUp(); assert.equal(slow.sees(), 'system fonts', name); come(); await settle(); assert.equal(slow.sees(), 'system fonts', `${name}: fonts that come too late change nothing`);
    const broken = visit(code, Promise.reject(new Error('no connection'))); await settle(); assert.equal(broken.sees(), 'system fonts', `${name}: one missing font and the other can't change the text later`); broken.timeUp(); assert.equal(broken.sees(), 'system fonts', name); assert.equal(visit(code, undefined).sees(), 'own fonts', `${name}: old browsers wait for nothing`);
  }
  assert.match(css, /\.wait body \{ visibility: hidden; \}/); for (const part of ['--display:', '--body:']) assert.ok(plain.includes(part), part); for (const f of families) assert.ok(!plain.includes(f), f);
  // a system font is thin, the headline font isn't: whatever is set in it turns bold
  const bold = /\.plain :is\(([^{]*)\) \{ font-weight: 800; \}/.exec(css)?.[1].split(', ') ?? [], headlines = [...css.matchAll(/([^{}]+)\{[^{}]*var\(--display\)[^{}]*\}/g)].flatMap(m => m[1].trim().split(', ')); assert.ok(headlines.length > 5); assert.deepEqual(headlines.filter(x => !bold.includes(x)), []);
});
test('the light switch has its place before its script arrives', () => {
  const css = read('assets/css/style.css'); assert.match(css, /\.js \.lights\[hidden\] \{ display: inline-grid !important; visibility: hidden; \}/); assert.match(css, /\n\.lights \{[^}]*flex: none;/);
});
test('the scheduling demo opens with the words its script writes', () => {
  const html = read('scheduling-portal.html'), js = read('assets/js/demos.js'), who = JSON.parse(/data-demo="shifts">\s*<script type="application\/json">(.*?)<\/script>/.exec(html)[1]), first = /name="who" value="(\w+)" checked/.exec(html)[1];
  const span = new Function(`${/const at = h => .*?, span = s => .*?(?=, shift = )/.exec(js)[0]}; return span;`)(); // the script's own words
  assert.equal(/data-out="free">([^<]*)</.exec(html)[1], who[first].map(span).join(', '));
});
