// The demos. Native controls hold the state; the drawings follow them.
import { kit, UX, UZ } from './iso.js';
import { SCALE, CURL_REST, HANDLE, joints, figure, fingers, arm, tile } from './models.js';
import { EXERCISES, newSet, step, angleAt, labelTier, alerts, TRIP } from './rules.js';

const still = matchMedia('(prefers-reduced-motion: reduce)');
const each = (name, fn) => document.querySelectorAll(`[data-demo="${name}"]`).forEach(el => fn(el, s => el.querySelector(s), s => [...el.querySelectorAll(s)]));
const put = (el, html) => { el.innerHTML = html; };

/* FitandFine: scan a label */
each('label', (el, $, $$) => {
  // what a worse photo does to the reading: one digit is misread
  const SCANS = {
    clear: { score: 94, cal: 180, protein: 9, carbs: 26, fat: 4 },
    blur: { score: 78, cal: 180, protein: 9, carbs: 28, fat: 4 },
    dark: { score: 55, cal: 130, protein: 9, carbs: 26, fat: 1 },
  };
  const SAY = {
    high: s => `Label parsed with high confidence (${s}%).`,
    review: s => `Moderate confidence (${s}%). Please review.`,
    verify: s => `Low confidence (${s}%). The label may be unclear. Please verify.`,
  };
  const photo = $('.photo'), say = $('.say'), fields = $('.read-fields'), [scan, log, reset] = ['scan', 'log', 'reset'].map(d => $(`[data-do="${d}"]`));
  let timer = 0;
  const show = stage => { scan.hidden = stage !== 'idle'; log.hidden = stage !== 'read'; reset.hidden = stage === 'idle'; fields.hidden = stage !== 'read'; };
  const idle = () => { clearTimeout(timer); photo.classList.remove('is-scanning'); scan.disabled = false; el.dataset.tier = ''; say.textContent = 'Pick a photo, then scan it.'; show('idle'); };
  el.addEventListener('change', e => { if (e.target.name === 'photo') { photo.dataset.photo = e.target.value; idle(); } });
  scan.addEventListener('click', () => {
    const s = SCANS[photo.dataset.photo];
    scan.disabled = true; say.textContent = 'Reading the label…'; photo.classList.add('is-scanning');
    timer = setTimeout(() => {
      photo.classList.remove('is-scanning'); scan.disabled = false;
      el.dataset.tier = labelTier(s.score);
      say.textContent = SAY[el.dataset.tier](s.score);
      $$('input[inputmode]').forEach(i => { i.value = s[i.name]; });
      show('read'); log.focus({ preventScroll: true });
    }, still.matches ? 0 : 900);
  });
  log.addEventListener('click', () => {
    const cal = Math.max(0, parseInt($('[name=cal]').value, 10) || 0);
    el.dataset.tier = 'high'; show('done');
    say.textContent = `Logged ${cal} kcal. Today: ${(428 + cal).toLocaleString('en-US')} of 2,200.`;
    reset.focus({ preventScroll: true });
  });
  reset.addEventListener('click', () => { idle(); scan.focus({ preventScroll: true }); });
});

/* FitForm: count a rep */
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
    if (set.reps > before) { say.textContent = set.reps === 1 ? '1 rep. That was the full range.' : `${set.reps} reps.`; best = null; }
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
});

/* Chat-DB: ask a question */
each('query', (el, $, $$) => {
  $$('[data-q]').forEach(b => b.addEventListener('click', () => {
    $$('[data-q]').forEach(o => o.setAttribute('aria-pressed', o === b));
    $$('[data-a]').forEach(a => { a.hidden = a.dataset.a !== b.dataset.q; });
  }));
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
  btn.addEventListener('click', () => {
    lit = !lit; cancelAnimationFrame(raf);
    btn.textContent = lit ? 'Put it out' : 'Light a match';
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
  });
  down.addEventListener('change', () => { if (art.classList.contains('is-alarm')) tell(paint(700)); });
});

/* Face and Hand: fingers to LEDs */
each('hand', (el, $, $$) => {
  const k = kit(SCALE.hand), g = $('[data-part=fingers]'), leds = $$('.led');
  const show = n => { put(g, fingers(k, n, 9, 0)); leds.forEach((l, i) => l.classList.toggle('on', i < n)); };
  el.addEventListener('change', e => show(+e.target.value));
  show(+$(':checked').value);
});

/* Robotic arm: tilt to move */
each('arm', (el, $) => {
  const k = kit(SCALE.arm), a = $('[data-part=arm]'), t = $('[data-part=tile]'), pitch = $('[name=pitch]'), roll = $('[name=roll]'), grip = $('[data-do=grip]');
  const now = { pitch: 0, roll: 0, grip: 0 }, want = { ...now };
  let raf = 0, last = 0;
  const draw = () => { put(a, arm(k, now)); put(t, tile(k, want)); };
  const tick = ts => {
    const f = still.matches ? 1 : 1 - Math.exp(-(last ? Math.min(50, ts - last) : 16) / 60);
    last = ts;
    let far = 0;
    for (const n in now) { now[n] += (want[n] - now[n]) * f; far = Math.max(far, Math.abs(want[n] - now[n]) * (n === 'grip' ? 40 : 1)); }
    if (far < .2) { Object.assign(now, want); raf = last = 0; draw(); return; }
    draw(); raf = requestAnimationFrame(tick);
  };
  const go = () => { want.pitch = +pitch.value; want.roll = +roll.value; raf ||= requestAnimationFrame(tick); };
  [pitch, roll].forEach(r => r.addEventListener('input', go));
  grip.addEventListener('click', () => { want.grip = want.grip ? 0 : 1; grip.textContent = want.grip ? 'Open grip' : 'Close grip'; go(); });
  // dragging the tile moves both sliders
  t.classList.add('grab');
  let from = null;
  t.addEventListener('pointerdown', e => { from = [e.clientX, e.clientY, +roll.value, +pitch.value]; t.setPointerCapture(e.pointerId); e.preventDefault(); });
  t.addEventListener('pointermove', e => { if (!from || !t.hasPointerCapture(e.pointerId)) return; roll.value = from[2] + (e.clientX - from[0]) * .8; pitch.value = from[3] + (e.clientY - from[1]) * .8; go(); });
  ['pointerup', 'pointercancel'].forEach(n => t.addEventListener(n, () => { from = null; }));
  go();
});
