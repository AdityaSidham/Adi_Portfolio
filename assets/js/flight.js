// Ties the city to the scroll bar: captions, the landing on the bench, and the Fly in button.
import { showOff } from './bench.js';

const root = document.documentElement, $ = s => document.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const hero = $('.hero'), stage = $('.stage-fly'), desk = $('.desk'), bench = $('.bench'), fly = $('.fly-in'), tag = $('.usc-tag');
// where the camera is, from the middle of Los Angeles to USC's University Park campus, and the top of the bell tower the label points at
const FROM = [34.0522, 118.2437], TO = [34.0206, 118.2848], TOWER = [-28.6, -.6, 37.6], spot = $('.coords'), [place, lat, lon] = ['place', 'lat', 'lon'].map(k => spot?.querySelector(`[data-${k}]`));

let dead = false; // true once we've fallen back to the still
if (root.classList.contains('fly') && hero) start().catch(e => { console.warn(e); stop(); });
else if (hero) watchDesk();

function stop() {
  dead = true; stage.classList.remove('is-live', 'is-landed'); bench.style.opacity = ''; fly.hidden = true; desk.classList.remove('is-off');
  root.classList.remove('fly', 'over'); stage.querySelector('canvas')?.remove(); if (spot) { place.textContent = 'Los Angeles, CA'; lat.textContent = '34.0522° N'; lon.textContent = '118.2437° W'; } desk.style.cssText = ''; document.querySelectorAll('.cap').forEach(c => { c.style.cssText = ''; }); watchDesk(); }
function watchDesk() { new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); showOff(); } }, { threshold: .6 }).observe(bench); }

async function start() {
  // caption: starts in, fully in, starts out, gone
  const caps = [[-1, 0, .13, .185], [.22, .275, .41, .455], [.50, .55, .685, .73]].map((at, i) => ({ at, el: $(`.cap-${i + 1}`), k: -1 }));
  const canvas = Object.assign(document.createElement('canvas'), { className: 'city' }); canvas.setAttribute('aria-hidden', 'true'); stage.prepend(canvas);
  let city = null, shown = 0, target = 0, last = 0, raf = 0, seen = true, landed = false, over = null, nx = 0, ny = 0, mx = 0, my = 0, scale = 1, drawn = -1, auto = 0, first = true, born = 0, hz = 16.7, good = 0, rest = false, restAt = 0;
  const ft = [];
  const range = () => hero.offsetHeight - stage.offsetHeight, top = () => hero.getBoundingClientRect().top + scrollY;
  let R = range(), T = top();
  const read = () => { target = clamp((scrollY - T) / R); };

  function layout(p) { // everything here is opacity and transform, written only when it changes
    for (const c of caps) {
      const [a, b, d, e] = c.at, k = p < b ? smooth(a, b, p) : 1 - smooth(d, e, p), out = p > d ? 1 - k : 0, key = k.toFixed(3) + (out > 0);
      if (key === c.k) continue; c.k = key;
      c.el.style.opacity = out ? k : Math.min(1, k * 3); c.el.style.setProperty('--k', out ? 1 : k.toFixed(3)); c.el.style.setProperty('--out', out.toFixed(3)); c.el.classList.toggle('is-off', k < .5);
    }
    const t = smooth(.951, .966, p), w = smooth(.956, .988, p); // only after the camera has landed
    if (t !== layout.t) { layout.t = t; bench.style.opacity = t; stage.classList.toggle('is-landed', t === 1); }
    if (w !== layout.w) { layout.w = w; desk.style.setProperty('--w', w.toFixed(3)); desk.classList.toggle('is-off', w < .6); }
    const o = p < .885 && scrollY < T + R + 10; if (o !== over) { over = o; root.classList.toggle('over', o); }
    if (p > .985 && !landed) { landed = true; showOff(); }
  }

  let pin = -1, ll = -1;
  function mark(p) { // the coordinates count down to USC; the label rides on the bell tower while it's in view
    const t = smooth(.28, .8, p), key = Math.round(t * 2000);
    if (spot && key !== ll) { ll = key; lat.textContent = (FROM[0] + (TO[0] - FROM[0]) * t).toFixed(4) + '° N'; lon.textContent = (FROM[1] + (TO[1] - FROM[1]) * t).toFixed(4) + '° W'; place.textContent = t > .3 ? 'USC, Los Angeles, CA' : 'Los Angeles, CA'; }
    let a = smooth(.2, .32, p) * (1 - smooth(.64, .72, p)); const [x, y, w] = a > 0 ? city.where(TOWER) : [0, 0, 0];
    if (w <= 0 || Math.abs(x) > 1.08 || Math.abs(y) > 1.08) a = 0;
    if (a > 0) tag.style.transform = `translate(${((x * .5 + .5) * canvas.clientWidth).toFixed(1)}px, ${((.5 - y * .5) * canvas.clientHeight).toFixed(1)}px)`;
    const k = a.toFixed(3); if (k !== pin) { pin = k; tag.style.opacity = k; }
  }
  function size() {
    // native resolution on phones and laptops; only very large screens get a little less
    const w = stage.clientWidth, h = canvas.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2), px = Math.min(1, Math.sqrt((innerWidth < 700 ? 2.6e6 : 8.4e6) / (w * h * dpr * dpr))), k = rest ? 1 : scale;
    city?.resize(Math.round(w * dpr * px * k), Math.round(h * dpr * px * k)); drawn = -1;
  }
  const wake = () => { if (!dead && !raf && seen && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } };
  function tick(now) {
    raf = 0; if (dead) return; const dt = last ? Math.min(60, now - last) : 16.7; last = now; read();
    shown += (target - shown) * (1 - Math.pow(1 - .16, dt / 16.667)); if (Math.abs(target - shown) < .00008) shown = target;
    nx += (mx - nx) * (1 - Math.pow(.95, dt / 16.667)); ny += (my - ny) * (1 - Math.pow(.95, dt / 16.667));
    const p = Math.min(1, shown / .965); layout(shown);
    if (city && !(p >= 1 && drawn === 1)) { city.draw(p, now / 1000, nx, ny); drawn = p; mark(p); if (first) { first = false; born = now; stage.classList.add('is-live'); } }
    // hold a steady frame rate on slower GPUs: judge the median frame against the screen's own refresh, skip the load, and come back up when there's room
    if (city && !rest && born && p < .95 && dt < 100 && now - born > 1500) {
      ft.push(dt);
      if (ft.length === 40) {
        const med = ft.sort((a, b) => a - b)[20]; ft.length = 0; hz = Math.min(hz, med);
        if (med > Math.max(hz * 1.45, 21) && scale > .6) { scale = Math.max(.6, scale * .85); good = 0; size(); }
        else if (med < hz * 1.15 && scale < 1 && ++good >= 3) { scale = Math.min(1, scale / .85); good = 0; size(); }
      }
    }
    // when the camera stops, draw at full size even if the GPU needed a smaller canvas while moving
    if (shown === target) { if (!restAt) restAt = now; else if (!rest && scale < 1 && now - restAt > 450) { rest = true; size(); } }
    else { restAt = 0; if (rest) { rest = false; size(); } }
    if (!(shown === target && p >= 1)) raf = requestAnimationFrame(tick); else last = 0;
  }

  read(); shown = target; layout(shown);
  addEventListener('scroll', () => { read(); wake(); }, { passive: true });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) wake(); }, { rootMargin: '80px' }).observe(stage);
  document.addEventListener('visibilitychange', wake);
  if (matchMedia('(pointer: fine)').matches) stage.addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  let w0 = innerWidth, h0 = innerHeight, id = 0;
  addEventListener('resize', () => { if (innerWidth === w0 && innerWidth < 700 && Math.abs(innerHeight - h0) < 140) return; clearTimeout(id); id = setTimeout(() => { w0 = innerWidth; h0 = innerHeight; R = range(); T = top(); size(); city?.measure(); read(); layout.t = layout.w = -1; wake(); }, 120); });
  new MutationObserver(async () => { await city?.relight(); drawn = -1; wake(); }).observe(root, { attributeFilter: ['data-lights'] });

  // Fly in: the same trip, without the scrolling. Any input hands control back.
  const halt = () => { if (auto) { cancelAnimationFrame(auto); auto = 0; } };
  const go = (to, ms) => { halt(); const from = scrollY; let t0 = 0; const f = now => { t0 ||= now; const t = clamp((now - t0) / ms), e = t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2; scrollTo(0, from + (to - from) * (t * .35 + e * .65)); auto = t < 1 ? requestAnimationFrame(f) : 0; }; auto = requestAnimationFrame(f); };
  fly.hidden = false; fly.addEventListener('click', () => go(T + R, 11000));
  for (const ev of ['wheel', 'touchstart', 'keydown', 'mousedown']) addEventListener(ev, halt, { passive: true });
  // keyboard and screen reader users can tab straight to the bench
  desk.addEventListener('focusin', () => { if (!dead && target < .97) scrollTo(0, T + R); }); $('.cap-1').addEventListener('focusin', e => { if (target > .15 && e.target.matches(':focus-visible')) scrollTo(0, 0); });
  wake();

  await document.fonts?.ready;
  const { createCity } = await import(new URL('./city.js' + new URL(import.meta.url).search, import.meta.url));
  city = await createCity(canvas, { narrow: innerWidth < innerHeight, small: innerWidth < 700, bench });
  if (!city) { halt(); return stop(); }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); const y = scrollY > T + R * .5; cancelAnimationFrame(raf); city = null; stop(); if (y) desk.scrollIntoView(); });
  R = range(); T = top(); size(); city.measure(); window.__flight = { city, at: p => { scrollTo(0, T + R * p); read(); shown = target; layout(shown); city.draw(Math.min(1, shown / .965), 20 + p * 8); } };
  wake();
}
