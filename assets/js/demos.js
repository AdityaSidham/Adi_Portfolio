// The demos. Native controls hold the state; the drawings follow them.
import { kit, UX, UZ } from './iso.js';
import { SCALE, CURL_REST, HANDLE, joints, figure, fingers, arm, tile, runner, clawAt, CRATE } from './models.js';
import { EXERCISES, newSet, step, angleAt, alerts, TRIP, book, hours } from './rules.js';

const still = matchMedia('(prefers-reduced-motion: reduce)');
const each = (name, fn) => document.querySelectorAll(`[data-demo="${name}"]`).forEach(el => fn(el, s => el.querySelector(s), s => [...el.querySelectorAll(s)]));
const put = (el, html) => { el.innerHTML = html; };
const ease = t => (t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
// Run draw(0 to 1) for ms, for as long as ok() holds. ok.held() stops the clock without ending it.
const tween = (ms, draw, ok) => new Promise(done => { let t0 = 0, was = 0; const f = now => { if (!ok()) return done(); t0 ||= now; if (ok.held?.()) t0 += now - (was || now); was = now; const t = Math.min(1, (now - t0) / ms); draw(t); t < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });
const wait = (ms, ok) => (ok ? tween(ms, () => {}, ok) : new Promise(r => setTimeout(r, ms)));

// Each demo plays itself once when it's first on screen, quietly for screen readers. Any touch or focus stops it, and its
// button pauses it or plays it again from the start.
function firstLook(el, play, at = .6, watch = el, reset = () => {}) {
  const btn = el.querySelector('[data-do=again]'), live = el.querySelector('[role=status]');
  if (still.matches) { btn?.remove(); return; }
  let run = null, fresh = true;
  const word = w => { if (btn) { btn.lastElementChild.textContent = w; btn.classList.toggle('is-on', w === 'Pause'); } };
  const hold = v => { run.held = v; el.classList.toggle('is-held', v); word(v ? 'Keep playing' : 'Pause'); };
  const stop = () => { fresh = false; if (!run) return; run = null; el.classList.remove('is-held'); live?.removeAttribute('aria-live'); word('Replay'); };
  const begin = async () => {
    fresh = false; const me = run = { held: false }; word('Pause'); live?.setAttribute('aria-live', 'off');
    const ok = Object.assign(() => run === me && !document.hidden, { held: () => me.held });
    await play(ok); if (run === me) stop();
  };
  for (const ev of ['pointerdown', 'focusin', 'keydown']) el.addEventListener(ev, e => { if (!btn?.contains(e.target)) stop(); });
  btn?.addEventListener('click', () => { if (run) return hold(!run.held); reset(); begin(); });
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); if (fresh) begin(); }, { threshold: at }).observe(watch);
}

const num = n => Math.round(n).toLocaleString('en-US');
const countUp = els => els.forEach(e => { if (!still.matches) tween(1100, t => { e.textContent = num(+e.dataset.up * (1 - (1 - t) ** 3)); }, () => true); });
// Once, when it comes on screen.
const onSeen = (el, fn, at = .5) => el && new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); fn(); } }, { threshold: at }).observe(el);

/* FitandFine: a phone with four screens. Scanning a label adds it to the day. */
each('phone', (el, $, $$) => {
  // USDA FoodData Central, SR Legacy 171688, apples, raw, with skin: one medium apple is 182 g
  const APPLE = { kcal: 95, c: 25, p: .5, f: .3, fib: 4.4, sug: 19 }, GOAL = 2000, ORDER = ['home', 'log', 'coach', 'stats'];
  const day = { kcal: 990, p: 69, c: 129, f: 22 }, seen = { ...day }, live = $('[role=status]'), tabs = $$('[role=tab]'), list = $('.tabs-x');
  const sheet = $('.sheet-s'), cam = $('.cam-v'), facts = $$('[data-f]'), [open, read, add, close] = ['open', 'read', 'add', 'close'].map(d => $(`[data-do="${d}"]`));
  let at = 0, scans = 0, snack = null, asks = 0;

  const paint = () => $$('[data-n]').forEach(n => { n.textContent = num(n.dataset.n === 'left' ? Math.max(0, GOAL - seen.kcal) : seen[n.dataset.n]); });
  const total = () => {
    $('[data-ring]').style.setProperty('--v', Math.min(1, day.kcal / GOAL)); $$('[data-bar]').forEach(b => b.style.setProperty('--v', Math.min(1, day[b.dataset.bar] / b.dataset.goal)));
    const from = { ...seen }; if (still.matches) { Object.assign(seen, day); return paint(); }
    tween(900, t => { for (const k in day) seen[k] = from[k] + (day[k] - from[k]) * ease(t); paint(); }, () => true);
  };
  const go = (key, focus) => {
    const n = ORDER.indexOf(key); if (n === at) return; at = n;
    tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === n); t.tabIndex = i === n ? 0 : -1; if (focus && i === n) t.focus(); });
    list.style.setProperty('--tx', n % 2); list.style.setProperty('--ty', n >> 1);
    $$('.view').forEach((v, i) => { v.classList.toggle('is-on', i === n); v.inert = i !== n; v.style.setProperty('--side', i < n ? -1 : 1); });
    $$('.nav-x span').forEach((s, i) => s.classList.toggle('is-on', i === n));
    if (key === 'stats') countUp($$('.view [data-up]'));
  };
  el.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
  list.addEventListener('keydown', e => {
    const to = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: 3 }[e.key];
    if (to !== undefined) { e.preventDefault(); go(ORDER[(to + 4) % 4], true); }
  });

  const show = (f, v) => { f.textContent = f.dataset.f === 'kcal' ? num(v) : `${(+v).toFixed(APPLE[f.dataset.f] % 1 ? 1 : 0)} g`; };
  const reset = () => { scans++; cam.dataset.state = 'ready'; facts.forEach(f => { f.textContent = ''; }); add.disabled = true; read.disabled = false; read.textContent = 'Read the nutrition values'; };
  // the brackets close in, a line passes over the apple twice, its outline is traced, then the numbers come up
  const scan = async () => {
    const id = ++scans; reset(); scans = id; read.disabled = true; read.textContent = 'Reading…'; live.textContent = 'Reading the nutrition values.';
    cam.dataset.state = 'scan'; await wait(still.matches ? 0 : 1500); if (id !== scans) return;
    cam.dataset.state = 'found'; facts.forEach(f => { if (still.matches) show(f, APPLE[f.dataset.f]); else tween(900, t => show(f, APPLE[f.dataset.f] * ease(t)), () => id === scans); });
    await wait(still.matches ? 0 : 900); if (id !== scans) return;
    add.disabled = false; read.disabled = false; read.textContent = 'Read it again'; live.textContent = 'One medium apple: 95 kcal, 25 g carbs, 0.5 g protein, 0.3 g fat, 4.4 g fiber, 19 g sugar.';
  };
  const lift = (up, mine) => { sheet.classList.toggle('is-up', up); sheet.inert = !up; open.inert = up; reset(); if (mine) (up ? read : open).focus({ preventScroll: true }); };
  const log = mine => {
    for (const k in day) day[k] += APPLE[k] - (snack ? snack[k] : 0);
    snack = APPLE; $('.meals .new')?.remove();
    const li = document.createElement('li'); li.className = 'new'; li.innerHTML = '<h4>Snack</h4><p><span>Apple</span><b>95 kcal</b></p><small>P 0.5, C 25, F 0.3</small>';
    $('.meals').append(li); lift(false, mine); open.textContent = 'Scan it again'; total(); live.textContent = `Logged 95 kcal. Today: ${num(day.kcal)} of 2,000.`;
  };
  open.addEventListener('click', () => lift(true, true)); read.addEventListener('click', scan); close.addEventListener('click', () => lift(false, true)); add.addEventListener('click', () => log(true));
  sheet.addEventListener('keydown', e => { if (e.key === 'Escape') lift(false, true); });

  const COACH = [
    ['Am I getting enough protein?', () => (day.p < 175 ? `Not yet. You've had ${num(day.p)} of 175 g today. A chicken and lentil bowl would add about 50 g.` : `Yes. You've had ${num(day.p)} g today, and your goal is 175.`)],
    ['How was my week?', () => 'You averaged 1,932 kcal a day, just under your 2,000 goal. Protein came to about 155 g a day, 20 g short.'],
    ["What's for dinner?", () => (snack ? `You had an apple, so you have ${num(Math.max(0, GOAL - day.kcal))} kcal left. A chicken and lentil bowl, about 620 kcal, would fit.` : 'Try a chicken and lentil bowl: about 620 kcal and 50 g of protein. That leaves 390 kcal for the night.')],
  ];
  $$('[data-ask]').forEach(b => b.addEventListener('click', async () => {
    const id = ++asks, [q, a] = COACH[b.dataset.ask], me = $('[data-q-out]'), ai = $('[data-a-out]');
    const pop = p => { p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); };
    me.textContent = q; pop(me); ai.innerHTML = '<span class="dots"><i></i><i></i><i></i></span>'; pop(ai);
    await wait(still.matches ? 0 : 900); if (id !== asks) return;
    live.textContent = ai.textContent = a(); pop(ai);
  }));

  onSeen($('.phone-x'), () => el.classList.add('is-live'), .35);
  // the tour: read the apple, log it, watch the day add up
  firstLook(el, async ok => { for (const [ms, act] of [[1700, () => go('log')], [900, () => lift(true)], [800, () => scan()], [3300, () => log()], [1900, () => go('home')]]) { await wait(ms, ok); if (!ok()) return; act(); } }, .55, $('.phone-x'), () => { scans++; lift(false); go('home'); });
});

/* FitForm's 2024 prototype: count a rep with two fixed angles */
each('reps', (el, $) => {
  const svg = $('svg'), g = $('[data-part=figure]'), handle = $('.handle'), range = $('[type=range]'), slideText = $('.slide').firstChild, say = $('.say');
  const out = n => $(`[data-out="${n}"]`), k = kit(SCALE.figure);
  const JOB = { curl: ['Move the forearm ', 'Drag the wrist or use the slider.'], press: ['Move the arm ', 'Drag the elbow or use the slider.'], squat: ['Bend the knees ', 'Drag the hip or use the slider.'] };
  let ex = 'curl', set = newSet(), best = null;
  const draw = a => {
    put(g, figure(k, { ex, angle: a }));
    const j = joints(ex, a)[HANDLE[ex]], [x, y] = k.at(j[0], ex === 'squat' ? 1.8 : 2.5, j[1]);
    handle.setAttribute('cx', x.toFixed(2)); handle.setAttribute('cy', y.toFixed(2));
    out('angle').textContent = `${Math.round(a)}°`;
    range.setAttribute('aria-valuetext', `${Math.round(a)} degrees`);
  };
  const move = a => {
    const e = EXERCISES[ex], before = set.reps, wasArmed = set.stage === e.stages[0];
    a = Math.min(e.max, Math.max(e.min, a));
    set = step(set, ex, a); draw(a);
    const armed = e.ready(a);
    if (set.reps > before) { const r = out('reps'); r.classList.remove('hit'); void r.offsetWidth; r.classList.add('hit'); say.textContent = ex === 'squat' && a > 105 ? `It counted at ${Math.round(a)}°, long before the bottom.` : set.reps === 1 ? '1 rep. That was the full range.' : `${set.reps} reps.`; best = null; }
    else if (wasArmed && !armed) best = Math.max(best || 0, Math.abs(a - e.start));
    else if (armed && best > 45) { say.textContent = "That was a half rep. It doesn't count."; best = null; }
    else if (armed) best = null;
    out('reps').textContent = set.reps;
    return a;
  };
  const pick = v => {
    ex = v; set = newSet(); best = null;
    const e = EXERCISES[ex], a = ex === 'curl' ? CURL_REST : e.start;
    range.min = e.min; range.max = e.max; range.value = a;
    slideText.textContent = JOB[ex][0]; say.textContent = JOB[ex][1];
    out('joint').textContent = e.joint[0].toUpperCase() + e.joint.slice(1);
    move(a);
  };
  el.addEventListener('change', e => { if (e.target.name === 'exercise') pick(e.target.value); });
  range.addEventListener('input', () => move(+range.value));
  // dragging: turn the pointer into a joint angle
  const angleFrom = e => {
    const m = svg.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m), [ox, oy] = k.at(0, ex === 'squat' ? 1.8 : 2.5, 0);
    const x = (p.x - ox) / (UX[0] * k.scale), q = [x, (x * UX[1] * k.scale - (p.y - oy)) / (UZ * k.scale)], j = joints(ex, +range.value);
    if (ex === 'curl') return q[0] < j.elbow[0] - .4 ? (q[1] > j.elbow[1] ? 20 : 175) : angleAt(j.shoulder, j.elbow, q);
    if (ex === 'press') return q[0] < j.shoulder[0] ? (q[1] > j.shoulder[1] ? 178 : 60) : angleAt(j.hip, j.shoulder, q);
    let a = 60; // squat: the angle whose hip height is nearest the pointer
    for (let t = 60, d = 1e9; t <= 178; t++) { const h = Math.abs(joints('squat', t).hip[1] - q[1]); if (h < d) { d = h; a = t; } }
    return a;
  };
  handle.addEventListener('pointerdown', e => { handle.setPointerCapture(e.pointerId); handle.classList.add('is-held'); e.preventDefault(); });
  handle.addEventListener('pointermove', e => { if (handle.hasPointerCapture(e.pointerId)) range.value = move(angleFrom(e)); });
  ['pointerup', 'pointercancel'].forEach(t => handle.addEventListener(t, () => handle.classList.remove('is-held')));
  pick((el.querySelector('[name=exercise]:checked') || { value: 'curl' }).value);
  // one full curl, then a half one, to show the difference
  firstLook(el, async ok => { if (ex !== 'curl') return; for (const low of [24, 78]) { await wait(450, ok); await tween(low < 30 ? 1900 : 1500, t => { const a = CURL_REST - (CURL_REST - low) * ease(1 - Math.abs(2 * t - 1)); range.value = move(a); }, ok); } }, .6, el, () => { $('[name=exercise][value=curl]').checked = true; pick('curl'); });
});

/* FitForm: the app itself, in a frame. The button is a link, so where there's no room for the app, and without this script, it opens the app instead. */
each('app', (el, $) => {
  const screen = $('.app-screen'), play = $('.app-play'), word = $('.app-go b'), stop = $('[data-do=stop]'), say = $('[role=status]'), roomy = matchMedia('(min-width: 761px) and (min-height: 480px)');
  let frame = null, seen = false, away = 0;
  const end = (why, mine) => {
    if (!frame) return;
    clearTimeout(away); frame.remove(); frame = null; el.classList.remove('is-on'); stop.hidden = true; play.inert = false; word.textContent = 'Play the demo'; say.textContent = why;
    if (mine) play.focus({ preventScroll: true });
  };
  // nobody should have to listen to the coach while they read on
  const left = () => { clearTimeout(away); if (frame && !seen) away = setTimeout(end, 5000, 'It stopped when you scrolled away. Press play to watch it again.'); };
  const begin = () => {
    if (!frame) {
      const mine = frame = Object.assign(document.createElement('iframe'), { src: play.href, title: 'The FitForm demo', allow: 'camera; autoplay; fullscreen; screen-wake-lock' });
      let loads = 0;
      mine.addEventListener('load', () => {
        if (mine !== frame) return;
        if (loads++) return end('That link leaves the app, and other sites can\'t open here. Press play to watch it again.'); // the browser would show an empty frame
        el.classList.add('is-on'); say.textContent = 'The demo starts by itself, and stops when you scroll away.';
      });
      screen.append(mine); stop.hidden = false; play.inert = true; word.textContent = 'Loading'; say.textContent = 'Loading the app.';
    }
    el.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'nearest' }); frame.focus({ preventScroll: true }); left();
  };
  stop.addEventListener('click', () => end('Stopped. Press play to watch it again.', true));
  document.querySelectorAll('[data-play]').forEach(a => a.addEventListener('click', e => { if (roomy.matches && !(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)) { e.preventDefault(); begin(); } }));
  new IntersectionObserver(es => { seen = es.at(-1).intersectionRatio >= .25; left(); }, { threshold: [0, .25] }).observe(screen);
});

/* Chat-DB: ask a question, watch the query get written, then the answer */
each('query', (el, $, $$) => {
  let turn = 0;
  const write = async (box, ok = () => true) => {
    const pre = box.querySelector('pre'), sql = pre.dataset.sql ||= pre.textContent, id = ++turn;
    if (still.matches) return;
    const on = document.createElement('span'), rest = document.createElement('span'); rest.className = 'unwritten'; rest.textContent = sql; pre.replaceChildren(on, rest);
    box.classList.add('is-asking'); let n = -1;
    await tween(Math.min(1300, sql.length * 8), t => { const m = Math.round(sql.length * t); if (m !== n) { n = m; on.textContent = sql.slice(0, m); rest.textContent = sql.slice(m); } }, Object.assign(() => ok() && id === turn, { held: ok.held }));
    pre.textContent = sql; box.classList.remove('is-asking');
  };
  $$('[data-q]').forEach(b => b.addEventListener('click', () => {
    $$('[data-q]').forEach(o => o.setAttribute('aria-pressed', o === b));
    $$('[data-a]').forEach(a => { a.hidden = a.dataset.a !== b.dataset.q; if (!a.hidden) write(a); });
  }));
  firstLook(el, ok => write($('[data-a]:not([hidden])'), ok), .5);
});

/* The scheduling portal: pick shifts, and each pick is checked before it's added */
each('shifts', (el, $, $$) => {
  const say = $('.say'), out = n => $(`[data-out="${n}"]`), picks = $$('[data-shift]'), loose = $('[name=touching]'), who = JSON.parse($('[type="application/json"]').textContent);
  const at = h => `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`, span = s => `${s.day} ${at(s.from)} to ${at(s.to)}`, shift = b => { const [day, from, to] = b.dataset.shift.split(' '); return { day, from: +from, to: +to }; };
  let name = $('[name=who]:checked').value, mine = [];
  const paint = () => {
    picks.forEach(b => b.setAttribute('aria-pressed', mine.some(m => m.id === b.dataset.shift))); out('hours').textContent = hours(mine); out('count').textContent = mine.length;
    out('free').textContent = who[name].map(span).join(', ');
  };
  const press = b => {
    const s = { ...shift(b), id: b.dataset.shift }; picks.forEach(p => p.classList.remove('no'));
    if (mine.some(m => m.id === s.id)) { mine = mine.filter(m => m.id !== s.id); say.textContent = `Removed ${span(s)}.`; return paint(); }
    const r = book(s, who[name], mine, loose.checked);
    if (r.ok) { mine.push(s); const next = mine.find(m => m !== s && m.day === s.day && (m.to === s.from || s.to === m.from)); say.textContent = next ? `Booked ${span(s)}. Back to back with ${span(next)}, and that's allowed.` : `Booked ${span(s)}.`; }
    else { void b.offsetWidth; b.classList.add('no'); const touch = r.why === 'overlap' && (r.other.to === s.from || s.to === r.other.from); say.textContent = r.why === 'away' ? `${name} isn't available for all of ${span(s)}.` : touch ? `Refused, but it shouldn't be. ${span(s)} only touches ${span(r.other)}.` : `Overlaps ${span(r.other)}. Not booked.`; }
    paint();
  };
  const clear = () => { mine = []; picks.forEach(p => p.classList.remove('no')); say.textContent = 'Pick a shift.'; paint(); };
  picks.forEach(b => b.addEventListener('click', () => press(b)));
  el.addEventListener('change', e => { if (e.target.name === 'who') { name = e.target.value; clear(); } if (e.target === loose) { clear(); say.textContent = loose.checked ? 'Now book two shifts that touch, like Mon 9am and Mon 12pm.' : 'Pick a shift.'; } });
  clear();
  firstLook(el, async ok => { for (const i of [0, 2, 1]) { await wait(1500, ok); if (!ok()) return; press(picks[i]); } await wait(2600, ok); }, .5, el, () => { loose.checked = false; clear(); });
});

/* Chat-DB: a small copy of the sample database you can query. The engine loads on the first run. */
each('sql', (el, $, $$) => {
  const run = $('[data-do=run]'), box = $('textarea'), say = $('[role=status]'), out = $('.sql-out');
  const go = async () => {
    run.disabled = true; say.textContent = 'Loading the database…';
    try { const { query } = await import('./sql-demo.js'); const r = await query(box.value); say.textContent = r.text; out.replaceChildren(...(r.table ? [r.table] : [])); }
    catch (e) { out.replaceChildren(); say.textContent = e.name === 'Load' ? "The database didn't load. Check your connection and run it again." : `The database refused that: ${e.message}`; }
    run.disabled = false;
  };
  run.addEventListener('click', go);
  box.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); if (!run.disabled) go(); } });
  $$('[data-sql]').forEach(b => b.addEventListener('click', () => { box.value = b.dataset.sql; go(); }));
});

/* SafeSense: light a match */
each('house', (el, $) => {
  const art = $('svg'), btn = $('[data-do=match]'), down = $('[name=wifi]'), say = $('.say'), lcd = $('.lcd-text');
  let lit = false, raf = 0;
  const paint = v => {
    const a = alerts(v, !down.checked);
    art.classList.toggle('is-alarm', a.buzzer); art.classList.toggle('has-sms', a.sms); art.classList.toggle('has-wifi', a.wifi);
    lcd.textContent = a.lcd ? 'Fire!' : v > 130 ? `Smoke ${v}` : 'All clear';
    return a;
  };
  const tell = a => { say.textContent = a.wifi ? 'Buzzer on. Text sent. Wi-Fi alert sent.' : 'Buzzer on. Text sent. No Wi-Fi alert, but the text got through.'; };
  const strike = () => {
    lit = !lit; cancelAnimationFrame(raf);
    btn.firstElementChild.textContent = lit ? 'Put it out' : 'Light a match';
    if (!lit) { paint(0); say.textContent = 'All clear.'; return; }
    say.textContent = `Smoke is rising. The alarm trips at ${TRIP}.`;
    let t0 = 0;
    const tick = now => {
      t0 ||= now;
      const t = still.matches ? 1 : Math.min(1, (now - t0) / 1500), a = paint(Math.round(120 + 580 * t));
      if (a.buzzer && !/^Buzzer/.test(say.textContent)) tell(a);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  };
  btn.addEventListener('click', strike);
  firstLook(el, async ok => { await wait(300, ok); if (!ok()) return; strike(); await wait(4200, ok); if (ok() && lit) strike(); }, .6, el, () => { if (lit) strike(); });
  down.addEventListener('change', () => { if (art.classList.contains('is-alarm')) tell(paint(700)); });
});

/* Face and Hand: fingers to LEDs */
each('hand', (el, $, $$) => {
  const k = kit(SCALE.hand), g = $('[data-part=fingers]'), leds = $$('.led');
  const show = n => { put(g, fingers(k, n, 9, 0)); leds.forEach((l, i) => l.classList.toggle('on', i < n)); };
  el.addEventListener('change', e => show(+e.target.value));
  show(+$(':checked').value);
  firstLook(el, async ok => { for (const n of [0, 1, 2, 3, 4, 5, 3]) { await wait(n ? 420 : 900, ok); if (!ok()) return; $$('input').forEach(i => { i.checked = +i.value === n; }); show(n); } });
});

/* Robotic arm: tilt to move */
each('arm', (el, $) => {
  const k = kit(SCALE.arm), a = $('[data-part=arm]'), t = $('[data-part=tile]'), pitch = $('[name=pitch]'), roll = $('[name=roll]'), grip = $('[data-do=grip]'), say = $('.say');
  const now = { pitch: 0, roll: 0, grip: 0 }, want = { ...now }, REST = CRATE / 2;
  const spot = clawAt({ roll: 30, pitch: 45 }), box = { at: [...clawAt({ roll: -30, pitch: 45 }).slice(0, 2), REST], held: false, off: [0, 0, 0], v: 0, fell: 0 };
  let raf = 0, last = 0;
  const tell = s => { say.textContent = s; };
  const draw = () => { put(a, arm(k, now, box)); put(t, tile(k, want)); };
  const landed = () => { box.v = 0; tell(Math.hypot(box.at[0] - spot[0], box.at[1] - spot[1]) < 1.6 ? 'On the square.' : box.fell > 4 ? 'Dropped.' : 'Put down.'); };
  const tick = ts => {
    const dt = last ? Math.min(50, ts - last) : 16, f = still.matches ? 1 : 1 - Math.exp(-dt / 60);
    last = ts;
    let far = 0;
    for (const n in now) { now[n] += (want[n] - now[n]) * f; far = Math.max(far, Math.abs(want[n] - now[n]) * (n === 'grip' ? 40 : 1)); }
    if (box.held) { box.off = box.off.map(v => v * (1 - f)); box.at = clawAt(now).map((v, i) => v + box.off[i]); far = Math.max(far, Math.hypot(...box.off) * 10); }
    else if (box.at[2] > REST) { // falling
      box.v += .0004 * dt; box.at[2] = still.matches ? REST : Math.max(REST, box.at[2] - box.v * dt); far = 1;
      if (box.at[2] === REST) landed();
    }
    if (far < .2) { Object.assign(now, want); if (box.held) { box.off = [0, 0, 0]; box.at = clawAt(now); } raf = last = 0; draw(); return; }
    draw(); raf = requestAnimationFrame(tick);
  };
  const go = () => { want.pitch = +pitch.value; want.roll = +roll.value; raf ||= requestAnimationFrame(tick); };
  // Closing on the box picks it up; opening lets it go, and it drops straight down.
  const hold = on => {
    want.grip = on ? 1 : 0; grip.textContent = on ? 'Open grip' : 'Close grip';
    const c = clawAt(want);
    if (on && !box.held) {
      if (box.at[2] <= REST + .01 && Math.hypot(c[0] - box.at[0], c[1] - box.at[1]) < 1.8 && c[2] - box.at[2] < 1.3) {
        box.held = true; const n = clawAt(now); box.off = box.at.map((v, i) => v - n[i]); tell('Got it. Swing it over and open the grip.');
      } else tell('Nothing to grab. Tilt all the way forward with the claw over the box.');
    } else if (!on && box.held) {
      box.held = false; box.v = 0; box.fell = box.at[2] - REST;
      if (box.fell < .05) { box.at[2] = REST; landed(); }
    }
    go();
  };
  [pitch, roll].forEach(r => r.addEventListener('input', go));
  grip.addEventListener('click', () => hold(!want.grip));
  // dragging the tile moves both sliders
  t.classList.add('grab');
  let from = null;
  t.addEventListener('pointerdown', e => { from = [e.clientX, e.clientY, +roll.value, +pitch.value]; t.setPointerCapture(e.pointerId); e.preventDefault(); });
  t.addEventListener('pointermove', e => { if (!from || !t.hasPointerCapture(e.pointerId)) return; roll.value = from[2] + (e.clientX - from[0]) * .8; pitch.value = from[3] + (e.clientY - from[1]) * .8; go(); });
  ['pointerup', 'pointercancel'].forEach(n => t.addEventListener(n, () => { from = null; }));
  go();
  // On first look it carries the box to the square, then hands over.
  firstLook(el, async ok => {
    const to = (ms, p, r) => { const p0 = +pitch.value, r0 = +roll.value; return tween(ms, x => { const e = ease(x); pitch.value = p0 + (p - p0) * e; roll.value = r0 + (r - r0) * e; go(); }, ok); };
    await wait(700, ok); await to(900, 10, -30); await to(650, 45, -30); if (!ok()) return; hold(true); await wait(450, ok);
    await to(650, 4, -30); await to(1100, 4, 30); await to(650, 45, 30); if (!ok()) return; hold(false); await wait(500, ok);
    await to(900, 0, 0); if (ok()) tell('Your turn. Tilt forward to lower the claw.');
  }, .6, el, () => { const at = [...clawAt({ roll: -30, pitch: 45 }).slice(0, 2), REST]; Object.assign(box, { at, held: false, off: [0, 0, 0], v: 0, fell: 0 }); want.grip = 0; grip.textContent = 'Close grip'; pitch.value = roll.value = 0; go(); });
});

/* Training: pick a distance and it gets run, past a skyline that scrolls by */
each('run', (el, $, $$) => {
  const road = $('.road'), man = $('[data-part=runner]'), km = $('[data-out=km]'), bar = $('.run-bar i'), picks = $$('[data-km]'), layers = $$('.sky-line');
  let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  layers.forEach((g, n) => { // two copies of 1600 units, so the loop has no seam
    let d = '', lit = '';
    for (let x = 0; x < 1580;) { const w = (n ? 46 : 26) + rnd() * 44, core = n ? 1 : 1 + 2.1 * Math.exp(-(((x - 900) / 230) ** 2)), h = ((n ? 22 : 40) + rnd() * (n ? 34 : 46)) * core; d += `M${x | 0} 200V${200 - h | 0}h${w | 0}V200z`; for (let y = 200 - h + 7; y < 186; y += 9) for (let q = x + 5; q < x + w - 6; q += 8) if (rnd() < .3) lit += `M${q | 0} ${y | 0}h3v4h-3z`; x += w + (n ? rnd() * 60 : 2); }
    g.innerHTML = [0, 1600].map(x => `<g transform="translate(${x})"><path class="sky-b" d="${d}"/><path class="sky-w" d="${lit}"/></g>`).join('');
  });
  let held = null, phase = 1.1, at = 0, goal = 0, from = 0, t0 = 0, ms = 0, speed = 0, x = 0, raf = 0, last = 0, seen = false;
  const paint = () => { put(man, runner(phase, speed)); km.textContent = at.toFixed(1); bar.style.transform = `scaleX(${at / 30})`; layers.forEach((g, n) => { g.style.transform = `translate3d(${-((x * (n ? .62 : .24)) % 1600)}px,0,0)`; }); road.style.transform = `translate3d(${-(x % 120)}px,0,0)`; };
  const tick = now => {
    const dt = held?.() ? 0 : last ? Math.min(50, now - last) : 16; last = now; raf = 0;
    const t = ms ? Math.min(1, (t0 += dt) / ms) : 1, want = t < 1 ? 1 : 0; at = from + (goal - from) * (t < 1 ? t * t * (3 - 2 * t) : 1);
    speed += (want - speed) * (1 - Math.exp(-dt / 260)); if (speed < .02 && !want) speed = 0;
    phase += dt * .0155 * (.35 + .65 * speed) * (speed ? 1 : 0); x += dt * .42 * speed; paint();
    if (seen && (speed || want)) raf = requestAnimationFrame(tick); else last = 0;
  };
  const run = b => { picks.forEach(o => o.setAttribute('aria-pressed', o === b)); goal = +b.dataset.km; if (still.matches) { at = goal; return paint(); } from = 0; t0 = 0; ms = 2600 + goal * 150; raf ||= requestAnimationFrame(tick); };
  picks.forEach(b => b.addEventListener('click', () => run(b)));
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && ms && (speed || t0 < ms)) raf ||= requestAnimationFrame(tick); }).observe(el);
  if (still.matches) run(picks[3]); else { paint(); firstLook(el, async ok => { held = ok.held; run(picks[3]); await tween(ms, () => {}, ok); held = null; }, .6, $('.track'), () => {}); }
});

/* Work and study: a wire through every stop. The light follows your scroll. */
const flow = document.querySelector('.flow-x');
if (flow) {
  const [base, lit] = flow.querySelectorAll('path'), beads = flow.querySelectorAll('circle'), all = [...flow.querySelectorAll('.stop')]; let stops = all;
  let road = [], marks = [], total = 0, now = 0, raf = 0, last = 0;
  const build = () => {
    stops = all.filter(s => s.offsetParent); const box = flow.getBoundingClientRect(), pts = stops.map(s => { const n = s.querySelector('.node'); return [n.offsetLeft + n.offsetWidth / 2, n.offsetTop + n.offsetHeight / 2]; });
    const first = [(pts[0][0] + pts[1][0]) / 2, -18], d = [`M${first}`]; marks = []; let a = first;
    for (const b of [...pts, [first[0], box.height]]) { const m = (a[1] + b[1]) / 2; d.push(`C${a[0]} ${m} ${b[0]} ${m} ${b}`); base.setAttribute('d', d.join('')); marks.push(base.getTotalLength()); a = b; }
    total = marks.pop(); lit.setAttribute('d', d.join('')); lit.style.strokeDasharray = `${total} ${total + 20}`;
    road = []; for (let l = 0; l <= total; l += 8) { const p = base.getPointAtLength(l); road.push([p.x, p.y]); }
    paint(); wake();
  };
  const paint = () => {
    lit.style.strokeDashoffset = total - now; const [x, y] = road[Math.min(road.length - 1, Math.round(now / 8))];
    beads.forEach(b => b.setAttribute('transform', `translate(${x} ${y})`)); stops.forEach((s, i) => { if (now >= marks[i] - 6) s.classList.add('is-on'); });
  };
  const goal = () => { const y = innerHeight * .7 - flow.getBoundingClientRect().top; if (still.matches) return total; let lo = 0, hi = road.length; while (lo < hi) { const m = (lo + hi) >> 1; if (road[m][1] < y) lo = m + 1; else hi = m; } return lo >= road.length ? total : lo * 8; };
  const tick = t => { const to = goal(), dt = last ? Math.min(50, t - last) : 16; last = t; now += (to - now) * (still.matches ? 1 : 1 - Math.exp(-dt / 130)); if (Math.abs(to - now) < .6) { now = to; raf = last = 0; } else raf = requestAnimationFrame(tick); paint(); };
  const wake = () => { raf ||= requestAnimationFrame(tick); };
  all.forEach(s => s.classList.toggle('is-here', s.getBoundingClientRect().top < innerHeight)); // cards slide in as the light gets to them, but one that's already on screen stays
  flow.classList.add('is-wired'); new ResizeObserver(build).observe(flow);
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { addEventListener('scroll', wake, { passive: true }); } else removeEventListener('scroll', wake); wake(); }, { rootMargin: '200px' }).observe(flow);
}

/* Contact: the lamp comes on, then leans toward the field you're in */
const letter = document.querySelector('.letter');
if (letter) {
  onSeen(letter, () => letter.classList.add('is-lit'), .3);
  letter.addEventListener('focusin', e => letter.style.setProperty('--lean', { name: '2.4deg', email: '-2.4deg' }[e.target.name] || '0deg'));
}
