// The light show: one swarm of lights that builds each project in the sky over Los Angeles.
// Every shape is an ordered set of dots, like a real drone show. The GPU moves each light between shapes, so nothing here runs per frame.
const TAU = Math.PI * 2;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const KINDS = { streets: 0, ribbon: 1, phone: 2, figure: 3, data: 4, week: 5, window: 6 };
const STRIDE = 20; // x y z code, then r g b brightness

// A shape collects dots: position (x right, y up, z toward you; about 2 tall), a code that tells the shader how the dot behaves, a color and a brightness
class Shape {
  constructor(kind, dot) { this.kind = kind; this.dot = dot; this.p = []; }
  add(x, y, z, c, b = 1, code = 0) { this.p.push([x, y, z, code, c[0], c[1], c[2], Math.min(255, b * 128)]); }
  line(a, b, gap, c, l = 1, code = 0) { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / gap)); for (let i = 0; i <= n; i++) this.add(...a.map((v, k) => v + (b[k] - v) * i / n), c, l, code); }
  // dots round a rounded rectangle
  rim(w, h, r, z, gap, c, l = 1, code = 0, cx = 0, cy = 0) {
    const a = w / 2 - r, b = h / 2 - r, arc = Math.PI * r / 2, sides = [2 * b, arc, 2 * a, arc, 2 * b, arc, 2 * a, arc], all = sides.reduce((s, v) => s + v), n = Math.round(all / gap);
    for (let i = 0; i < n; i++) {
      let d = i / n * all, k = 0; while (d > sides[k]) d -= sides[k++];
      const q = k >> 1, t = k % 2 ? d / r : 0, s = k % 2 ? 0 : d, C = [[a, b], [-a, b], [-a, -b], [a, -b]][q], T = q * Math.PI / 2 + t;
      const [x, y] = k % 2 ? [C[0] + Math.cos(T) * r, C[1] + Math.sin(T) * r] : [[a + r, -b + s], [a - s, b + r], [-a - r, b - s], [-a + s, -b - r]][q];
      this.add(cx + x, cy + y, z, c, l, code);
    }
  }
  // rings of dots round a limb from a to b, thicker at one end
  limb(a, b, ra, rb, gap, c, l = 1, code = 0, flat = 1) {
    const d = b.map((v, i) => v - a[i]), L = Math.hypot(...d), u = d.map(v => v / L), s = Math.abs(u[2]) > .9 ? [1, 0, 0] : [0, 0, 1];
    let e = [u[1] * s[2] - u[2] * s[1], u[2] * s[0] - u[0] * s[2], u[0] * s[1] - u[1] * s[0]]; const el = Math.hypot(...e); e = e.map(v => v / el);
    const f = [u[1] * e[2] - u[2] * e[1], u[2] * e[0] - u[0] * e[2], u[0] * e[1] - u[1] * e[0]], rows = Math.max(1, Math.round(L / gap));
    for (let i = 0; i <= rows; i++) { const t = i / rows, r = ra + (rb - ra) * t, n = Math.max(5, Math.round(TAU * r / gap)); for (let j = 0; j < n; j++) { const w = (j + (i % 2) / 2) / n * TAU, x = Math.cos(w) * r, y = Math.sin(w) * r * flat; this.add(...a.map((v, k) => v + d[k] * t + e[k] * x + f[k] * y), c, l, code); } }
  }
  ball(c0, r, gap, c, l = 1, code = 0, tall = 1) { const rows = Math.round(Math.PI * r / gap); for (let i = 0; i <= rows; i++) { const e = i / rows * Math.PI, n = Math.max(1, Math.round(TAU * Math.sin(e) * r / gap)); for (let j = 0; j < n; j++) { const a = (j + (i % 2) / 2) / n * TAU; this.add(c0[0] + Math.sin(e) * Math.cos(a) * r, c0[1] + Math.cos(e) * r * tall, c0[2] + Math.sin(e) * Math.sin(a) * r, c, l, code); } } }
  // draw on a tiny canvas and hang one light on every pixel
  screen(cols, rows, gap, cx, cy, z, paint, code = 0, l = 1) {
    const c = Object.assign(document.createElement('canvas'), { width: cols, height: rows }), x = c.getContext('2d', { willReadFrequently: true }); paint(x, cols, rows);
    const d = x.getImageData(0, 0, cols, rows).data;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const k = (j * cols + i) * 4, a = d[k + 3] / 255; if (a > .3) this.add(cx + (i - (cols - 1) / 2) * gap, cy - (j - (rows - 1) / 2) * gap, typeof z === 'function' ? z(cx + (i - (cols - 1) / 2) * gap) : z, [d[k], d[k + 1], d[k + 2]], l * a, typeof code === 'function' ? code(i, j) : code); }
  }
}

const DISPLAY = '"Special Gothic Expanded One", sans-serif', BODY = '"Instrument Sans", sans-serif';
const WHITE = hex('#FFFFFF'), ICE = hex('#CFE2FF'), BLUE = hex('#3E6BFF'), AMBER = hex('#FFB31F'), GREEN = hex('#48E07A'), PINK = hex('#FF6FE6'), RED = hex('#FF4A3A');

function ribbon(small) { // the opening: the city's lights take off and stream up over downtown, folding like silk. The shader has the same curve, with time in it
  const strands = small ? 17 : 27, rows = small ? 247 : 333, n = strands * rows, s = new Shape(KINDS.ribbon, small ? .0098 : .0068);
  for (let i = 0; i < n; i++) { const k = i % strands, v = k / (strands - 1) * 2 - 1, u = (Math.floor(i / strands) + (k * .618) % 1) / rows; s.add(-1.5 + 3 * u, -.55 + 1.1 * u + .27 * Math.sin(u * 8.2) + v * .22, v, WHITE, 1, u); }
  return s;
}

function phone(small) { // FitandFine: a phone reads a food label
  const g = small ? .0245 : .0204, s = new Shape(KINDS.phone, g * .37), W = small ? 40 : 48, H = small ? 81 : 97;
  for (const z of small ? [-.06, .06] : [-.08, -.027, .027, .08]) s.rim(1.08, 2.12, .17, z, g * .95, ICE, z > .05 ? 1.15 : .5);
  s.rim(.24, .06, .03, .07, g, ICE, .7, 0, 0, .945);
  s.screen(W, H, g, 0, -.03, .03, (x, w) => { // the label, one light to a pixel
    const u = w / 40; x.fillStyle = '#F4F7FF'; x.textBaseline = 'alphabetic';
    x.font = `700 ${8.6 * u}px ${BODY}`; x.fillText('Nutrition', 1 * u, 8 * u); x.fillRect(1 * u, 11 * u, w - 2 * u, 2 * u);
    x.font = `400 ${11 * u}px ${DISPLAY}`; x.fillStyle = '#FFC24A'; x.fillText('230', 1 * u, 27 * u); x.font = `700 ${7 * u}px ${BODY}`; x.fillText('cal', w - 1 * u - x.measureText('cal').width, 27 * u);
    x.fillStyle = '#F4F7FF'; x.fillRect(1 * u, 32 * u, w - 2 * u, 1 * u);
    [['Fat', .30, '#FF6A4A'], ['Carb', .95, '#5B8CFF'], ['Protein', .16, '#4BE07E']].forEach(([n, v, c], i) => { const y = (36 + i * 14) * u; x.fillStyle = '#E8EEFF'; x.font = `600 ${6.6 * u}px ${BODY}`; x.fillText(n, 1 * u, y + 5.4 * u); x.fillStyle = 'rgba(120,140,200,.42)'; x.fillRect(1 * u, y + 8 * u, w - 2 * u, 2.6 * u); x.fillStyle = c; x.fillRect(1 * u, y + 8 * u, (w - 2 * u) * v, 2.6 * u); });
  }, 1, 1);
  for (let i = -26; i <= 26; i++) for (const d of [0, 1]) s.add(i * .0265, d * .016, .2, hex('#6CFFB0'), 2, 2); // the scan line
  for (const [a, b] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) { const x = a * .76, y = b * 1.0; s.line([x, y, .3], [x - a * .22, y, .3], g, AMBER, 1.5, 3); s.line([x, y, .3], [x, y - b * .22, .3], g, AMBER, 1.5, 3); }
  // when it's done: a tick in a circle
  for (const r of [.27, .295]) for (let i = 0; i < 70; i++) s.add(.86 + Math.cos(i / 70 * TAU) * r, -.62 + Math.sin(i / 70 * TAU) * r, .34, GREEN, 1.5, 4);
  for (const o of [0, .03]) { s.line([.72, -.63 + o, .34], [.82, -.73 + o, .34], .02, GREEN, 1.6, 4); s.line([.82, -.73 + o, .34], [1.0, -.51 + o, .34], .02, GREEN, 1.6, 4); }
  return s;
}

// 5 by 7 numerals; each dot remembers which numerals it's part of
const NUM = ['01110100011001110101110011000101110', '00100011000010000100001000010001110', '01110100010000100110010001000011111', '11111000100010000010000011000101110', '00010001100101010010111110001000010', '11111100001111000001000011000101110', '00110010001000011110100011000101110', '11111000010001000100010000100001000', '01110100011000101110100011000101110', '01110100011000101111000010001001100'];
export const ELBOW = [.315, .24, 0];
function figure(small) { // FitForm: a figure curls two dumbbells, and the count goes up when the rep is finished
  const g = small ? .042 : .029, s = new Shape(KINDS.figure, g * .34), B = hex('#8FB4FF'), [ex, ey] = ELBOW, sx = .25, sy = .56;
  s.ball([0, .83, .01], .115, g, B, .95, 0, 1.18); s.limb([0, .72, 0], [0, .63, 0], .05, .06, g, B, .8);
  for (let y = .62; y > .02; y -= g) { const t = (.62 - y) / .6, w = t < .12 ? .15 + t * .75 : t < .7 ? .24 - (t - .12) * .155 : .15 + (t - .7) * .08, n = Math.round(TAU * w * .82 / g); for (let j = 0; j < n; j++) { const a = (j + (Math.round(y / g) % 2) / 2) / n * TAU; s.add(Math.cos(a) * w, y, Math.sin(a) * w * .58, B, .8); } }
  for (const m of [-1, 1]) {
    s.limb([m * sx, sy, 0], [m * ex, ey, 0], .062, .046, g, B, .95);
    s.limb([m * .095, .02, 0], [m * .125, -.44, .02], .098, .06, g, B, .8); s.limb([m * .125, -.44, .02], [m * .135, -.9, -.02], .062, .036, g, B, .8); s.limb([m * .135, -.93, -.05], [m * .15, -.94, .14], .04, .032, g, B, .8);
    const c = m > 0 ? 1 : 2, H = ey - .30; // forearm and dumbbell swing about the elbow
    s.limb([m * ex, ey, 0], [m * ex, H, 0], .044, .032, g, B, 1.05, c); s.limb([m * ex - .13, H - .02, 0], [m * ex + .13, H - .02, 0], .012, .012, g, AMBER, 1.2, c);
    for (const e of [-1, 1]) for (const [o, r] of [[.10, .062], [.125, .075], [.15, .062]]) for (let i = 0, n = Math.round(TAU * r / (g * .8)); i < n; i++) s.add(m * ex + e * o, H - .02 + Math.cos(i / n * TAU) * r, Math.sin(i / n * TAU) * r, AMBER, 1.5, c);
    // what the camera sees: joints, bones and the angle at the elbow
    const J = PINK, z = .10; for (const [x, y] of [[m * sx, sy], [m * .10, .02], [m * .125, -.44], [m * .135, -.88]]) for (let i = 0; i < 9; i++) s.add(x + (i ? Math.cos(i / 8 * TAU) * .024 : 0), y + (i ? Math.sin(i / 8 * TAU) * .024 : 0), z, J, 2);
    s.line([m * sx, sy, z], [m * ex, ey, z], .021, J, 1.7); s.line([m * ex, ey, .0], [m * ex, H, .0], .021, J, 1.7, c + 20); s.line([m * sx, sy, z], [m * .10, .02, z], .024, J, 1.2); s.line([m * .10, .02, z], [m * .125, -.44, z], .024, J, 1.2); s.line([m * .125, -.44, z], [m * .135, -.88, z], .024, J, 1.2);
    for (let i = 0; i <= 26; i++) s.add(m * ex, ey, 0, GREEN, 1.7, (m > 0 ? 3 : 4) + i / 26 * .95);
  }
  s.line([-sx, sy, .1], [sx, sy, .1], .024, PINK, 1.4); s.line([-.1, .02, .1], [.1, .02, .1], .024, PINK, 1.4);
  const k = small ? 2 : 3, q = .062; // the count
  for (const [d, x0] of [[1, .74], [0, 1.16]]) for (let i = 0; i < 35; i++) { let mask = 0; NUM.forEach((n, j) => { if (n[i] === '1') mask |= 1 << j; }); if (mask) for (let a = 0; a < k * k; a++) s.add(x0 + (i % 5) * q + (a % k) * q / k, .72 - (i / 5 | 0) * q - (a / k | 0) * q / k, .05, WHITE, 1.5, 100 + mask + d * 1024); }
  return s;
}

function data(small) { // Chat-DB: ask in English, and the database answers
  const g = small ? .05 : .033, s = new Shape(KINDS.data, g * .33), r = .66, tier = .44, step = .55, y0 = -.98; let seed = 5; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let k = 0; k < 3; k++) {
    const rows = Math.round(tier / g), n = Math.round(TAU * r / g), b = y0 + k * step;
    for (let j = 0; j <= rows; j++) { let run = 0, on = 0; for (let i = 0; i < n; i++) { if (run-- <= 0) { run = 2 + R() * 9; on = R(); } const edge = j === 0 || j === rows, a = i / n * TAU; s.add(Math.cos(a) * r, b + j / rows * tier, Math.sin(a) * r, edge ? ICE : on > .86 ? AMBER : on > .4 ? hex('#5E8BFF') : hex('#2F4FE8'), edge ? 1.25 : on > .4 ? .95 : .4, k + 1); } }
    for (let q = r - g; q > .06; q -= g * (k === 2 ? 1 : 2.4)) { const m = Math.round(TAU * q / g); for (let i = 0; i < m; i++) { const a = i / m * TAU; s.add(Math.cos(a) * q, b + tier, Math.sin(a) * q, hex('#7FA4FF'), k === 2 ? .62 : .4, k + 1); } }
  }
  const cx = .56, cy = 1.33, w = 1.24, h = .82; s.rim(w, h, .16, .5, g * .8, ICE, 1.3, 10, cx, cy); s.line([cx - .52, cy - h / 2, .5], [cx - .72, cy - h / 2 - .2, .5], g * .8, ICE, 1.3, 10); s.line([cx - .72, cy - h / 2 - .2, .5], [cx - .32, cy - h / 2, .5], g * .8, ICE, 1.3, 10);
  const say = (lines, c, code) => { const n = small ? 44 : 52, m = Math.round(n * .64); s.screen(n, m, 1.08 / n, cx, cy, .5, (x, W, H) => {
    x.fillStyle = c; x.textBaseline = 'alphabetic'; x.letterSpacing = '1px'; let f = H * .5; do x.font = `700 ${f -= .5}px ${BODY}`; while (Math.max(...lines.map(t => x.measureText(t).width)) > W); lines.forEach((t, i) => x.fillText(t, Math.round((W - x.measureText(t).width + 1) / 2), Math.round(H * (.42 + i * .5)))); }, code, small ? .9 : 1.1); };
  say(['Most', 'stock?'], '#FFFFFF', 11); say(['Clothing', '800'], '#FFC24A', 12);
  return s;
}

export const CELL = .345; // how far a double-booked shift has to move
function week(small) { // the portal: a week of shifts fills in, and a double booking moves to a free slot
  const s = new Shape(KINDS.week, .009), n = small ? 9 : 13, gap = CELL / (n + (small ? 1.5 : 2)), bend = x => .16 * x * x, m = 6, top = .62; s.dot = gap * .37;
  'MTWTFSS'.split('').forEach((d, i) => s.screen(n, n, gap, (i - 3) * CELL, top + .27, bend((i - 3) * CELL), (x, w, h) => { x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${h}px ${BODY}`; x.fillText(d, w / 2, h / 2 + 1); }, 0, 1.3));
  const C = ['#5B8CFF', '#FFB52E', '#48E07A', '#FF6FE6', '#8F6BFF', '#4AD8E8'].map(hex), H = .27, rows = Math.round(n * .74);
  const block = (u, v, c, code, l = 1) => { for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const e = i === 0 || j === 0 || i === n - 1 || j === rows - 1, k = (i === 0 || i === n - 1) && (j === 0 || j === rows - 1); if (!k) { const x = (u - 3) * CELL + (i - (n - 1) / 2) * gap; s.add(x, top - v * H - (j - (rows - 1) / 2) * gap, bend(x) + (code >= 10 ? .1 : 0), c, l * (e ? 1.5 : .62), code); } } };
  const plan = ['0.12.3.', '14.05..', '.2314.5', '50..214', '3.415.0', '.52.034'], all = [];
  plan.forEach((row, v) => [...row].forEach((c, u) => (c === '.' ? s.rim(gap * (n - 1), gap * (rows - 1), gap * 1.4, bend((u - 3) * CELL), gap * 1.05, hex('#6E7BC8'), .42, 0, (u - 3) * CELL, top - v * H) : all.push([u, v, C[+c]]))));
  all.sort((a, b) => (a[0] * 1.7 + a[1]) - (b[0] * 1.7 + b[1])).forEach(([u, v, c], i) => block(u, v, c, 1 + i / all.length * .98));
  block(4, 2, WHITE, 10, 1.5); // Friday's third slot is taken; Saturday's is free
  return s;
}

/* ---------- pack every shape to the same number of lights ---------- */
export async function makeLights({ small }) {
  try { await Promise.all([document.fonts.load(`40px ${DISPLAY}`), document.fonts.load(`700 20px ${BODY}`)]); } catch {}
  const rest = () => new Promise(r => setTimeout(r)), shapes = [null]; for (const draw of [ribbon, phone, figure, data, week]) { shapes.push(draw(small)); await rest(); } shapes.push(null); // a breath between shapes, so the page stays quick to the touch
  const N = Math.max(...shapes.map(s => (s ? s.p.length : 0)));
  const buf = new ArrayBuffer(N * shapes.length * STRIDE), f = new Float32Array(buf), b = new Uint8Array(buf), rnd = new Float32Array(N * 4); let q = 9; const R = () => (q = q * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < N * 4; i++) rnd[i] = R();
  const info = []; for (const [k, s] of shapes.entries()) {
    let p, size = [1, 1];
    if (s) { p = s.p; const xs = p.map(v => v[0]), ys = p.map(v => v[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); for (const v of p) { v[0] -= (x0 + x1) / 2; v[1] -= (y0 + y1) / 2; } size = [x1 - x0, y1 - y0]; s.mid = [(x0 + x1) / 2, (y0 + y1) / 2]; }
    else if (k === 0) { const c = [hex('#FF9A3C'), hex('#FFD9A0'), hex('#FFB05A')]; p = Array.from({ length: N }, () => { const a = Math.round((R() - .42) * 13) * 112, v = -300 + R() * 2300, x = R() < .62; return [x ? a + (R() - .5) * 10 : (R() - .42) * 1450, x ? v : Math.round(v / 176) * 176 + 14 + (R() - .5) * 8, 2 + R() * 8, 0, ...c[R() * 3 | 0], 50 + R() * 90]; }); } // the streets they lift off from
    else p = Array.from({ length: N }, (_, i) => [R() - .5, R() - .5, R() - .5, i / N, ...(R() < .5 ? AMBER : ICE), 60 + R() * 90]); // and the lit window they fly into
    if (s) p.sort((a, b) => (a[1] + a[0] * .35) - (b[1] + b[0] * .35)); else if (k === 0) p.sort((a, b) => b[1] - a[1]);
    // a shape with fewer dots than there are lights: the extra ones wait dark on top of the others
    const step = p.length / N; for (let i = 0; i < N; i++) { const v = p[Math.floor(i * step)], first = i === 0 || Math.floor(i * step) !== Math.floor((i - 1) * step), o = (k * N + i) * 5; f[o] = v[0]; f[o + 1] = v[1]; f[o + 2] = v[2]; f[o + 3] = v[3]; b.set([v[4], v[5], v[6], first ? v[7] : 0], o * 4 + 16); }
    info.push({ kind: s ? s.kind : k === 0 ? KINDS.streets : KINDS.window, dot: s ? s.dot : 0, size, mid: s?.mid || [0, 0], used: Math.min(p.length, N) }); await rest();
  }
  return { N, buf, rnd, info, stride: STRIDE };
}

/* ---------- how each light moves ---------- */
export const LIGHT_V = common => common + `
layout(location=0) in vec4 pa; layout(location=1) in vec4 ca; layout(location=2) in vec4 pb; layout(location=3) in vec4 cb; layout(location=4) in vec4 rnd;
uniform vec4 A,B; uniform vec3 At,Bt; uniform vec2 Am,Bm; // center and size; which shape, its turn and dot size; the middle it was drawn around
uniform vec2 view; uniform float m,m0,proj,fade,many; uniform vec2 since; uniform vec4 trail[10]; uniform vec4 burst;
out vec3 K; out vec4 Q;
float sat(float x){return clamp(x,0.,1.);} float ss(float a,float b,float x){return smoothstep(a,b,x);} mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 place(vec4 o,vec4 inf,vec3 at,vec2 mid,vec4 col,float t,out vec3 c){
  vec3 p=o.xyz+vec3(mid,0.); float w=o.w; int k=int(at.x+.5); c=pow(col.rgb,vec3(2.2))*col.a*2.;
  if(k==0){c*=(.7+.3*sin(time*2.+rnd.x*40.))*1.2;return p;}
  if(k==6){ // a stream of light, down through the open window
    float s=fract(w+time*.10),q=1.-s; vec3 P=q*q*vec3(-60.,60.,250.)+2.*q*s*vec3(40.,150.,40.)+s*s*vec3(0.,2.8,1.7); float a=s*9.+rnd.x*6.28,rr=q*(26.+34.*rnd.y)+.5; P+=vec3(cos(a)*rr,sin(a)*rr*.6,sin(a)*rr*.8); c*=ss(0.,.10,s)*ss(1.,.93,s)*.8*step(rnd.z,.45); return P;}
  if(k==1){ // lights run up the ribbon while it sways and turns over, and thin out at both ends
    float a=fract(w+t*.022),v=o.z,r=a*6.4-t*.19+.4,wide=(.07+.27*(.5+.5*sin(a*7.-t*.24+1.)))*(.3+.7*ss(0.,.35,a))*(1.+.6*a);
    p=vec3(-1.5+3.*a+.10*sin(a*6.+t*.21),-.55+1.1*a+.27*sin(a*8.2-t*.31),.5*sin(a*5.+t*.17)); p+=v*wide*vec3(.40*sin(r),cos(r),1.2*sin(r));
    float q=fract(a*1.2-t*.10)-.5,h=a+v*.10; c=mix(mix(vec3(2.6,1.15,.28),vec3(2.3,.62,1.25),ss(.12,.52,h)),vec3(.72,.95,2.7),ss(.48,.95,h))*(.42+1.1*exp(-q*q*60.))*(1.-.4*v*v)*ss(0.,.16,a)*ss(1.,.74,a)*step(.01,col.a);}
  else if(k==2){
    float u=fract(t/6.2),y=mix(.98,-.92,ss(.10,.56,u)),on=ss(.04,.09,u)*(1.-ss(.55,.60,u)),done=ss(.60,.66,u)*(1.-ss(.95,1.,u));
    if(w>.5&&w<1.5){float seen=max(step(y,p.y)*step(.06,u),ss(.56,.6,u))*(1.-ss(.96,1.,u)); c*=mix(.24,1.15,seen); float d=p.y-y; c+=vec3(.25,1.6,.7)*exp(-d*d*260.)*on*(.4+c); p.z+=.10*exp(-d*d*60.)*on;}
    else if(w>1.5&&w<2.5){p.y+=y;c*=on;} else if(w>2.5&&w<3.5){c*=mix(.55,1.3,on); p.xy*=1.-.05*on;}
    else if(w>3.5){c*=done; p.z+=.10*done;}
  }
  else if(k==3){
    float T=2.6,ph=fract(t/T),a=mix(.16,2.45,.5-.5*cos(ph*6.2832)); vec2 E=vec2(${ELBOW[1].toFixed(3)},0.); float j=w>19.5?w-20.:w;
    if(w>99.5){float v=w-100.,ten=step(1023.5,v); int mask=int(v-ten*1024.+.5),n=int(mod(floor(t/T),100.)),d=ten>.5?n/10:n-(n/10)*10; c*=float((mask>>d)&1)*(1.+1.6*exp(-ph*7.));}
    else if(j>.5&&j<2.5){vec2 q=vec2(p.y,p.z)-E; q=mat2(cos(a),sin(a),-sin(a),cos(a))*q; p.y=q.x+E.x; p.z=q.y+E.y+(w>19.5?.06:0.);}
    else if(w>2.9&&w<5.){float f=fract(w)/.95*3.1416*.86; float o=.13; c*=step(f,a); p.y+=-cos(f)*o; p.z+=sin(f)*o;}
  }
  else if(k==4){
    if(w<9.){float d=mod(w,2.)<.5?-1.:1.; p.xz=rot(d*t*.32)*p.xz;
      float u=fract(t/6.),y=mix(1.05,-1.25,ss(.22,.5,u)),b=p.y-y; float on=ss(.18,.24,u)*(1.-ss(.5,.55,u)); c*=.72+on*4.*exp(-b*b*150.); c*=1.+1.1*ss(.55,.6,u)*(1.-ss(.6,.8,u));}
    else{float u=fract(t/6.); if(w>10.5&&w<11.5)c*=(1.-ss(.56,.60,u))*ss(p.x*.05+.02,p.x*.05+.05,u); else if(w>11.5)c*=ss(.60,.64,u)*(1.-ss(.96,1.,u))*1.3;}
  }
  else if(k==5){
    float u=fract(t/9.);
    if(w>9.5){float a=ss(.46,.50,u),mv=ss(.60,.70,u); mv=mv*mv*(3.-2.*mv); float bad=a*(1.-ss(.60,.64,u)); p.x+=mv*${CELL.toFixed(3)}+bad*.018*sin(u*620.); p.z+=.10*sin(mv*3.1416)+.05; c=mix(vec3(2.6,.16,.10)*(.6+.8*step(.5,fract(u*20.))),vec3(.16,1.5,.42),step(.66,u))*dot(c,vec3(.33))*a*(1.-ss(.95,1.,u));}
    else if(w>.5){float on=ss((w-1.)*.36+.02,(w-1.)*.36+.05,u),pop=exp(-max(u-(w-1.)*.36-.03,0.)*42.)*on; c*=(on*(1.-ss(.95,1.,u)))*(1.+1.8*pop)+.05; p.z+=.12*(1.-on);}
  }
  p.xy-=mid; float a=at.y; p=vec3(p.x*cos(a)+p.z*sin(a),p.y,-p.x*sin(a)+p.z*cos(a));
  return inf.xyz+inf.w*p.xzy;
}
vec3 fly(vec3 a,vec3 b,float x,out float e,out float env){ // out of one shape in a long rope of light, round the sky, and into the next from the ground up
  float ord=float(gl_InstanceID)/many,d=.52*(ord*.86+rnd.x*.14); e=sat(x*1.52-d); e=e*e*(3.-2.*e); env=4.*e*(1.-e);
  vec3 p=mix(a,b,e); float big=mix(A.w,B.w,e)*(At.x<.5?.5:1.);
  float g=ord*7.+e*5.4+rnd.y*.55,rr=env*big*(.34+.30*rnd.z*rnd.z); // neighbors take nearly the same path, so the lights read as strands
  p+=vec3(cos(g)*rr*1.25,sin(g)*rr,sin(g*.5+1.)*rr*.42+env*env*big*.16); return p;
}
void main(){
  vec3 c1,c2; vec3 a=place(pa,A,At,Am,ca,since.x,c1),b=place(pb,B,Bt,Bm,cb,since.y,c2); float e,env,e0,v0; vec3 P=fly(a,b,m,e,env),P0=fly(a,b,m0,e0,v0);
  vec3 c=mix(c1,c2,ss(.12,.88,e)); float lum=dot(max(c1,c2),vec3(.33)); c=mix(c,max(c,max(c1,c2)*.55+vec3(.05,.04,.07)),env*.8);
  c*=.86+.14*sin(time*3.1+rnd.z*50.);
  vec4 h=M*vec4(P,1.),h0=M*vec4(P0,1.); vec2 n=h.xy/h.w,n0=h0.xy/h0.w,asp=vec2(view.x/view.y,1.);
  vec2 s=vec2(0.); for(int i=0;i<10;i++){float k=trail[i].z; if(k<=0.)continue; vec2 d=(n-trail[i].xy)*asp; float r2=dot(d,d); vec2 dir=d/(sqrt(r2)+1e-4); s+=(dir*1.0+vec2(-dir.y,dir.x)*(.7*sign(rnd.x-.35)))*exp(-r2*95.)*k*(.35+rnd.y);}
  if(burst.w>0.){float t=burst.z; vec2 d=(n-burst.xy)*asp; float r=length(d); vec2 dir=normalize(d+vec2(rnd.x-.5,rnd.y-.5)*.12); float f=ss(0.,.10,t-r*.16)*exp(-max(t-r*.16,0.)*2.1); s+=(dir*(.16+.42*rnd.z)+vec2(rnd.w-.5,rnd.x-.5)*.10)*f*2.*burst.w; s.y-=f*t*.22; c*=1.+1.5*f; c+=vec3(1.4,.62,.16)*f*rnd.w*dot(c,vec3(.33));}
  float sl=length(s); if(sl>0.){s*=.22/(.22+sl)*1.; c*=1.+2.2*ss(0.,.10,sl);} n+=s/asp; n0+=s*.72/asp;
  float r=mix(At.x<.5||At.x>5.5?1.5:At.z*A.w,Bt.x>5.5?.42:Bt.z*B.w,e)*proj/h.w*view.y*.5; r*=mix(1.,.72,env); r=max(r,.62*view.y/900.);
  vec2 px=(n-n0)*view*.5; float L=min(length(px),view.y*.07); vec2 dir=L>.01?px/length(px):vec2(1.,0.); float R=r*2.3+1.; 
  vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vec2 o=dir*(q.x*(R+L*.5)-L*.5)+vec2(-dir.y,dir.x)*q.y*R;
  K=c*fade*1.55/pow(1.+L/(r*2.),.8); Q=vec4(q.x*(R+L*.5),q.y*R,L*.5,r);
  gl_Position=vec4((n+o*2./view)*h.w,h.z,h.w); if(dot(K,vec3(1.))<.004||h.w<.02)gl_Position=vec4(2.,2.,2.,1.);
}`;
export const LIGHT_F = `#version 300 es
precision highp float; in vec3 K; in vec4 Q; out vec4 o; uniform float hdr;
void main(){float x=max(abs(Q.x)-Q.z,0.),d=length(vec2(x,Q.y))/Q.w; float i=exp(-d*d*1.9)+.05*max(0.,1.-d*.42); i*=Q.z>.5?mix(.22,1.,smoothstep(-Q.z,Q.z,Q.x)):1.; vec3 c=K*i; o=vec4(hdr>.5?c:c*.35,0.);}`;
