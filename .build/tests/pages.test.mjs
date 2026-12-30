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
// a page's own script that holds the text back, with pretend fonts, a pretend clock and a pretend page
const holder = html => /<script>([\s\S]*?)<\/script>/.exec(html.slice(html.indexOf('rel="stylesheet"'), html.indexOf('</head>')))?.[1] ?? '', settle = () => new Promise(r => setTimeout(r));
const visit = (code, fonts, { hash = '', type = 'navigate', scrolled = 0, holds = true, session = {}, place, over = false } = {}) => { // holds: can this browser hold its first picture back? Safari and Firefox couldn't for a long time. place: its name for this place in the history, if it has one. over: is the header see-through?
  const on = new Set(over ? ['over'] : []), asked = [], went = [], told = {}, location = { hash, pathname: '/fitform', search: '?a=1' }, unpainted = new Set(); let clock = null;
  const document = { readyState: 'loading', documentElement: { classList: { add: c => on.add(c), remove: c => on.delete(c), contains: c => on.has(c), toggle: (c, yes) => { if (yes) on.add(c); else on.delete(c); } } }, fonts: fonts && { load: x => { asked.push(/"([^"]+)"/.exec(x)[1]); return fonts; } }, addEventListener: (name, then) => { told[name] = then; },
    getElementById: id => document.readyState !== 'loading' && id === hash.slice(1) ? { scrollIntoView: () => went.push(on.has('wait') ? 'before the text shows' : 'after it') } : null,
    createElement: tag => ({ tag, relList: { supports: x => holds && x === 'expect' }, setAttribute(k, v) { this[k] = v; }, remove() { unpainted.delete(this); } }), head: { append: x => unpainted.add(x) } };
  const history = { state: 'mine', replaceState: (state, title, to) => { assert.equal(state, 'mine'); location.hash = /#.*/.exec(to)?.[0] ?? ''; if (!location.hash) assert.equal(to, '/fitform?a=1'); } };
  new Function('document', 'window', 'location', 'history', 'performance', 'sessionStorage', 'scrollTo', 'setTimeout', 'clearTimeout', 'scrollY', 'addEventListener', code)(document, place ? { navigation: { currentEntry: { key: place } } } : {}, location, history, { getEntriesByType: () => [{ type }] }, session, (x, y) => went.push(`${y} ${on.has('wait') ? 'before the text shows' : 'after it'}`), (then, ms) => { clock = { then, ms }; return 1; }, () => { clock = null; }, scrolled, (name, then) => { told[name] = then; });
  return { asked, went, location, clear: () => on.has('over'), tell: name => told[name]?.(), limit: clock?.ms, timeUp: () => clock?.then(), wholePage: () => { document.readyState = 'interactive'; told.DOMContentLoaded?.(); }, everything: () => told.load?.(), paintsAfter: () => [...unpainted].map(x => [x.tag, x.rel, x.blocking, x.href].join(' ')).join(), sees: () => on.has('wait') ? 'no text yet' : on.has('plain') ? 'system fonts' : 'own fonts' };
};
test('the text waits for its fonts, and never changes after it shows', async () => {
  const css = read('assets/css/style.css'), families = [...css.matchAll(/@font-face \{ font-family: "([^"]+)"/g)].map(m => m[1]).sort(), plain = /\.plain \{([^}]*)\}/.exec(css)?.[1] ?? '';
  for (const name of pages) {
    const code = holder(read(name));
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
test('without the light show, readers keep their place and the header is only see-through over the opening', () => {
  // the script's own function, on a pretend page: an 800 px opening, headings under it, and 3,000 px less page once the show is gone
  const code = /(const keep = .*\n[\s\S]*?)?const quit = \(?\w*\)? => \{[\s\S]*?\n\};/.exec(read('assets/js/show.js'))[0], visit = (scrolled, headings, { link, never = false } = {}) => {
    const on = new Set(['js', 'over', 'live', 'lit']), session = {}; let y = scrolled;
    const box = place => ({ offsetParent: {}, getBoundingClientRect: () => { const top = (place > 800 && !on.has('live') ? place - 3000 : place) - y; return { top, bottom: top + 800 }; }, scrollIntoView() { y += this.getBoundingClientRect().top - (on.has('live') ? 300 : 88); } }); // a link leads to another spot with the show than without it
    const all = headings.map(box), root = { classList: { remove: (...c) => c.forEach(x => on.delete(x)), toggle: (c, yes) => yes ? on.add(c) : on.delete(c) } };
    const page = { root, $$: () => all, opening: box(0), innerHeight: 800, get scrollY() { return y; }, scrollBy: (x, by) => { y += by; }, scrollTo: (x, to) => { y = to; }, location: { hash: link === undefined ? '' : '#there' }, document: { getElementById: id => id === 'there' && link !== undefined ? all[link] : null }, sessionStorage: session };
    new Function('page', `with (page) { ${code} quit(${never}); }`)(page); return { live: on.has('live') || on.has('lit'), over: on.has('over'), tops: all.map(h => h.getBoundingClientRect().top), session };
  };
  assert.deepEqual(visit(0, [300, 5000]), { live: false, over: true, tops: [300, 2000], session: {} }); // at the top, nothing to do
  const reading = visit(4900, [300, 5000, 5900]); assert.equal(reading.tops[1], 100); assert.equal(reading.over, false); assert.equal(reading.live, false); // the heading stays 100 px from the top
  assert.equal(visit(4700, [300, 5000, 5900], { link: 1 }).tops[1], 88, 'still where the link led: the same section, where the link leads without the show');
  assert.equal(visit(5600, [300, 5000, 5900], { link: 1 }).tops[2], 300, 'read on since: that heading stays');
  assert.equal(visit(0, [300, 5000], { link: 1 }).tops[0], 300, 'not there yet: left alone');
  assert.deepEqual(Object.keys(visit(0, [300], { never: true }).session), ['still'], 'a device that can never fly the city is remembered');
});
test('a link to a section shows that section, not the top of the page first', async () => {
  for (const name of pages) {
    const html = read(name), code = holder(html), hash = '#contact', soon = () => { let come; return [new Promise(r => { come = r; }), () => { come(); return settle(); }]; };
    let [fonts, come] = soon(), one = visit(code, fonts, { hash }); await come(); assert.equal(one.sees(), 'no text yet', `${name}: the section isn't there yet`); one.wholePage(); assert.deepEqual([one.went, one.sees()], [['before the text shows'], 'own fonts'], name);
    [fonts, come] = soon(); one = visit(code, fonts, { hash }); one.wholePage(); assert.equal(one.sees(), 'no text yet', name); await come(); assert.deepEqual([one.went, one.sees()], [['before the text shows'], 'own fonts'], `${name}: the fonts came last`);
    // a second at most, whatever is missing by then
    [fonts, come] = soon(); one = visit(code, fonts, { hash }); one.wholePage(); one.timeUp(); assert.deepEqual([one.went, one.sees()], [['before the text shows'], 'system fonts'], `${name}: no fonts`);
    [fonts, come] = soon(); one = visit(code, fonts, { hash }); await come(); one.timeUp(); assert.equal(one.sees(), 'own fonts', `${name}: no section, but the fonts are fine`); one.wholePage(); assert.deepEqual(one.went, ['after it'], name);
    [fonts, come] = soon(); one = visit(code, fonts, { hash, scrolled: 300 }); await come(); one.timeUp(); one.wholePage(); assert.deepEqual(one.went, [], `${name}: somebody who already scrolls is left alone`);
    // no script holds up the end of the page, which is when browsers go to a section
    const scripts = [...html.matchAll(/<script\b[^>]*\bsrc=[^>]*>/g)].map(m => m[0]); assert.ok(scripts.length, name); assert.deepEqual(scripts.filter(x => !/ async /.test(x)), [], name);
  }
});
test('after a reload or going back, the old place is there from the start', async () => {
  const whole = 'link expect render #end'; // not painted before the whole page is there, in browsers that can do that
  for (const name of pages) {
    const html = read(name), code = holder(html), start = async more => { const one = visit(code, Promise.resolve(), more); await settle(); return one; };
    assert.match(html, /<footer class="foot" id="end">[\s\S]*<\/footer>\s*(<script[^>]*>[^<]*<\/script>\s*)*<\/body>/, `${name}: the footer is the end of the page`);
    for (const type of ['reload', 'back_forward']) {
      let one = await start({ type }); assert.deepEqual([one.sees(), one.paintsAfter()], ['own fonts', whole], `${name}: nothing is hidden, or the page would blink`); one.wholePage(); assert.deepEqual(one.went, [], name);
      // the browser would go to a link's section first and to the old place only later, so the link leaves the address until everything is there
      one = await start({ type, hash: '#contact' }); assert.deepEqual([one.location.hash, one.sees(), one.paintsAfter()], ['', 'own fonts', whole], name); one.wholePage(); assert.deepEqual(one.went, [], name); one.everything(); assert.equal(one.location.hash, '#contact', name);
      one = await start({ type, hash: '#contact' }); one.location.hash = '#about'; one.everything(); assert.equal(one.location.hash, '#about', `${name}: another link in the meantime`);
    }
    // some browsers find the old place late. So the page notes it when the reader leaves, and goes there itself as soon as it's complete
    const leave = async (scrolled, { when = 'pagehide', session = {}, ...more } = {}) => { (await start({ scrolled, session, ...more })).tell(when); return session; };
    for (const place of [undefined, 'here']) for (const when of ['pagehide', 'visibilitychange']) for (const type of ['reload', 'back_forward']) for (const hash of ['', '#contact']) { // phones may throw a page away without another word once it's hidden
      const session = await leave(1200, { when, place }), again = more => start({ type, hash, place, session, ...more }); let one = await again(); assert.deepEqual([one.sees(), one.paintsAfter(), one.went], ['own fonts', whole, []], `${name} ${type}: nothing is hidden, or the page would blink`); one.wholePage(); assert.deepEqual(one.went, ['1200 after it'], name);
      one = await again({ scrolled: 1200 }); one.wholePage(); assert.deepEqual(one.went, [], `${name}: the browser was quicker, or somebody already scrolls`);
      // an older browser paints before the whole page is there, so the text waits for its place
      one = await again({ holds: false }); assert.equal(one.sees(), 'no text yet', `${name} ${type}`); one.wholePage(); assert.deepEqual([one.went, one.sees()], [['1200 before the text shows'], 'own fonts'], `${name} ${type}`);
      one = await again({ holds: false }); one.timeUp(); assert.deepEqual([one.sees(), one.went], ['own fonts', []], `${name}: a second at most`); one.wholePage(); assert.deepEqual(one.went, ['1200 after it'], name);
      for (const holds of [true, false]) for (const nothing of [{}, await leave(0, { place }), new Proxy({}, { get() { throw new Error('storage is off'); } })]) { one = await again({ holds, session: nothing }); assert.equal(one.sees(), 'own fonts', `${name}: nowhere to go, nothing to wait for`); one.wholePage(); assert.deepEqual(one.went, [], name); }
      for (const over of [true, false]) assert.equal((await again({ over: !over, session: await leave(1200, { when, place, over }) })).clear(), over, `${name}: the header starts the way it was`);
    }
    // the same page twice in one tab, left at two places. Going back, each one is where it was
    const both = await leave(0, { place: 'first', over: true }); await leave(1200, { place: 'second', session: both });
    for (const holds of [true, false]) for (const [place, went, over] of [['first', 0, true], ['second', 1, false]]) { const one = await start({ type: 'back_forward', place, holds, session: both, over: !over }); one.wholePage(); assert.deepEqual([one.went.length, one.clear()], [went, over], `${name}: the ${place} visit`); }
    for (const holds of [true, false]) for (const over of [true, false]) { const one = await start({ holds, over, session: await leave(1200, { over: !over }) }); assert.deepEqual([one.sees(), one.clear()], ['own fonts', over], name); one.wholePage(); assert.deepEqual(one.went, [], `${name}: a new visit starts at the top`); }
    let one = await start({}); assert.equal(one.paintsAfter(), '', `${name}: a first visit paints as soon as it can`); one = await start({ hash: '#contact' }); assert.equal(one.paintsAfter(), whole, name); assert.equal(one.location.hash, '#contact', name); one.timeUp(); assert.equal(one.paintsAfter(), '', `${name}: a second at most`);
  }
});
test('a link to a section starts with the right header', () => {
  const code = /<script>([\s\S]*?)<\/script>/.exec(home)[1], css = read('assets/css/style.css'), show = home.slice(home.indexOf('<div class="show">'), home.indexOf('<section class="desk"')), links = new Set(pages.flatMap(n => [...read(n).matchAll(n === 'index.html' ? /href="#([\w-]+)"/g : /href="\.?\/#([\w-]+)"/g)].map(m => m[1])));
  const clear = (id, canFly, session = {}) => { // see-through or solid, before any other script runs
    const on = new Set(), root = { dataset: {}, classList: { add: (...c) => c.forEach(x => on.add(x)) } };
    new Function('document', 'location', 'window', 'matchMedia', 'navigator', 'localStorage', 'sessionStorage', code)({ documentElement: root, querySelector: () => ({}) }, { hash: id && `#${id}` }, canFly ? { WebGL2RenderingContext: 1 } : {}, () => ({ matches: false }), {}, {}, session); assert.equal(on.has('live'), canFly && !session.still, 'the show is only expected where it can run'); return on.has('over');
  };
  for (const canFly of [true, false]) { assert.equal(clear('', canFly), true); for (const id of links) assert.equal(clear(id, canFly), id === 'main' || canFly && show.includes(`id="${id}"`), `#${id} ${canFly ? 'with' : 'without'} the light show`); }
  for (const id of ['work', 'experience', 'recognition', 'about', 'contact']) assert.ok(links.has(id), id);
  assert.equal(clear('work', true, { still: 1 }), false); assert.equal(clear('', true, { still: 1 }), true); // a device that couldn't run it is only asked once per visit
  // the light show begins when the page is complete, and in its place. Before that, it would take a reload further down for the top and turn the header see-through
  const begin = read('assets/js/show.js').trimEnd().split(/\n(?=\S)/).slice(-2).join('\n'); for (const live of [true, false]) for (const readyState of ['loading', 'interactive']) {
    const did = [], told = {}, note = x => () => { did.push(x); return { catch: () => {} }; }; new Function('document', 'root', 'show', 'bench', 'start', 'quit', begin)({ readyState, addEventListener: (name, then) => { told[name] = then; } }, { classList: { contains: () => live } }, {}, {}, note('start'), note('quit'));
    assert.deepEqual(did, readyState === 'loading' ? [] : [live ? 'start' : 'quit']); told.DOMContentLoaded?.(); assert.deepEqual(did, [live ? 'start' : 'quit']);
  }
  // somebody jumps far past the show, with the menu for example: it stops once its stage is off the screen, so the header can't wait for the camera to arrive
  const stage = /\n {2}(let visible = true; new IntersectionObserver\([^\n]*?\.observe\(place\);)/.exec(read('assets/js/show.js'))[1]; for (const isIntersecting of [true, false]) {
    const did = []; new Function('IntersectionObserver', 'place', 'along', 'shell', 'wake', `let cur = 0; ${stage}`)(class { constructor(then) { this.then = then; } observe() { this.then([{ isIntersecting }]); } }, {}, () => 5, at => did.push(`header for ${at}`), () => did.push('goes on')); assert.deepEqual(did, [isIntersecting ? 'goes on' : 'header for 5']);
  }
  assert.match(css, /\.wait\.over \.city \{ visibility: visible; \}/); assert.doesNotMatch(css, /\.wait \.city/); // and no dusk picture on the way to another section
});
test('cards that are on screen when the timeline starts stay there', () => {
  const code = /\n {2}(all\.forEach\([^\n]*?;)[^\n]*\n {2}flow\.classList\.add\('is-wired'\)/.exec(read('assets/js/demos.js'))?.[1] ?? '', stop = top => { const on = []; return { on, getBoundingClientRect: () => ({ top }), classList: { toggle: (c, yes) => { if (yes) on.push(c); } } }; };
  const all = [-500, 100, 700, 900].map(stop); new Function('all', 'innerHeight', code)(all, 800); assert.deepEqual(all.map(s => s.on), [['is-here'], ['is-here'], ['is-here'], []]);
  assert.match(read('assets/css/style.css'), /\.is-wired :is\(\.is-on, \.is-here\) \.stop-c \{ opacity: 1; transform: none; \}/);
});
test('while the text waits, only the dusk picture shows', () => {
  // the page is hidden as a whole, and anything in it that asks to be visible would show on its own. inherit follows the page
  const asks = [...read('assets/css/style.css').matchAll(/([^{}]*)\{[^{}]*visibility: visible/g)].map(m => m[1].trim()); assert.deepEqual(asks, ['.wait.over .city']);
});
test("what a late script fills in isn't shown before that", () => {
  // the light on the timeline's wire has no place before the wire is drawn
  const css = read('assets/css/style.css'), js = read('assets/js/demos.js'); assert.match(css, /\.flow-x:not\(\.is-wired\) \.wire \{ display: none; \}/); assert.match(js, /flow = document\.querySelector\('\.flow-x'\)/); assert.match(js, /flow\.classList\.add\('is-wired'\); new ResizeObserver\(build\)\.observe\(flow\);/, 'and it is drawn before the next picture');
  // the contact form's question fits the topic that's already picked, so it doesn't change when the script comes. without scripts it fits every topic
  const html = read('index.html'), asks = new Function(`return ${/const ASK = (\{[^}]*\})/.exec(read('assets/js/main.js'))[1]}`)(), picked = /name="topic" value="([^"]+)" checked/.exec(html)[1], label = /<label for="f-message">(.*?)<\/label>/.exec(html)[1];
  assert.equal(label, `<span class="js-only">${asks[picked]}</span><noscript>Your message</noscript>`); assert.match(css, /html:not\(\.js\) :is\([^{]*, \.js-only\) \{ display: none; \}/);
});
test('the project scenes stand still when their script arrives', () => {
  const css = read('assets/css/style.css'), js = read('assets/js/show.js'), name = /\.live \.pick-in \{ top: var\((--[\w-]+), 0px\);/.exec(css)?.[1];
  assert.deepEqual([...css.matchAll(new RegExp(`[{;\\s](${name}:[^;}]*)`, 'g'))].map(m => m[1]), [], 'nothing else gives it a value, so 0px counts until the script sets it');
  // sticky with and without the show. If that changed when a device turns out not to run it, Chrome would count a jump on the first screen, though nobody sees one. This far up, the cards never stick
  assert.match(css, /\n\.pick-in \{ position: sticky; top: -999px; \}/); assert.deepEqual([...css.matchAll(/\.pick-in[^{}]*\{[^{}]*position: (\w+)/g)].map(m => m[1]), ['sticky']);
  // held upright, the words hang from the bottom of the screen, so space above them would only make a scene taller than the screen
  const upright = [...css.matchAll(/\.live \.pick-in \{([^}]*)\}/g)].slice(1).map(m => /padding(?:-block)?: (\S+)/.exec(m[1])[1]); assert.equal(upright.length, 2); assert.ok(upright.every(top => top === '0'), upright.join(', '));
  // held sideways, they're taller than the screen: 400 px here, and the script then stops them once their last line shows
  const code = `${/const keep = .*\n/.exec(js)?.[0]} let stops; ${/function lay\(\) \{[\s\S]*?\n\}/.exec(js)[0]}`; assert.match(js, /\n  keep\(lay\);/, 'the first time, while somebody may be reading');
  for (let into = 0; into <= 520; into += 20) { // how far into the scene somebody is. it starts 1,000 px down the page, and there's 148 px of page after the words
    let y = 1000 + into, pin = 0; const top = () => 1000 - y + Math.min(148, Math.max(0, y + pin - 1000)); // what position: sticky does
    const words = { style: { setProperty: (n, v) => { assert.equal(n, name); pin = parseFloat(v); } }, offsetHeight: 790 }, scene = { firstElementChild: words, offsetHeight: 938, getBoundingClientRect: () => ({ top: 1000 - y }) }, title = { offsetParent: {}, getBoundingClientRect: () => ({ top: top() + 84 }) }, before = top();
    new Function('page', `with (page) { ${code} keep(lay); }`)({ $$: () => [title], scenes: [scene], desk: scene, innerHeight: 390, get scrollY() { return y; }, scrollBy: (x, by) => { y += by; } });
    assert.equal(pin, -400); assert.ok(Math.abs(top() - before) < 9, `${into} px into the scene: ${before} to ${top()}`);
  }
});
