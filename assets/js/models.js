// The parts that move. Drawn once at build time, redrawn in the browser when they move.
const rad = d => d * Math.PI / 180;
const f2 = v => +v.toFixed(2);
export const SCALE = { house: .66, phone: 1.12, figure: .92, terminal: .98, hand: 1.02, arm: 1.02 };
export const CURL_REST = 172;

// A rounded rod between two points, with a shaded strip down its lower right side.
export function rod(k, a, b, r, mat) {
  const [x1, y1] = k.at(...a), [x2, y2] = k.at(...b), w = r * k.scale, L = Math.hypot(x2 - x1, y2 - y1) || 1;
  let px = -(y2 - y1) / L, py = (x2 - x1) / L;
  if (px + py * .6 < 0) { px = -px; py = -py; }
  if (L < .01) { px = .8; py = .6; }
  const ox = px * w * .66, oy = py * w * .66;
  return `<g class="${mat}"><path class="rf" stroke-width="${f2(w * 2)}" d="M${f2(x1)} ${f2(y1)}L${f2(x2)} ${f2(y2)}"/><path class="rs" stroke-width="${f2(w * .68)}" d="M${f2(x1 + ox)} ${f2(y1 + oy)}L${f2(x2 + ox)} ${f2(y2 + oy)}"/></g>`;
}
const ball = (k, p, r, c) => { const [x, y] = k.at(...p); return `<circle class="${c}" cx="${f2(x)}" cy="${f2(y)}" r="${f2(r * k.scale)}"/>`; };

/* ---------- FitForm's mannequin. It stands side-on, facing right. ---------- */
// Joints as [x, z] for an exercise at a joint angle.
export function joints(ex, angle) {
  const U = 5.8, F = 5.4, bend = 180 - angle;
  let hip = [0, 14.6], knee = [.3, 8.2], lean = 0;
  const ankle = [0, 2.6];
  if (ex === 'squat') {
    const shin = rad(bend * .4), thigh = rad(bend) - shin;
    knee = [ankle[0] + 5.7 * Math.sin(shin), ankle[1] + 5.7 * Math.cos(shin)];
    hip = [knee[0] - 6.4 * Math.sin(thigh), knee[1] + 6.4 * Math.cos(thigh)];
    lean = rad(bend * .34);
  }
  const shoulder = [hip[0] + 8.4 * Math.sin(lean), hip[1] + 8.4 * Math.cos(lean)];
  const head = [shoulder[0] + 4.6 * Math.sin(lean * .6) + .5, shoulder[1] + 4.6 * Math.cos(lean * .6)];
  let elbow, wrist;
  if (ex === 'press') {
    const a = rad(angle); // from straight down, swinging forward and up
    elbow = [shoulder[0] + U * Math.sin(a), shoulder[1] - U * Math.cos(a)];
    wrist = [elbow[0], elbow[1] + F];
  } else if (ex === 'squat') {
    elbow = [shoulder[0] + U * .95, shoulder[1] - U * .3];
    wrist = [elbow[0] + F * .95, elbow[1] + F * .3];
  } else {
    elbow = [shoulder[0] - .7, shoulder[1] - U];
    const up = Math.atan2(shoulder[1] - elbow[1], shoulder[0] - elbow[0]) - rad(angle);
    wrist = [elbow[0] + F * Math.cos(up), elbow[1] + F * Math.sin(up)];
  }
  return { hip, knee, ankle, shoulder, head, elbow, wrist };
}
export const HANDLE = { curl: 'wrist', press: 'elbow', squat: 'hip' };
export const TRIPLE = { curl: ['shoulder', 'elbow', 'wrist'], press: ['hip', 'shoulder', 'elbow'], squat: ['hip', 'knee', 'ankle'] };

export function figure(k, { ex = 'curl', angle = CURL_REST } = {}) {
  const j = joints(ex, angle), p = (q, y = 0) => [q[0], y, q[1]], o = [], N = 2.5, B = -2.5;
  const leg = (y, m) => rod(k, p(j.hip, y * .6), p(j.knee, y), 1.35, m) + rod(k, p(j.knee, y), p(j.ankle, y), 1.1, m)
    + rod(k, [j.ankle[0] - .4, y, 1.9], [j.ankle[0] + 2.6, y, 1.9], .85, m) + ball(k, p(j.knee, y), .95, 'joint');
  const arm = (y, m) => rod(k, p(j.shoulder, y), p(j.elbow, y), 1.05, m) + rod(k, p(j.elbow, y), p(j.wrist, y), .92, m) + ball(k, p(j.elbow, y), .85, 'joint');
  const plate = (y, c) => k.on('front', j.wrist[0], y, j.wrist[1], `<circle class="${c}" r="1.75"/>`);
  const mid = t => [j.hip[0] + (j.shoulder[0] - j.hip[0]) * t, 0, j.hip[1] + (j.shoulder[1] - j.hip[1]) * t];
  o.push(arm(B, 'wood far'), leg(B * .7, 'wood far'));
  o.push(rod(k, mid(.02), mid(.1), 2.1, 'wood mid'), ball(k, mid(.36), 1.5, 'joint'), rod(k, mid(.62), mid(.9), 2.75, 'wood mid'));
  o.push(rod(k, p(j.shoulder), p(j.head), .75, 'wood far'), rod(k, [j.head[0], 0, j.head[1] - .3], [j.head[0] + .25, 0, j.head[1] + .9], 2, 'wood'));
  o.push(leg(-B * .7, 'wood'));
  if (ex !== 'squat') o.push(plate(B - .6, 'dk-f'), plate(B + 1.2, 'dk-s'));
  o.push(arm(N, 'wood'), ball(k, p(j.shoulder, N), 1.15, 'joint'));
  if (ex !== 'squat') o.push(plate(N - .4, 'dk-s'), plate(N + 1.2, 'dk-f'), k.on('front', j.wrist[0], N + 1.2, j.wrist[1], '<circle class="steel" r=".5"/>'));
  const y = n => (['hip', 'knee', 'ankle'].includes(n) ? -B * .7 : N) + 1.3;
  o.push(k.line(TRIPLE[ex].map(n => p(j[n], y(n))), 'pose-line'));
  for (const n of ['shoulder', 'elbow', 'wrist', 'hip', 'knee', 'ankle']) o.push(ball(k, p(j[n], y(n)), TRIPLE[ex].includes(n) ? .62 : .42, 'pose-dot'));
  return o.join('');
}

/* ---------- Chat-DB's card drawer ---------- */
export function drawer(k, open) {
  const x = 20.4, y = 10, z = 8.5, w = 8.2, h = 3.1, d = open * 5.6, o = [];
  if (d > .05) {
    o.push(k.poly([[x + .4, y, z + .6], [x + w - .4, y, z + .6], [x + w - .4, y + d, z + .6], [x + .4, y + d, z + .6]], 'hole'));
    for (let i = 1; i < d * 1.1; i++) o.push(k.on('front', x + 1.1, y + i * .85, z + h + .7, `<rect class="card" width="${w - 2.2}" height="${h - .4}"/><rect class="${i % 2 ? 'lcd-f' : 'turf-f'}" x="${(i * 1.7) % 4}" width="1.5" height=".5"/>`));
    o.push(k.poly([[x + w, y, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x + w, y, z]], 'ply-side'));
  }
  o.push(k.box(x, y + d, z, w, .6, h, 'ply'));
  o.push(k.on('front', x + w / 2, y + d + .6, z + h / 2, '<rect class="card" x="-1.9" y="-1" width="3.8" height="1.1"/><circle class="steel" cy=".85" r=".42"/>'));
  return o.join('');
}

/* ---------- the wooden hand: fingers go up in counting order ---------- */
const FINGERS = [ // knuckle, middle joint, tip; folded middle joint, folded tip
  [[4, -8.4], [4.9, -12.2], [5.5, -15.4], [4.2, -9.4], [4.1, -8.8]],
  [[1.3, -9.2], [1.5, -13.6], [1.6, -17.4], [1.3, -10.2], [1.2, -9.6]],
  [[-1.4, -9], [-1.8, -13.1], [-2.1, -16.6], [-1.5, -10], [-1.4, -9.4]],
  [[-4, -7.9], [-5, -11.2], [-5.8, -14], [-4.2, -8.8], [-4, -8.2]],
  [[3.6, -2.8], [6.6, -5.2], [8.8, -8.6], [5, -4.2], [3.4, -5.6]],
];
export function fingers(k, n, x = 0, y = 0, z = 22) {
  const bones = FINGERS.map((q, i) => (i < n ? q.slice(0, 3) : [q[0], q[3], q[4]]));
  const path = b => 'M' + b.map(v => v.join(' ')).join('L');
  const art = bones.map((b, i) => `<path class="finger" d="${path(i < 4 ? [[b[0][0], b[0][1] + 2], ...b] : b)}"/>`).join('')
    + '<path class="palm" d="M-2 0H2L4.4 -3.4L4.2 -7.6L1.3 -8.6L-1.4 -8.4L-4 -7.2L-3.4 -3Z"/>'
    + bones.map((b, i) => `<path class="bone" d="${path(i === 4 || i === 0 || i === 3 ? [[0, -.4], ...b] : b)}"/>`).join('')
    + '<path class="bone" d="M4 -8.4L1.3 -9.2L-1.4 -9L-4 -7.9"/>'
    + [[0, -.4], ...bones.flat()].map(v => `<circle class="pose-dot" cx="${v[0]}" cy="${v[1]}" r=".46"/>`).join('');
  return k.on('front', x, y, z - 17, art);
}

/* ---------- the servo arm, the box it moves and the tile you tilt ---------- */
// Tilting forward lowers the claw and tilting sideways swings it. The claw hangs straight
// down at one reach, like a crane, so wherever the box lands the claw can get back to it.
export const REACH = 10, CRATE = 3.4;
const SHOULDER = 7.6, UPPER = 10.5, FORE = 9, HANG = 5.4; // HANG: wrist to the middle of the claw
const azOf = roll => rad(18 + roll * 1.1), wristZ = pitch => 12.1 - pitch / 9;
export const clawAt = ({ pitch = 0, roll = 0 } = {}) => { const a = azOf(roll); return [REACH * Math.cos(a), REACH * Math.sin(a), wristZ(pitch) - HANG]; };

// A small taped cardboard box, by its centre.
export function crate(k, [x, y, z]) {
  const h = CRATE / 2, top = z + h, tw = .3;
  return k.box(x - h, y - h, z - h, CRATE, CRATE, CRATE, 'mdf')
    + k.poly([[x - tw, y - h, top], [x + tw, y - h, top], [x + tw, y + h, top], [x - tw, y + h, top]], 'tape-f')
    + k.poly([[x - tw, y + h, top], [x + tw, y + h, top], [x + tw, y + h, top - 1.1], [x - tw, y + h, top - 1.1]], 'tape-f');
}
// Its shadow on the table, fainter and further off the higher it is.
function crateShadow(k, [x, y, z]) {
  const h = CRATE / 2, up = Math.max(0, z - h), o = up * .16, s = k.shadow(x - h + o, y - h - o * .35, CRATE, CRATE, 1.9);
  return up < .05 ? s : `<g opacity="${f2(Math.max(.3, 1 - up / 16))}">${s}</g>`;
}

// box, if given: { at: [x, y, z] of its centre, held }
export function arm(k, { pitch = 0, roll = 0, grip = 0 } = {}, box = null) {
  const az = azOf(roll), ca = Math.cos(az), sa = Math.sin(az), out = (r, z) => [r * ca, r * sa, z];
  const wz = wristZ(pitch), dz = wz - SHOULDER, d = Math.hypot(REACH, dz);
  const e1 = Math.atan2(dz, REACH) + Math.acos(Math.min(1, (UPPER * UPPER + d * d - FORE * FORE) / (2 * UPPER * d)));
  const s = [0, 0, SHOULDER], e = out(UPPER * Math.cos(e1), SHOULDER + UPPER * Math.sin(e1)), w = out(REACH, wz), t = out(REACH, wz - 2.4);
  const side = (p, dd, up = 0) => [p[0] - sa * dd, p[1] + ca * dd, p[2] + up], mid = (p, q) => p.map((v, i) => (v + q[i]) / 2);
  const open = Math.max(3.3 - grip * 2.8, box?.held ? (CRATE / 2 + .36) / .82 : 0);
  const claw = dd => rod(k, t, side(t, dd, -1.2), .42, 'black') + rod(k, side(t, dd, -1.2), side(t, dd * .82, -4.4), .36, 'black');
  const wire = [side(s, 1.4), side(mid(s, e), 2.6, .6), side(e, 1.8, .6), side(mid(e, w), 1.8, 1.4), side(w, .8)].map(q => k.at(...q).map(f2));
  let under = '', between = '', over = '';
  if (box) {
    const c = clawAt({ pitch, roll }), art = crate(k, box.at);
    if (box.held || Math.hypot(box.at[0] - c[0], box.at[1] - c[1]) < 3) between = art;
    else if (k.at(box.at[0], box.at[1])[1] > k.at(c[0], c[1])[1]) over = art; // nearer to you than the claw
    else under = art;
    under = crateShadow(k, box.at) + under;
  }
  return under + k.cyl(0, 0, 4.8, 2.9, 1.1, 'black') + rod(k, [0, 0, 6.4], s, 1.7, 'black')
    + rod(k, s, e, 1.35, 'black') + ball(k, s, 1.25, 'steel') + ball(k, s, .5, 'dark')
    + rod(k, e, w, 1.2, 'black') + ball(k, e, 1.3, 'steel') + ball(k, e, .5, 'dark')
    + `<path class="servo-wire" d="M${wire[0]}Q${wire[1]} ${wire[2]}T${wire[4]}"/>`
    + claw(-open) + between + rod(k, w, t, .95, 'black') + ball(k, w, .85, 'steel') + claw(open) + over;
}
export function tile(k, { pitch = 0, roll = 0 } = {}, x = -13, y = 9) {
  const a = rad(pitch), b = rad(roll), c = (u, v, h = 0) => [x + u * Math.cos(b), y + v * Math.cos(a), 5.4 + h - u * Math.sin(b) - v * Math.sin(a)];
  const q = (r, h, cl) => k.poly([c(-r, -r, h), c(r, -r, h), c(r, r, h), c(-r, r, h)], cl);
  return rod(k, [x, y, 1], [x, y, 4.6], .55, 'black') + q(4, -.5, 'pcb-edge') + q(4, 0, 'pcb-top') + q(1.4, .1, 'dark')
    + ball(k, c(-2.8, -2.8, .2), .45, 'bulb-on') + k.line([c(0, 2.1, .1), c(0, 3.4, .1)], 'mark') + k.line([c(2.1, 0, .1), c(3.4, 0, .1)], 'mark');
}

/* ---------- the runner: the same mannequin, side-on, one stride per 2π ---------- */
const flat = { scale: 1, at: (x, y, z) => [x + y * .22, -z + y * .1] };
export function runner(phase, speed = 1) {
  const L = [6.4, 6.3], s = speed, lean = .05 + .11 * s, limb = (a, b) => [[L[0] * Math.sin(a), -L[0] * Math.cos(a)], [L[0] * Math.sin(a) + L[1] * Math.sin(b), -L[0] * Math.cos(a) - L[1] * Math.cos(b)]];
  const leg = f => { const a = (.14 + .66 * Math.sin(f)) * s, bend = .06 + s * (.16 + 1.45 * Math.max(0, Math.cos(f + .4)) ** 1.25); return { pts: limb(a, a - bend), toe: a - bend * .55 }; };
  const near = leg(phase), far = leg(phase + Math.PI), hop = s * .55 * (1 - Math.cos(phase * 2 + .6)), hz = 2.3 + hop - Math.min(near.pts[1][1], far.pts[1][1]);
  const hip = [0, hz], sh = [8.4 * Math.sin(lean), hz + 8.4 * Math.cos(lean)], head = [sh[0] + .9, sh[1] + 4.5], o = [], p = (q, y) => [q[0], y, q[1]], add = (q, d) => [q[0] + d[0], q[1] + d[1]];
  const drawLeg = (g, y, m) => { const k1 = add(hip, g.pts[0]), an = add(hip, g.pts[1]), to = [an[0] + 2.7 * Math.cos(g.toe * .8), an[1] - .55 + 2.7 * Math.sin(g.toe * .8)]; o.push(rod(flat, p(hip, y * .5), p(k1, y), 1.4, m), rod(flat, p(k1, y), p(an, y), 1.12, m), rod(flat, p([an[0] - .3, an[1] - .6], y), p(to, y), .85, 'red'), ball(flat, p(k1, y), .95, 'joint')); return [k1, an]; };
  const drawArm = (f, y, m) => { const a = (-.12 - .72 * Math.sin(f)) * s, b = a + .12 + 1.45 * s, e = [sh[0] + 5.6 * Math.sin(a), sh[1] - 5.6 * Math.cos(a)], w = [e[0] + 5.2 * Math.sin(b), e[1] - 5.2 * Math.cos(b)]; o.push(rod(flat, p(sh, y), p(e, y), 1.05, m), rod(flat, p(e, y), p(w, y), .92, m), ball(flat, p(e, y), .85, 'joint')); return [e, w]; };
  const mid = t => [hip[0] + (sh[0] - hip[0]) * t, 0, hip[1] + (sh[1] - hip[1]) * t];
  drawArm(phase + Math.PI, -2.4, 'wood far'); drawLeg(far, -1.7, 'wood far');
  o.push(rod(flat, mid(.02), mid(.12), 2.1, 'wood mid'), ball(flat, mid(.36), 1.5, 'joint'), rod(flat, mid(.62), mid(.9), 2.75, 'wood mid'), rod(flat, p(sh, 0), p(head, 0), .75, 'wood far'), rod(flat, [head[0], 0, head[1] - .3], [head[0] + .35, 0, head[1] + .9], 2, 'wood'));
  const [kn, an] = drawLeg(near, 1.7, 'wood'), [el, wr] = drawArm(phase, 2.4, 'wood'), dots = [[sh, 2.4], [el, 2.4], [wr, 2.4], [hip, 1.7], [kn, 1.7], [an, 1.7]];
  o.push(ball(flat, p(sh, 2.4), 1.15, 'joint'), `<path class="pose-line" d="M${[hip, kn, an].map(q => flat.at(...p(q, 1.9)).map(f2)).join('L')}"/>`, ...dots.map(([q, y]) => ball(flat, p(q, y + .2), .5, 'pose-dot')));
  return `<ellipse class="run-shadow" cx=".8" cy="-.6" rx="${f2(6.2 - hop)}" ry="1"/>` + o.join('');
}
