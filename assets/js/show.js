// The show: scrolling flies one camera from Griffith Park to the workbench, and a swarm of lights builds each project on the way.
// The page works without any of this. It starts as a still picture, and this only takes over once the city is ready to draw.
import { showOff } from './bench.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const show = $('.show'), place = $('.city'), desk = $('.desk'), bench = $('.bench'), scenes = $$('.pick'), marks = $('.marks'), opening = $('.hero'), hold = $('.hold');
const LAST = scenes.length + 1; // stop 0 is the opening, then one per project, and the last is the workbench

// the models take a turn when the bench is first on screen
let landed = false;
if (bench) { const watch = new IntersectionObserver(e => { if (e[0].isIntersecting && (landed || !root.classList.contains('live'))) { watch.disconnect(); showOff(); } }, { threshold: [.3, .6] }); watch.observe(bench); }

// f changes the page, and whatever somebody is already reading stays where it is on their screen
const keep = f => { const y = h => h.getBoundingClientRect().top, read = scrollY > 0 && $$('main :is(h1, h2, h3)').filter(h => h.offsetParent && y(h) < innerHeight * .6).pop(), was = read && y(read); f(); for (let i = 0; read && i < 9 && Math.abs(y(read) - was) > .5; i++) scrollBy(0, y(read) - was); }; // once is enough, except for words that stand still while the page scrolls

// No show on this device: back to the still picture and the cards, which makes the page thousands of pixels shorter.
// never: this device can't run it at all, so the other pages of this visit don't try again (.build/opening.js reads it).
const quit = never => {
  if (never) try { sessionStorage.still = 1; } catch { /* storage is off, so the next page asks again */ }
  const at = scrollY, to = at > 0 ? document.getElementById(location.hash.slice(1)) : null; to?.scrollIntoView(); const there = to && Math.abs(scrollY - at) < 2; if (to && !there) scrollTo(0, at); // still exactly where a link led?
  keep(() => root.classList.remove('live', 'lit')); if (there) to.scrollIntoView();
  if (opening) root.classList.toggle('over', opening.getBoundingClientRect().bottom > 92); // the header is see-through over the opening only. main.js takes over from here
};
/* ---------- where each stop is on the page, and how far along the visitor is ---------- */
let stops = [], running = false;
function lay() {
  const y = el => el.getBoundingClientRect().top + scrollY, H = innerHeight;
  scenes.forEach(s => { const inner = s.firstElementChild; inner.style.setProperty('--pin', Math.min(0, H - inner.offsetHeight) + 'px'); }); // words taller than the screen stop once their last line shows
  stops = [0, ...scenes.map(s => y(s) + s.offsetHeight - H * 1.19), y(desk)];
}
// 0 to 5, resting at each stop
function along() {
  const y = scrollY, H = innerHeight; let i = 0; while (i < LAST - 1 && y > stops[i + 1]) i++;
  const a = stops[i] + H * (i ? .16 : .04), b = stops[i + 1] - (i + 1 < LAST ? H * .20 : 1); return i + clamp((y - a) / Math.max(1, b - a));
}

async function start() {
  const canvas = document.createElement('canvas'), small = innerWidth < 700; canvas.setAttribute('aria-hidden', 'true');
  // Asked for early, because the answer decides the layout: without a real GPU the page goes back to the still picture and cards
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true }), info = gl?.getExtension('WEBGL_debug_renderer_info');
  if (!gl || /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))) { gl?.getExtension('WEBGL_lose_context')?.loseContext(); return quit(true); } // no graphics card: the processor would have to draw it all
  keep(lay); shell(along());
  addEventListener('scroll', () => { if (!running) shell(along()); }, { passive: true }); addEventListener('resize', () => { lay(); if (!running) shell(along()); });
  if (document.readyState !== 'complete') await new Promise(r => addEventListener('load', r, { once: true }));
  await new Promise(r => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 900 }) : setTimeout(r, 200)));

  const at = f => import(new URL(f + new URL(import.meta.url).search, import.meta.url)), form = { narrow: innerWidth < innerHeight, small };
  const [{ createCity, STATION }, { makeLights }] = await Promise.all([at('./city.js'), at('./lights.js')]);
  place.append(canvas);
  const city = await createCity(canvas, { ...form, bench, geo: build(form), lights: makeLights(form) });
  if (!city) { canvas.remove(); return quit(true); }

  /* ---------- the picture's size, and slower GPUs ---------- */
  let scale = 1, tired = false; const slow = [];
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2), fit = Math.min(1, Math.sqrt((small ? 1.5e6 : 3.2e6) / (w * h * dpr * dpr))); city.resize(Math.round(w * dpr * fit * scale), Math.round(h * dpr * fit * scale)); };
  const measure = () => { lay(); size(); city.measure(desk); };
  let before = 0, was = 1, skip = 10, settled = false, heavy = 0;
  const pace = dt => { // twenty frames at a time: too slow means fewer pixels, and if that changes nothing, the browser itself is holding the frame rate down (Low Power Mode does), so the sharp picture comes back
    if (dt > 110 && !settled && ++heavy > 5) { heavy = 0; if (scale > .5) { scale = .5; size(); } else tired = settled = true; return; } // far too slow: don't wait for twenty frames
    if (settled || skip-- > 0 || slow.push(dt) < 20) return; const mid = slow.sort((a, b) => a - b)[10]; slow.length = 0;
    if (before && mid > before * .92 && mid < 45) { scale = was; settled = true; size(); } else if (mid > 23 && scale > .45) { before = mid; was = scale; scale *= .75; skip = 6; size(); } else if (mid > 55) tired = settled = true; else before = 0;
  };

  /* ---------- the pointer: the lights part round it, and a press sets them off ---------- */
  const trail = new Float32Array(40), burst = [0, 0, 9, 0]; let px = 0, py = 0, nx = 0, ny = 0, lx = 9, ly = 9, slot = 0;
  const inShow = () => cur < LAST - .5;
  const ndc = e => { const b = canvas.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2]; };
  addEventListener('pointermove', e => {
    if (!inShow()) return; const [x, y] = ndc(e); if (e.pointerType === 'mouse') { px = x; py = y; }
    const d = Math.hypot((x - lx) * innerWidth / innerHeight, y - ly); if (d > .035) { trail.set([x, y, Math.min(.16, .05 + d * .35), 0], slot * 4); slot = (slot + 1) % 10; lx = x; ly = y; } wake();
  }, { passive: true });
  show.addEventListener('click', e => { if (e.target.closest('a, button') || !inShow() || getSelection()?.toString()) return; const [x, y] = ndc(e); burst.splice(0, 4, x, y, 0, 1); wake(); });

  // tabbing to a project brings its whole scene into place
  show.addEventListener('focusin', e => { const i = scenes.indexOf(e.target.closest('.pick')), k = i >= 0 ? i + 1 : opening.contains(e.target) ? 0 : -1; if (k < 0 || !e.target.matches(':focus-visible')) return; requestAnimationFrame(() => { if (Math.abs(scrollY - stops[k]) > innerHeight * .12) scrollTo({ top: stops[k], behavior: 'instant' }); }); });

  /* ---------- pause ---------- */
  let held = false; try { held = sessionStorage.held === '1'; } catch {}
  const paint = () => { hold.setAttribute('aria-pressed', held); hold.lastElementChild.textContent = held ? 'Play' : 'Pause'; hold.setAttribute('aria-label', held ? 'Play the light show' : 'Pause the light show'); };
  hold.addEventListener('click', () => { held = !held; try { sessionStorage.held = held ? '1' : ''; } catch {} paint(); wake(); }); paint();

  // pointing at a project's name on the first screen calls up its lights
  let peek = 0, peeked = 0, peekM = 0;
  marks.querySelectorAll('a[href^="#scene"]').forEach((a, i) => { const on = () => { if (cur < .02) { peek = i + 1; wake(); } }, off = () => { peek = 0; wake(); }; a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') on(); }); a.addEventListener('pointerleave', off); a.addEventListener('focus', on); a.addEventListener('blur', off); });

  /* ---------- every frame ---------- */
  let cur = along(), lag = cur, t = 0, last = 0, rise = cur > .5 ? 1 : 0, riseLag = rise, dirty = 0, raf = 0, gone = false; const clock = new Array(8).fill(0), REST = [0, 2, 4.6, 3.6, 4.6, 6.6, 0]; // paused, each project holds its finished picture
  function frame(now) {
    raf = 0; if (gone || gl.isContextLost()) return; const real = last ? now - last : 16, dt = Math.min(100, real); last = now; const s = dt / 1000, live = !held && !tired;
    const goal = along(), far = Math.abs(goal - cur);
    cur += clamp((goal - cur) * (1 - Math.exp(-s * 6.5)), -s * 3.2, s * 3.2); if (far < .0004) cur = goal;
    lag += (cur - lag) * (1 - Math.exp(-s * 16));
    if (live) t += s; if (rise < 1 && (live || rise > 0)) rise = Math.min(1, rise + s / 3.8); else if (held) rise = 1; riseLag += (rise - riseLag) * (1 - Math.exp(-s * 18));
    nx += (px - nx) * (1 - Math.exp(-s * 3)); ny += (-py - ny) * (1 - Math.exp(-s * 3));
    for (let i = 0; i < 10; i++) trail[i * 4 + 2] *= Math.exp(-s * 2.1); burst[2] += s; if (burst[2] > 4) burst[3] = 0;
    peekM = clamp(peekM + (peek && (!peeked || peek === peeked) ? s : -s) / 1.1); if (peek && !peekM) peeked = peek; else if (!peek && !peekM) peeked = 0; if (peeked && cur > .02) peek = 0;

    const i = Math.min(LAST - 1, Math.floor(cur)), k = cur - i, fly = i === LAST - 1, m = v => (fly ? smooth(.02, .40, v) : smooth(.10, .92, v));
    const p = fly ? mix(STATION[i], 1, k < .5 ? k * k * 1.2 + k * .4 : 1 - (1 - k) * (1 - k) * 1.2 - (1 - k) * .4) : mix(STATION[i], STATION[i + 1], k * k * k * (k * (k * 6 - 15) + 10));
    let from = i + 1, to = i + 2, q = m(k), q0 = m(clamp(lag - i));
    if (rise < 1 && cur < .02) { from = 0; to = 1; q = rise; q0 = riseLag; } else if (peekM > 0 && cur < .06) { to = peeked + 1; q = smooth(0, 1, peekM); q0 = smooth(0, 1, clamp(peekM - (peek ? .03 : -.03))); }
    clock.forEach((c, j) => { const on = j === from ? q < .5 : j === to ? q >= .5 : false; clock[j] = on ? c + (live ? s : 0) : (j === from || j === to) ? c : 0; });
    city.draw(p, t, nx, ny, { from, to, m: q, m0: Math.abs(q0 - q) > .09 ? q - Math.sign(q - q0) * .09 : q0, sinceA: live ? clock[from] : Math.max(clock[from], REST[from]), sinceB: live ? clock[to] : Math.max(clock[to], REST[to]), trail, burst, fade: fly ? 1 - smooth(.42, .60, k) : 1 });
    shell(cur, goal); if (!root.classList.contains('lit')) { root.classList.add('lit'); }
    const moving = far > .0004 || Math.abs(lag - cur) > .0005 || peekM % 1 || burst[3] || trail.some((v, j) => j % 4 === 2 && v > .002) || Math.abs(nx - px) + Math.abs(ny + py) > .004 || (rise < 1 && !held);
    if (live && !document.hidden) pace(real);
    if (visible && !document.hidden && !(landed && goal >= LAST && cur >= LAST) && (live || moving || dirty-- > 0)) raf = requestAnimationFrame(frame); else { running = false; last = 0; }
  }
  const wake = (n = 2) => { dirty = Math.max(dirty, n); if (!raf && !gone && visible && !document.hidden) { running = true; raf = requestAnimationFrame(frame); } };
  let visible = true; new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); else { cur = along(); shell(cur); } }).observe(place); // off the screen, the camera is simply where it belongs, and so is the header
  addEventListener('scroll', () => wake(), { passive: true }); document.addEventListener('visibilitychange', () => { last = 0; wake(); });
  let late = 0; addEventListener('resize', () => { clearTimeout(late); late = setTimeout(() => { measure(); wake(); }, 120); }); document.fonts?.ready.then(() => { lay(); });
  new ResizeObserver(() => { lay(); wake(); }).observe(show);
  new MutationObserver(async () => { await city.relight(); measure(); wake(); }).observe(root, { attributeFilter: ['data-lights'] });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); gone = true; running = false; root.classList.remove('lit'); shell(along()); });
  measure(); wake();
}

// Los Angeles goes up in a worker; if the browser won't start one, it goes up here
const build = form => new Promise(done => {
  const here = async () => { const m = await import(new URL('./city-geo.js' + new URL(import.meta.url).search, import.meta.url)); done(m.buildCity(form)); };
  try { const w = new Worker(new URL('./city-geo.js' + new URL(import.meta.url).search, import.meta.url), { type: 'module' }); w.onmessage = e => { w.terminate(); done(e.data); }; w.onerror = () => { w.terminate(); here(); }; w.postMessage(form); } catch { here(); }
});

/* the page's own parts of the show: the clear header, the marks, the shade behind the words, and the bench */
let was = '';
function shell(cur, goal = cur) {
  const now = goal > LAST - .012 ? LAST : Math.min(LAST - 1, Math.round(cur)), down = goal > LAST - .012;
  const seen = (el, d, a, b) => el?.style.setProperty('--seen', (1 - smooth(a, b, Math.abs(d))).toFixed(3)); // the words give way to the lights between stops
  seen(opening, scrollY / innerHeight, .12, .46); scenes.forEach((el, i) => seen(el, (scrollY - stops[i + 1]) / innerHeight, .22, .52));
  place.style.setProperty('--veil', (1 - smooth(LAST - 1 + .10, LAST - 1 + .32, cur)).toFixed(3));
  place.style.setProperty('--deep', (smooth(.25, .85, cur) * (1 - smooth(LAST - 1 + .10, LAST - 1 + .32, cur))).toFixed(3)); // the lit windows at night need more shade under the words than the sunset does
  const key = now + ' ' + down + (cur > LAST - 1 + .3) + (cur < LAST - .15); if (key === was) return; was = key;
  root.classList.toggle('over', cur < LAST - .15); marks.classList.toggle('is-off', cur > LAST - 1 + .3);
  marks.querySelectorAll('a').forEach((a, i) => { if (i + 1 === now) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  desk.classList.toggle('is-landed', down); if (down && !landed) { landed = true; showOff(); }
}

const begin = () => { if (root.classList.contains('live') && show && bench) start().catch(e => { console.warn(e); quit(); }); else quit(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', begin, { once: true }); else begin(); // by then .build/wait.js has the page in its place
