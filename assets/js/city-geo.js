// Los Angeles at dusk, built from numbers. No model files and no textures to download.
// Meters. u runs right, v comes toward the opening camera, z is up.
// The origin is the middle of the workbench, so everything close to the end of the flight is precise.
export const GROUND = -34, FV = 2.6; // street level, and the loft's window wall
const STRIDE = 32;

export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const bump = (x, w) => Math.exp(-x * x / (w * w));

// The freeway's path. The ground shader has the same line of math.
export const freeway = v => -230 + 560 * sm(600, 3600, v) - 130 * Math.sin(v * .0021);

export const KIND = { plain: 0, facade: 1, hill: 2, loft: 3, glow: 4, ground: 5 };

class Batch {
  constructor(verts) {
    this.buf = new ArrayBuffer(verts * STRIDE); this.f = new Float32Array(this.buf); this.b = new Uint8Array(this.buf); this.i8 = new Int8Array(this.buf);
    this.idx = new Uint32Array(verts * 1.8 | 0); this.n = 0; this.m = 0; this.max = verts;
  }
  vert(p, n, q, o) {
    const i = this.n * 8, j = this.n * STRIDE, c = o.color;
    this.f[i] = p[0]; this.f[i + 1] = p[1]; this.f[i + 2] = p[2];
    this.i8[j + 12] = n[0] * 127; this.i8[j + 13] = n[1] * 127; this.i8[j + 14] = n[2] * 127;
    this.f[i + 4] = q[0]; this.f[i + 5] = q[1];
    this.b[j + 24] = c[0] * 255; this.b[j + 25] = c[1] * 255; this.b[j + 26] = c[2] * 255; this.b[j + 27] = (o.seed || 0) * 255;
    this.b[j + 28] = o.kind || 0; this.b[j + 29] = (o.emi || 0) * 255; this.b[j + 30] = (o.lit || 0) * 255; this.b[j + 31] = (o.sway || 0) * 255;
    return this.n++;
  }
  tri(a, b, c) { this.idx[this.m++] = a; this.idx[this.m++] = b; this.idx[this.m++] = c; }
  quad(p, n, o, q = [[0, 0], [1, 0], [1, 1], [0, 1]]) {
    if (this.n + 4 > this.max) return;
    const a = p.map((v, i) => this.vert(v, n, q[i], Array.isArray(o) ? o[i] : o));
    this.tri(a[0], a[1], a[2]); this.tri(a[0], a[2], a[3]);
  }
  // A block seen from the front. Its back never faces the camera, so it isn't drawn.
  box(u, v, z, w, d, h, o, top = o) {
    const l = u - w / 2, r = u + w / 2, f = v + d / 2, b = v - d / 2, t = z + h;
    this.quad([[l, f, z], [r, f, z], [r, f, t], [l, f, t]], [0, 1, 0], o, [[0, 0], [w, 0], [w, h], [0, h]]);
    if (l > -200) this.quad([[l, b, z], [l, f, z], [l, f, t], [l, b, t]], [-1, 0, 0], o, [[0, 0], [d, 0], [d, h], [0, h]]);
    if (r < 200) this.quad([[r, f, z], [r, b, z], [r, b, t], [r, f, t]], [1, 0, 0], o, [[0, 0], [d, 0], [d, h], [0, h]]);
    if (top) this.quad([[l, f, t], [r, f, t], [r, b, t], [l, b, t]], [0, 0, 1], { ...top, kind: top.kind === KIND.facade ? KIND.plain : top.kind });
  }
  // An upright prism or cone, front half only.
  prism(u, v, z, r0, r1, h, n, o, cap) {
    const ring = (r, zz) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * i / n; return [u - Math.cos(a) * r, v + Math.sin(a) * r, zz]; });
    const a = ring(r0, z), b = ring(r1, z + h), step = Math.PI * Math.max(r0, r1) / n;
    for (let i = 0; i < n; i++) {
      const m = Math.PI * (i + .5) / n;
      this.quad([a[i], a[i + 1], b[i + 1], b[i]], [-Math.cos(m), Math.sin(m), 0], o, [[i * step, 0], [(i + 1) * step, 0], [(i + 1) * step, h], [i * step, h]]);
    }
    if (cap) for (let i = 0; i < n; i++) this.quad([b[i], b[i + 1], [u, v - r1 * .4, z + h], [u, v - r1 * .4, z + h]], [0, 0, 1], cap);
  }
  dome(u, v, z, r, o, rows = 7, n = 14) {
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) {
      const at = (x, y) => { const a = Math.PI * x / n, e = Math.PI / 2 * y / rows; return [-Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)]; };
      const c = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], nn = at(i + .5, j + .5);
      this.quad(c.map(p => [u + p[0] * r, v + p[1] * r, z + p[2] * r]), nn, o);
    }
  }
}

export function hillAt(narrow) {
  const ou = narrow ? -24 : -86;
  return (u, v) => {
    const n = Math.sin(u * .021 + v * .013) * 5 + Math.sin(u * .047 - v * .031) * 2.4 + Math.sin(u * .11 + v * .09) * .9;
    let h = GROUND - 3 + 140 * sm(1950, 2850, v + n * 6) + 40 * sm(2960, 3260, v) + n * sm(2000, 2500, v);
    h += (narrow ? 34 : 46) * bump(u - (narrow ? 34 : 62), narrow ? 22 : 44) * bump(v - 3150, 120);
    h += 18 * bump(u - 230, 160) * bump(v - 2700, 260) + 22 * bump(u + 330, 170) * bump(v - 2760, 240);
    const w = bump(u - ou, 62) * bump(v - 2888, 62);
    return h + (126 - h) * Math.min(1, w * 1.5);
  };
}

export function buildCity({ narrow = false, small = false } = {}) {
  const B = new Batch(small ? 170000 : 330000), R = rng(7), K = KIND, hill = hillAt(narrow);
  const P = []; // points of light: u v z, r g b, size, mode, phase, speed
  const light = (u, v, z, c, size, mode = 0, phase = R(), speed = 0) => P.push(u, v, z, c[0], c[1], c[2], size, mode, phase, speed);
  const SODIUM = [1, .56, .22], LED = [1, .83, .62], WHITE = [.92, .95, 1], RED = [1, .1, .06];
  const pick = a => a[R() * a.length | 0], roof = { color: [.20, .20, .26], kind: 0 };

  B.quad([[-26000, 3600, GROUND], [26000, 3600, GROUND], [26000, -15000, GROUND], [-26000, -15000, GROUND]], [0, 0, 1], { color: [.1, .1, .14], kind: K.ground });

  /* ---------- downtown ---------- */
  const STONE = [[.60, .52, .47], [.50, .44, .43], [.66, .58, .50], [.40, .36, .40], [.55, .38, .32]], GLASS = [[.20, .25, .38], [.15, .18, .28], [.26, .28, .36], [.13, .17, .25]];
  const tower = (u, v, w, d, h, color, lit, o = {}) => {
    const f = { color, kind: K.facade, seed: R(), lit };
    B.box(u, v, GROUND, w, d, h, f, roof);
    if (o.set) B.box(u, v, GROUND + h, w * o.set, d * o.set, h * .09, f, roof);
    B.box(u + w * (R() - .5) * .4, v - 3, GROUND + h, w * (.16 + R() * .2), d * .3, 2 + R() * 3, roof);
    if (h > 150) light(u + w * .12, v, GROUND + h + 12 + (o.set ? h * .09 : 0), RED, 5, 3);
    return GROUND + h;
  };
  // US Bank Tower: round, stepped, with the lit crown
  { const u = 64, v = -560, f = { color: [.62, .58, .58], kind: K.facade, seed: .43, lit: .5 };
    let z = GROUND; for (const [r0, h] of [[31, 208], [28, 34], [24.5, 26], [20, 16]]) { B.prism(u, v, z, r0, r0, h, 12, f, roof); z += h; }
    B.prism(u, v, z, 18.5, 18.5, 13, 14, { color: [.86, .93, 1], kind: K.glow, emi: .72 }, { color: [.75, .85, 1], kind: K.glow, emi: .55 });
    for (let i = 0; i < 5; i++) light(u - 16 + i * 8, v + 17, z + 9, [.8, .9, 1], 13); light(u, v, z + 18, RED, 5, 3); }
  // Wilshire Grand: the sail and the spire
  { const u = 372, v = -640, z = tower(u, v, 44, 34, 268, [.22, .27, .40], .42);
    for (let i = 0; i < 14; i++) { const t = i / 14, w = 44 * Math.cos(t * 1.35); B.box(u + (44 - w) / 2, v, z + i * 2.5, w, 20, 2.5, { color: [.45, .62, 1], kind: K.glow, emi: .34 + t * .25 }, null); }
    B.prism(u + 17, v, z + 30, 1.5, .4, 46, 4, { color: [.8, .86, 1], kind: K.glow, emi: .5 }); light(u + 17, v, z + 77, RED, 6, 3); }
  // City Hall: white, stepped, floodlit, with the pyramid
  { const u = -430, v = -420, f = { color: [.95, .88, .76], kind: K.facade, seed: .12, lit: .34, emi: .3 }, p = { color: [1, .9, .74], kind: K.glow, emi: .42 };
    B.box(u, v, GROUND, 96, 60, 38, f, roof); B.box(u, v, GROUND + 38, 46, 40, 16, f, p); B.box(u, v, GROUND + 54, 30, 30, 62, f, p); B.box(u, v, GROUND + 116, 23, 23, 12, p); B.prism(u, v, GROUND + 128, 15, 1, 17, 4, p); light(u, v + 14, GROUND + 122, LED, 22); light(u, v, GROUND + 146, RED, 5, 3); }
  for (const [u, v, w, d, h, c, lit, o] of [
    [190, -600, 47, 33, 262, [.16, .15, .19], .46], [-52, -640, 46, 40, 229, [.48, .42, .44], .5, { set: .7 }], [-128, -600, 42, 40, 176, [.50, .44, .46], .5, { set: .7 }],
    [10, -700, 44, 38, 226, [.20, .28, .44], .56, { set: .74 }], [126, -770, 46, 40, 224, [.40, .30, .30], .44], [262, -690, 40, 38, 221, [.62, .60, .58], .5, { set: .8 }],
    [-196, -700, 44, 36, 220, [.30, .25, .28], .48], [-262, -640, 40, 34, 167, [.33, .27, .29], .46], [318, -740, 40, 36, 213, [.17, .18, .22], .5], [430, -760, 40, 36, 205, [.17, .18, .22], .42],
    [300, -560, 46, 30, 148, [.28, .34, .46], .58], [484, -600, 42, 32, 166, [.24, .31, .45], .6], [548, -700, 38, 30, 142, [.36, .34, .42], .5], [-18, -470, 36, 30, 128, [.56, .48, .44], .4],
    [-322, -560, 40, 34, 122, [.44, .38, .42], .48], [610, -600, 40, 30, 118, [.26, .32, .44], .6], [128, -450, 34, 30, 112, [.34, .30, .36], .5], [-92, -430, 34, 32, 96, [.62, .52, .44], .36],
  ]) tower(u, v, w, d, h, c, lit, o);
  for (let i = 0; i < (small ? 150 : 280); i++) {
    const u = (R() + R() - 1) * 1150, v = -70 - R() * 1150; if (Math.abs(u) < 52 && v > -130) continue;
    const h = 16 + 78 * R() * R() * bump(u - 60, 560) * sm(-40, -320, v) + 14 * R();
    tower(u, v, 22 + R() * 24, 20 + R() * 18, h, pick(R() < .3 ? GLASS : STONE), .3 + R() * .25);
  }

  for (let i = 0; i < 46; i++) { const u = (i % 2 ? 1 : -1) * (58 + (i >> 1) * 23 + R() * 6), v = -18 - R() * 34; if (Math.abs((Math.abs(u) + 56) % 112 - 56) > 20) B.box(u, v, GROUND, 17 + R() * 5, 18 + R() * 8, 11 + R() * 20, { color: pick(STONE), kind: K.facade, seed: R(), lit: .3 + R() * .25 }, roof); }

  /* ---------- the basin ---------- */
  const A = 112, C = 176, houses = small ? 2300 : 5200;
  for (let i = 0; i < houses; i++) {
    const near = i < houses * .5, v = near ? 22 + R() * 900 : 600 + R() * 1750, span = 260 + v * .62, a = Math.round((R() - .5) * 2 * span / A), b = Math.floor(v / C);
    const edge = R() < .5 ? -1 : 1, u = a * A + A / 2 + edge * (14 + R() * 20), vv = b * C + 36 + R() * (C - 44); // stay inside the block
    if (Math.abs(u - freeway(vv)) < 46 || vv < 30 || hill(u, vv) > GROUND + 4) continue;
    const avenue = R() < .16, h = avenue ? 10 + R() * (Math.abs(u) < 70 ? 8 : 26) : 4.5 + R() * 5, w = avenue ? 18 + R() * 14 : 10 + R() * 8;
    B.box(u, vv, GROUND, w, w * (.7 + R() * .5), h, { color: pick(STONE), kind: K.facade, seed: R(), lit: .16 + R() * .24 }, { color: pick([[.30, .24, .25], [.24, .23, .29], [.34, .29, .30], [.18, .18, .24]]) });
  }

  /* ---------- the hillside and Griffith Observatory ---------- */
  const U0 = -760, U1 = 760, V0 = 1900, V1 = 3420, NU = small ? 70 : 120, NV = small ? 70 : 120, G = [];
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const s = i / NU * 2 - 1, u = (U0 + U1) / 2 + Math.sign(s) * Math.pow(Math.abs(s), 1.6) * U1, v = V0 + (V1 - V0) * j / NV, z = hill(u, v), e = 3;
    const gx = (hill(u + e, v) - z) / e, gy = (hill(u, v + e) - z) / e, L = Math.hypot(gx, gy, 1);
    G.push(B.vert([u, v, z], [-gx / L, -gy / L, 1 / L], [0, 0], { color: [.15, .13, .14], kind: K.hill }));
  }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = G[j * (NU + 1) + i], b = a + 1, c = a + NU + 1; B.tri(a, b, c); B.tri(b, c + 1, c); }
  const shrub = (u, v, s) => { const z = hill(u, v) - s * .2, o = { color: pick([[.10, .11, .11], [.12, .12, .10], [.08, .10, .11]]) }; B.dome(u, v, z, s, o, 2, 4); };
  for (let i = 0; i < (small ? 600 : 1700); i++) { const u = (R() - .5) * 560, v = 2560 + R() * 660; if (bump(u - (narrow ? -24 : -86), 40) * bump(v - 2905, 34) < .35 && (v < 3120 || Math.abs(u) > 12)) shrub(u, v, 1.1 + R() * 2.6); }
  { const u = narrow ? -24 : -86, v = 2888, z = 125.5, wall = { color: [1, .83, .60], emi: .30 }, trim = { color: [1, .90, .72], emi: .42 }, cu = { color: [.38, .46, .44], emi: .12 }, dark = { color: [.12, .08, .08] };
    B.box(u, v, z, 74, 15, 1.4, { color: [.8, .62, .44], emi: .16 });
    B.box(u, v, z + 1.4, 58, 11, 6.2, wall, trim); B.box(u, v, z + 7.6, 59, 12, .7, trim);
    for (let i = 0; i < 13; i++) if (Math.abs(i - 6) > 1) B.box(u - 26.4 + i * 4.4, v + 5.6, z + 2.4, 1.3, .3, 4, { color: [1, .72, .36], kind: K.glow, emi: .62 }, null);
    B.box(u, v + 2.5, z + 1.4, 18, 13, 8.8, wall, trim); B.box(u, v + 9.1, z + 1.4, 4.2, .4, 6.4, dark, null);
    for (const x of [-6, 6]) B.box(u + x, v + 9.2, z + 2.6, 1.5, .3, 5.4, { color: [1, .74, .4], kind: K.glow, emi: .65 }, null);
    B.prism(u, v, z + 10.2, 8.6, 8.6, 3.4, 16, trim); B.prism(u, v, z + 13.6, 9, 9, .5, 16, trim); B.dome(u, v, z + 14, 8.5, cu, 8, 18);
    for (const x of [-27, 27]) { B.prism(u + x, v, z + 1.4, 5.4, 5.4, 8.8, 12, wall); B.prism(u + x, v, z + 10.2, 5.7, 5.7, .5, 12, trim); B.dome(u + x, v, z + 10.6, 5.1, cu, 6, 14); }
    B.prism(u - 2, v + 27, z - 1, 1.7, 1.2, 2, 6, trim); B.prism(u - 2, v + 27, z + 1, .9, .35, 8.4, 6, trim); // the Astronomers Monument
    for (let i = 0; i < 9; i++) light(u - 36 + i * 9, v + 9, z + 1.6, [.8, .45, .18], 4.5); for (const x of [-27, 0, 27]) light(u + x, v + 9, z + 10, [.34, .22, .11], 17);
    for (let i = 0; i < 16; i++) { const a = i / 15, x = u + 44 + a * 130, y = 2900 + Math.sin(a * 5) * 34; light(x, y, hill(x, y) + 4, SODIUM, 3.4); } }

  /* ---------- palms ---------- */
  const palm = (u, v, z, h, s = 1, fr = 20, N = 9) => {
    const trunk = { color: [.10, .075, .085] }, lean = (R() - .5) * 2.4, seg = 7, at = t => [u + lean * t * t, v, z + h * t];
    for (let i = 0; i < seg; i++) {
      const a = at(i / seg), b = at((i + 1) / seg), ra = .27 * s * (1 - i / seg * .45), rb = .27 * s * (1 - (i + 1) / seg * .45), w = [i / seg, (i + 1) / seg].map(t => ({ ...trunk, sway: t * t * .35 }));
      B.quad([[a[0] - ra, a[1], a[2]], [a[0] + ra, a[1], a[2]], [b[0] + rb, b[1], b[2]], [b[0] - rb, b[1], b[2]]], [.6, .7, 0], [w[0], w[0], w[1], w[1]]);
    }
    const c = at(1);
    B.dome(c[0], c[1], c[2] - 1.5 * s, .8 * s, { color: [.13, .09, .08], sway: .35 }, 3, 5); // dry skirt
    for (let f = 0; f < fr; f++) {
      const az = f * 2.4 + R() * .5, rise = .95 - (f / fr) * 1.5, L = (3.1 + R() * .9) * s, dir = [Math.cos(az), Math.sin(az)];
      const rib = t => { const x = L * t * (1 - .12 * t); return [c[0] + dir[0] * x, c[1] + dir[1] * x, c[2] + L * (rise * t - 1.05 * t * t)]; };
      for (let i = 0; i < N; i++) for (const side of [-1, 1]) { // leaflets: thin slivers off the rib
        const t0 = .1 + .9 * i / N, t1 = t0 + .68 / N, p = rib(t0), q = rib(Math.min(1, t1)), len = .95 * s * Math.sin(Math.PI * Math.min(.96, t0 * .82 + .16)), tipT = rib(Math.min(1, t0 + .2));
        const tip = [tipT[0] - dir[1] * side * len, tipT[1] + dir[0] * side * len, tipT[2] - len * .42], o = { color: [.07 + R() * .03, .085 + R() * .03, .085], sway: .35 + t0 * .5 };
        B.tri(...[p, q, tip].map(a => B.vert(a, [0, .6, .8], [0, 0], o)));
      }
    }
  };
  for (const [u, v, h, s] of narrow ? [[14, 3146, 23, 1.15], [19.5, 3128, 18, 1], [-21, 3120, 15, 1]] : [[33, 3152, 25, 1.25], [40, 3134, 20, 1.15], [47, 3160, 22, 1.2], [-38, 3166, 17, 1.1], [-58, 3120, 18, 1.1]]) palm(u, v, hill(u, v) - .5, h, s);
  for (let i = 0; i < (small ? 10 : 22); i++) palm((i % 2 ? 1 : -1) * (i % 4 < 2 ? 9.5 : 47), 26 + (i >> 1) * 15, GROUND, 13 + R() * 5, 1.05, 16, 6);
  for (let i = 0; i < (small ? 14 : 44); i++) { const u = Math.round((R() - .5) * 9) * A + 11, v = 190 + R() * 800; palm(u, v, GROUND, 15 + R() * 8, 1.2, 11, 3); }

  /* ---------- the loft building ---------- */
  const W = 4.4, H = 4.2, ow = 1.7, z0 = .1, z1 = 3.2, brick = { color: [.50, .24, .19] }, stone = { color: [.74, .62, .52] };
  for (let i = -5; i <= 5; i++) for (let k = -8; k <= 3; k++) {
    const u = i * W, z = k * H, l = u - W / 2, r = u + W / 2, b = z - .5, t = z + H - .5, f = FV, wall = { ...brick, kind: K.loft, seed: (i * 7 + k * 13 + 999) % 17 / 17 }, inn = { color: [.56, .46, .40] };
    const face = (x0, x1, y0, y1) => B.quad([[x0, f, y0], [x1, f, y0], [x1, f, y1], [x0, f, y1]], [0, 1, 0], wall, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
    const a = z + z0, c = z + z1, L = u - ow, Q = u + ow, g = f - .34;
    face(l, L, b, t); face(Q, r, b, t); face(L, Q, b, a); face(L, Q, c, t);
    B.quad([[L, f, a], [Q, f, a], [Q, g, a], [L, g, a]], [0, 0, 1], inn); B.quad([[L, g, c], [Q, g, c], [Q, f, c], [L, f, c]], [0, 0, -1], inn);
    B.quad([[L, f, a], [L, g, a], [L, g, c], [L, f, c]], [1, 0, 0], inn); B.quad([[Q, g, a], [Q, f, a], [Q, f, c], [Q, g, c]], [-1, 0, 0], inn);
    B.box(u, f + .1, a - .2, ow * 2 + .4, .36, .2, stone); // sill
    if (i || k) B.quad([[L, g, a], [Q, g, a], [Q, g, c], [L, g, c]], [0, 1, 0], { color: [.1, .1, .12], kind: K.loft, seed: R(), lit: .3 + R() * .7, emi: 1 }, [[0, 0], [3.4, 0], [3.4, 3.1], [0, 3.1]]);
  }
  for (let i = -5; i <= 6; i++) B.box((i - .5) * W, FV + .16, GROUND, .62, .32, 50.4, stone);
  const top = 4 * H - .5, half = 5.5 * W;
  B.box(0, FV + .3, top, half * 2 + 1, 1, .8, stone); B.box(0, FV + .1, top + .8, half * 2 + .4, .6, .7, brick); B.box(0, FV + .25, -3 * H - .7, half * 2 + .6, .5, .5, stone);
  B.quad([[-half, FV, top], [half, FV, top], [half, FV - 26, top], [-half, FV - 26, top]], [0, 0, 1], roof);
  for (const s of [-1, 1]) B.quad([[s * half, FV, GROUND], [s * half, FV - 26, GROUND], [s * half, FV - 26, top], [s * half, FV, top]], [s, 0, 0], { ...brick, kind: K.facade, seed: .6, lit: .3 });
  for (let i = 0; i <= 8; i++) B.box(-10 + i * 2.5, FV - 5, top, .14, .14, 6.4, { color: [.16, .15, .19] }, null); // sign scaffold
  for (const z of [1.2, 6.2]) B.box(0, FV - 5, top + z, 20.4, .12, .12, { color: [.16, .15, .19] }, null);
  // a water tank, because every loft building has one
  B.prism(15, FV - 9, top + 2.4, 2, 2, 3.6, 10, { color: [.30, .21, .19] }); B.prism(15, FV - 9, top + 6, 2.3, .1, 1.5, 10, { color: [.2, .15, .16] }); for (const x of [-1.3, 1.3]) B.box(15 + x, FV - 8, top, .2, .2, 2.5, roof);

  /* ---------- lights ---------- */
  const reach = small ? 1500 : 2700;
  for (let u = -reach; u <= reach; u += A) for (let v = -1100; v < 2500; v += small ? 92 : 58) if (hill(u, v) < GROUND + 3 && Math.abs(u) < 420 + (v + 1100) * .8) light(u + 7 * (R() < .5 ? -1 : 1), v + R() * 8, GROUND + 8.5, R() < .55 ? SODIUM : LED, 3 + R() * 1.4);
  for (let v = -1056; v < 2500; v += C) for (let u = -reach; u <= reach; u += small ? 84 : 52) if (hill(u, v) < GROUND + 3) light(u + R() * 8, v + 21, GROUND + 8.5, R() < .55 ? SODIUM : LED, 3 + R() * 1.4);
  for (let i = 0; i < (small ? 3000 : 9500); i++) { const u = (R() + R() - 1) * 5200, v = 2300 - Math.pow(R(), .8) * 7800; if (hill(u, v) < GROUND + 3) light(u, v, GROUND + 4 + R() * 9, pick([SODIUM, LED, LED, WHITE, [1, .7, .4], [.7, .85, 1]]), 2 + R() * 3.4, R() < .25 ? 1 : 0); }
  const cars = small ? 380 : 900; // mode 2 rides the freeway, mode 4 an avenue running toward you, mode 5 a cross street
  for (let i = 0; i < cars; i++) { const to = i % 2, lane = 5 + (i % 4) * 3.6; light(to ? lane : -lane, 0, GROUND + 5.2, to ? [1, .94, .8] : RED, to ? 4.4 : 3.6, 2, R(), (to ? 1 : -1) * (24 + R() * 10)); }
  for (let i = 0; i < cars; i++) { const to = i % 2, a = Math.round((R() - .5) * 16) * A; light(a + (to ? 3.4 : -3.4), 0, GROUND + .9, to ? [1, .94, .8] : RED, to ? 3 : 2.4, 4, R(), (to ? 1 : -1) * (9 + R() * 7)); }
  for (let i = 0; i < cars * .5; i++) { const to = i % 2, b = Math.round(R() * 13 - 4) * C; light(0, b + 14 + (to ? 3 : -3), GROUND + .9, R() < .5 ? [1, .94, .8] : RED, 2.6, 5, R(), (to ? 1 : -1) * (9 + R() * 6)); }
  light(0, FV + .3, 1.5, [1, .66, .30], 15, 6); // the window we're heading for
  light(0, 0, 0, WHITE, 5, 7, 0); light(0, 0, 0, WHITE, 5, 7, .46); // planes on their way to LAX

  return { verts: B.buf.slice(0, B.n * STRIDE), idx: B.idx.slice(0, B.m), points: new Float32Array(P), count: B.n };
}
