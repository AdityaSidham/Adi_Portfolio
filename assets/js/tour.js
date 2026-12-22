// The tour: one camera flies from Griffith Park to USC and lands on the page's own bench. Nothing here runs until someone
// asks for it. It opens as a dialog over the page, so the page underneath can't be reached while it plays, and when it ends
// the dialog is removed and focus moves to the section that's on screen.
import { showOff } from './bench.js';

const $ = s => document.querySelector(s), root = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const LONG = 6000; // ms
// where the camera is, from the middle of Los Angeles to USC's University Park campus, and the top of the bell tower the label points at
const FROM = [34.0522, 118.2437], TO = [34.0206, 118.2848], TOWER = [-28.6, -.6, 37.6];
// caption: starts in, fully in, starts out, gone
const CAPS = [[.02, .07, .3, .36], [.4, .46, .68, .74]];

const go = $('.tour-go'), desk = $('.desk'), bench = $('.bench');
const still = matchMedia('(prefers-reduced-motion: reduce)'), able = Boolean(window.WebGL2RenderingContext && window.HTMLDialogElement && desk && bench);
if (go) {
  const offer = () => { go.classList.toggle('is-on', able && !still.matches); };
  offer(); still.addEventListener('change', offer); go.addEventListener('click', start);
}
// without the tour, the models take a turn when the bench is first on screen
if (bench) { const watch = new IntersectionObserver(e => { if (e[0].isIntersecting && !$('.tour')) { watch.disconnect(); showOff(); } }, { threshold: .6 }); watch.observe(bench); }

function land(el) { el.tabIndex = -1; el.focus({ preventScroll: true }); }

async function start() {
  const from = scrollY, d = document.createElement('dialog');
  d.className = 'tour'; d.setAttribute('aria-label', 'Tour: a flight from Griffith Park to USC');
  d.innerHTML = `<canvas class="city" aria-hidden="true"></canvas>
    <p class="tour-cap">Dusk over Los Angeles, where I live.</p><p class="tour-cap">USC, where I'm finishing my master's.</p>
    <p class="coords" aria-hidden="true"><b data-place>Los Angeles, CA</b> <span data-lat>34.0522° N</span>, <span data-lon>118.2437° W</span></p>
    <p class="usc-tag" aria-hidden="true"><i></i><span>USC</span></p>
    <button class="btn tour-skip" type="button" autofocus>Skip to projects</button><p class="tour-say" role="status">Loading the flight</p>`;
  const poster = $('.hero .poster')?.cloneNode(true); if (poster) d.prepend(poster);
  document.body.append(d); d.showModal(); go.setAttribute('aria-expanded', 'true');

  const q = s => d.querySelector(s), canvas = q('canvas'), caps = [...d.querySelectorAll('.tour-cap')], tag = q('.usc-tag'), [place, lat, lon] = ['place', 'lat', 'lon'].map(k => q(`[data-${k}]`));
  let raf = 0, over = false, city = null;
  // where: 'bench' lands, 'work' is the skip button, 'back' is Escape
  const end = async where => {
    if (over) return; over = true; cancelAnimationFrame(raf); removeEventListener('resize', cut); go.removeAttribute('aria-expanded');
    if (where === 'back') scrollTo({ top: from, behavior: 'instant' });
    if (where === 'work') $('#work').scrollIntoView({ behavior: 'instant', block: 'start' });
    d.classList.add('is-out'); await new Promise(r => setTimeout(r, where === 'back' ? 0 : 320));
    d.close(); d.remove(); canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext(); city = null;
    if (where === 'back') go.focus({ preventScroll: true }); else land($(where === 'work' ? '#work-title' : '#table-title'));
    if (where === 'bench') showOff();
  };
  const cut = () => end('bench'); // a resized window would land in the wrong place, so finish instead
  q('.tour-skip').addEventListener('click', () => end('work'));
  d.addEventListener('cancel', e => { e.preventDefault(); end('back'); });
  // the page behind has to stay where the camera will land
  for (const ev of ['wheel', 'touchmove']) d.addEventListener(ev, e => e.preventDefault(), { passive: false });
  d.addEventListener('keydown', e => { if (/^(Arrow|Page|Home|End)/.test(e.key)) e.preventDefault(); });

  desk.scrollIntoView({ behavior: 'instant', block: 'start' });
  try {
    await document.fonts?.ready;
    const { createCity } = await import(new URL('./city.js' + new URL(import.meta.url).search, import.meta.url));
    if (over) return;
    city = await createCity(canvas, { narrow: innerWidth < innerHeight, small: innerWidth < 700, bench });
  } catch (e) { console.warn(e); }
  if (over) return;
  if (!city) return end('bench'); // no usable GPU: go straight to where the flight would have ended
  addEventListener('resize', cut); canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); end('bench'); });

  let scale = 1, at = 0, last = 0, key = ''; const slow = [];
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2), px = Math.min(1, Math.sqrt((innerWidth < 700 ? 2.6e6 : 8.4e6) / (w * h * dpr * dpr))); city.resize(Math.round(w * dpr * px * scale), Math.round(h * dpr * px * scale)); };
  const label = p => { // the coordinates count down to USC, and the label rides on the bell tower while it's in view
    const t = smooth(.28, .8, p), k = t.toFixed(3);
    if (k !== key) { key = k; lat.textContent = (FROM[0] + (TO[0] - FROM[0]) * t).toFixed(4) + '° N'; lon.textContent = (FROM[1] + (TO[1] - FROM[1]) * t).toFixed(4) + '° W'; place.textContent = t > .3 ? 'USC, Los Angeles, CA' : 'Los Angeles, CA'; }
    let a = smooth(.2, .32, p) * (1 - smooth(.64, .72, p)); const [x, y, w] = a > 0 ? city.where(TOWER) : [0, 0, 0];
    if (w <= 0 || Math.abs(x) > 1.08 || Math.abs(y) > 1.08) a = 0;
    if (a > 0) tag.style.transform = `translate(${((x * .5 + .5) * canvas.clientWidth).toFixed(1)}px, ${((.5 - y * .5) * canvas.clientHeight).toFixed(1)}px)`;
    tag.style.opacity = a.toFixed(3);
  };
  const tick = now => {
    if (over) return;
    const dt = last ? now - last : 16; last = now; at += Math.min(250, dt); // a tab left in the background picks up where it stopped
    const t = clamp(at / LONG), e = t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, p = t * .35 + e * .65;
    city.draw(p, now / 1000, 0, 0); label(p); d.classList.add('is-live');
    caps.forEach((c, i) => { const [a, b, o, z] = CAPS[i], k = p < b ? smooth(a, b, p) : 1 - smooth(o, z, p); c.style.opacity = k.toFixed(3); });
    // on a slower GPU, draw the canvas smaller rather than dropping frames
    if (at > 300 && scale > .5) { slow.push(dt); if (slow.length === 12) { const mid = slow.sort((a, b) => a - b)[6]; slow.length = 0; if (mid > 24) { scale = Math.max(.5, scale * .75); size(); } } }
    if (t >= 1) return end('bench');
    raf = requestAnimationFrame(tick);
  };
  q('.tour-say').textContent = ''; size(); city.measure(); raf = requestAnimationFrame(tick);
}
