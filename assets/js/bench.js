// The hero bench. Each model is a link until this runs; then it's a button that plays.
import { kit } from './iso.js';
import { SCALE, CURL_REST, figure, drawer, fingers, arm, tile } from './models.js';
import { newSet, step } from './rules.js';

const bench = document.querySelector('.bench');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const ease = t => (t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
const part = (el, name) => el.querySelector(`[data-part="${name}"]`);
const span = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));

let finish = null; // one model moves at a time
function run(ms, draw, done = () => {}) {
  finish?.();
  let raf = 0, t0 = 0;
  const end = () => { cancelAnimationFrame(raf); finish = null; draw(1); done(); };
  if (still.matches) { draw(.5); const id = setTimeout(end, ms); raf = 0; finish = () => { clearTimeout(id); end(); }; return; }
  finish = end;
  const tick = now => {
    t0 ||= now;
    const t = (now - t0) / ms;
    if (t >= 1) return end();
    draw(t); raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

let set = newSet(), touched = false;
const PLAY = {
  phone(el) {
    const line = el.querySelector('.scan'), kcal = el.querySelector('.kcal'), bar = el.querySelector('.bar');
    run(1500, t => {
      line.style.opacity = t > 0 && t < .62 ? 1 : 0;
      line.style.transform = `translateY(${(-4.4 + 8.2 * ease(span(t, 0, .6))).toFixed(2)}px)`;
      const g = span(t, .6, .95);
      kcal.textContent = Math.round(428 + 180 * g);
      bar.style.transform = `scaleX(${(1 + .42 * g).toFixed(3)})`;
    });
  },
  figure(el) {
    const k = kit(SCALE.figure), g = part(el, 'figure'), reps = el.querySelector('.reps');
    set = step(set, 'curl', CURL_REST);
    run(1800, t => {
      const a = CURL_REST - (CURL_REST - 24) * ease(1 - Math.abs(2 * t - 1));
      g.innerHTML = figure(k, { angle: a });
      set = step(set, 'curl', a);
      reps.textContent = set.reps;
    });
  },
  terminal(el) {
    const k = kit(SCALE.terminal), g = part(el, 'drawer'), bars = [...el.querySelectorAll('.bar5')];
    run(1700, t => {
      g.innerHTML = drawer(k, ease(span(t, 0, .35)) * (1 - ease(span(t, .75, 1))));
      bars.forEach((b, i) => { b.style.transform = `scaleY(${ease(span(t, .3 + i * .06, .55 + i * .06)).toFixed(3)})`; });
    });
  },
  house(el) {
    const text = el.querySelector('.lcd-text');
    run(2000, t => {
      const on = t < 1;
      el.classList.toggle('is-alarm', on);
      el.classList.toggle('has-sms', on && t > .25);
      el.classList.toggle('has-wifi', on && t > .4);
      text.textContent = on ? 'Fire!' : 'All clear';
    });
  },
  hand(el) {
    const k = kit(SCALE.hand), g = part(el, 'fingers'), leds = [...el.querySelectorAll('.led')];
    let shown = -1;
    run(1500, t => {
      const n = Math.min(5, Math.floor(t * 6));
      if (n === shown) return;
      shown = n;
      g.innerHTML = fingers(k, n, 9, 0);
      leds.forEach((l, i) => l.classList.toggle('on', i < n));
    });
  },
  arm(el) {
    const k = kit(SCALE.arm), a = part(el, 'arm'), b = part(el, 'tile');
    run(2000, t => {
      const s = { pitch: 34 * Math.sin(t * Math.PI * 2) * (1 - t * .3), roll: -34 * Math.sin(t * Math.PI * 2 - .9) * Math.sin(t * Math.PI), grip: Math.sin(t * Math.PI) };
      a.innerHTML = arm(k, s); b.innerHTML = tile(k, s);
    });
  },
};

if (bench) {
  const placard = document.querySelector('.placard');
  bench.querySelectorAll('a.model').forEach(a => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'model'; b.style.cssText = a.style.cssText;
    b.setAttribute('aria-label', `${a.querySelector('b').textContent}, play the model`);
    b.append(...a.childNodes);
    const name = a.dataset.model, art = b.querySelector('svg'), says = a.dataset.says, href = a.getAttribute('href'), link = a.dataset.link;
    b.addEventListener('click', () => {
      touched = true;
      bench.querySelectorAll('.model.is-picked').forEach(m => m.classList.remove('is-picked'));
      b.classList.add('is-picked');
      placard.innerHTML = `<p>${says}</p><a href="${href}">${link}</a>`;
      PLAY[name](art);
    });
    a.replaceWith(b);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) finish?.(); });
}

// The first time the bench is on screen, each model takes a turn. Touch one and they stop.
let shownOff = false;
export async function showOff() {
  if (shownOff || touched || still.matches) return;
  shownOff = true;
  for (const name of ['house', 'phone', 'figure', 'terminal', 'arm', 'hand']) {
    await new Promise(r => setTimeout(r, name === 'house' ? 700 : 2150));
    const box = bench.getBoundingClientRect();
    if (touched || document.hidden || box.bottom < 80 || box.top > innerHeight) return;
    const art = bench.querySelector(`.art.${name}`);
    if (art) PLAY[name](art);
  }
}
