// Los Angeles at dusk, built from numbers. No model files and no textures to download.
// Meters. u runs right, v comes toward the opening camera, z is up.
// The origin is the middle of the workbench, so everything close to the end of the flight is precise.
export const GROUND = -5, FV = 2.6; // street level, and the wall of the hall with the lit window
const STRIDE = 32;

export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const bump = (x, w) => Math.exp(-x * x / (w * w));

// The freeway's path. The ground shader has the same line of math.
export const freeway = v => -230 + 560 * sm(600, 3600, v) - 130 * Math.sin(v * .0021);

export const KIND = { plain: 0, facade: 1, hill: 2, loft: 3, glow: 4, ground: 5, tile: 6, turf: 7 };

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
  // A block seen from the front and both sides. Its back never faces the camera, so it isn't drawn.
  box(u, v, z, w, d, h, o, top = o) {
    const l = u - w / 2, r = u + w / 2, f = v + d / 2, b = v - d / 2, t = z + h;
    this.quad([[l, f, z], [r, f, z], [r, f, t], [l, f, t]], [0, 1, 0], o, [[0, 0], [w, 0], [w, h], [0, h]]);
    this.quad([[l, b, z], [l, f, z], [l, f, t], [l, b, t]], [-1, 0, 0], o, [[0, 0], [d, 0], [d, h], [0, h]]);
    this.quad([[r, f, z], [r, b, z], [r, b, t], [r, f, t]], [1, 0, 0], o, [[0, 0], [d, 0], [d, h], [0, h]]);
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
    let h = -37 + 140 * sm(1950, 2850, v + n * 6) + 30 * sm(2960, 3260, v) + n * sm(2000, 2500, v);
    h += (narrow ? 22 : 28) * bump(u - (narrow ? 84 : 126), narrow ? 24 : 38) * bump(v - 3150, 120);
    h += 18 * bump(u - 230, 160) * bump(v - 2700, 260) + 22 * bump(u + 330, 170) * bump(v - 2760, 240);
    const w = bump(u - ou, 62) * bump(v - 2888, 62);
    return h + (126 - h) * Math.min(1, w * 1.5);
  };
}

export function buildCity({ narrow = false, small = false } = {}) {
  const B = new Batch(small ? 260000 : 520000), R = rng(7), K = KIND, hill = hillAt(narrow);
  const P = []; // points of light: u v z, r g b, size, mode, phase, speed
  const light = (u, v, z, c, size, mode = 0, phase = R(), speed = 0) => P.push(u, v, z, c[0], c[1], c[2], size, mode, phase, speed);
  const SODIUM = [1, .56, .22], LED = [1, .83, .62], WHITE = [.92, .95, 1], RED = [1, .1, .06];
  const pick = a => a[R() * a.length | 0], roof = { color: [.20, .20, .26], kind: 0 };

  B.quad([[-26000, 3600, GROUND], [26000, 3600, GROUND], [26000, -15000, GROUND], [-26000, -15000, GROUND]], [0, 0, 1], { color: [.1, .1, .14], kind: K.ground });
  // USC's University Park campus: no streets, no houses and no traffic inside it. The freeway clips its far corner.
  const campus = (u, v, m = 0) => (u > -175 - m && u < 205 + m && v > -190 - m && v < 235 + m) || (u > -110 - m && u < 205 + m && v > -305 - m && v < -190 + m);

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
    const u = (R() + R() - 1) * 1150, v = -70 - R() * 1150; if (campus(u, v, 30) || (Math.abs(u) < 60 && v > -360)) continue;
    const h = 16 + 78 * R() * R() * bump(u - 60, 560) * sm(-40, -320, v) + 14 * R();
    tower(u, v, 22 + R() * 24, 20 + R() * 18, h, pick(R() < .3 ? GLASS : STONE), .3 + R() * .25);
  }
  // low blocks that fill the grid round downtown, seen when the camera looks down on it
  for (let i = 0; i < (small ? 500 : 2100); i++) {
    const v = -80 - R() * 2500, a = Math.round((R() - .5) * 2 * (700 - v * .55) / 112) * 112 + 56, u = a + (R() - .5) * 66, vv = Math.floor(v / 176) * 176 + 34 + R() * 130;
    if (campus(u, vv, 24) || (Math.abs(u - 60) < 460 && vv < -390 && vv > -800) || Math.abs(u - freeway(vv)) < 46) continue;
    const w = 13 + R() * 17; B.box(u, vv, GROUND, w, w * (.6 + R() * .6), 5 + 26 * R() * R(), { color: pick(STONE), kind: K.facade, seed: R(), lit: .16 + R() * .26 }, { color: pick([[.16, .15, .20], [.22, .20, .24], [.13, .13, .18]]), kind: 0 });
  }


  /* ---------- the basin ---------- */
  const A = 112, C = 176, houses = small ? 2300 : 5200;
  for (let i = 0; i < houses; i++) {
    const near = i < houses * .5, v = near ? 22 + R() * 900 : 600 + R() * 1750, span = 260 + v * .62, a = Math.round((R() - .5) * 2 * span / A), b = Math.floor(v / C);
    const edge = R() < .5 ? -1 : 1, u = a * A + A / 2 + edge * (14 + R() * 20), vv = b * C + 36 + R() * (C - 44); // stay inside the block
    if (Math.abs(u - freeway(vv)) < 46 || campus(u, vv, 14) || hill(u, vv) > GROUND + 4) continue;
    // mostly one- and two-storey houses; a few low commercial blocks along the avenues
    const avenue = R() < .14, h = avenue ? 7 + R() * (Math.abs(u) < 70 ? 6 : 17) : 3.6 + R() * 3, w = avenue ? 18 + R() * 14 : 11 + R() * 7;
    B.box(u, vv, GROUND, w, w * (.7 + R() * .5), h, { color: pick(STONE), kind: K.facade, seed: R(), lit: avenue ? .2 + R() * .2 : .1 + R() * .18 }, { color: pick([[.30, .24, .25], [.24, .23, .29], [.34, .29, .30], [.18, .18, .24]]) });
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
  for (const [u, v, h, s] of narrow ? [[30, 3146, 18, 1.1], [36, 3128, 15, 1], [-62, 3120, 15, 1]] : [[52, 3152, 21, 1.2], [59, 3134, 17, 1.1], [66, 3160, 19, 1.15], [-122, 3166, 17, 1.1], [-136, 3120, 18, 1.1]]) palm(u, v, hill(u, v) - .5, h, s);
  for (let i = 0; i < (small ? 14 : 44); i++) { const u = Math.round((R() - .5) * 9) * A + 11, v = 190 + R() * 800; if (!campus(u, v, 6)) palm(u, v, GROUND, 15 + R() * 8, 1.2, 11, 3); }
  // what makes it LA from the air: boulevards lined with tall palms running toward downtown, and leafy blocks between them
  const street = v => { const d = ((v - 18) % C + C) % C; return d < 13 || d > C - 13; };
  for (const a of small ? [-1, 2] : [-2, -1, 1, 2]) for (const side of [-1, 1]) for (let v = 250 + R() * 20; v < 2280; v += small ? 44 : 34) {
    const u = a * A + side * 11 + (R() - .5) * 1.4, vv = v + (R() - .5) * 5;
    if (!street(vv) && !campus(u, vv, 8) && Math.abs(u - freeway(vv)) > 40 && hill(u, vv) < GROUND + 2) palm(u, vv, GROUND, 24 + R() * 6, 1.15, 9, 3);
  }
  for (let i = 0, n = 0; i < 5000 && n < (small ? 400 : 900); i++) {
    const v = 150 + R() * 2150, span = 260 + v * .62, u = Math.round((R() - .5) * 2 * span / A) * A + A / 2 + (R() - .5) * 76, vv = Math.floor(v / C) * C + 38 + R() * (C - 48);
    if (Math.abs(u - freeway(vv)) < 44 || campus(u, vv, 10) || hill(u, vv) > GROUND + 3) continue;
    const r = 2.8 + R() * 2.6; n++; B.dome(u, vv, GROUND + r * .5 + R() * 1.5, r, { color: pick([[.055, .08, .065], [.065, .09, .06], [.05, .07, .068]]) }, 2, 4);
  }

  /* ---------- USC ---------- */
  // Red brick, cast stone and clay tile, the way the old campus is built. The window we fly into is on the hall's main floor.
  const W = 4.4, half = 5.5 * W, f = FV, brick = { color: [.60, .28, .18], kind: K.loft }, cast = { color: [.80, .70, .56] }, inn = { color: [.58, .47, .40] };
  const tile = { color: [.62, .25, .15], kind: K.tile }, belfry = { color: [1, .72, .42], kind: K.glow, emi: .55 }, pane = () => ({ color: [.1, .1, .12], kind: K.loft, seed: R(), lit: .3 + R() * .7, emi: 1 });
  // a wall seen square on: x runs along it, d comes out of it, z is up
  const frame = (o, ax, an, q0 = 0) => ({ at: (x, d, z) => [o[0] + ax[0] * x + an[0] * d, o[1] + ax[1] * x + an[1] * d, z], n: [an[0], an[1], 0], ax: [ax[0], ax[1], 0], q0 });
  const arc = (op, n = 10) => { const r = op.c - op.s, R0 = (op.w * op.w + r * r) / (2 * r), cz = op.c - R0;
    return Array.from({ length: n + 1 }, (_, j) => { const x = -op.w + 2 * op.w * j / n, z = cz + Math.sqrt(Math.max(0, R0 * R0 - x * x)); return [op.x + x, z, x / R0, (z - cz) / R0]; }); };
  const rect = (F, x0, x1, z0, z1, o, d = 0) => { if (x1 - x0 > 1e-3 && z1 - z0 > 1e-3) B.quad([F.at(x0, d, z0), F.at(x1, d, z0), F.at(x1, d, z1), F.at(x0, d, z1)], F.n, o, [[x0 + F.q0, z0], [x1 + F.q0, z0], [x1 + F.q0, z1], [x0 + F.q0, z1]]); };
  const tri3 = (F, pts, o) => B.tri(...pts.map(([x, z]) => B.vert(F.at(x, 0, z), F.n, [x + F.q0, z], o)));
  // A stretch of wall with arched openings: brick round them, a deep reveal, a stone ring, and glass that the shader turns into a lit room
  function arcade(F, x0, x1, b, t, ops, o) {
    let x = x0;
    for (const op of ops) {
      const L = op.x - op.w, Q = op.x + op.w, A = arc(op), m = A.length >> 1, dep = op.dep ?? .34;
      rect(F, x, L, b, t, o); rect(F, L, Q, b, op.a, o); rect(F, L, Q, op.c, t, o);
      for (let j = 0; j < A.length - 1; j++) tri3(F, [[j < m ? L : Q, op.c], [A[j][0], A[j][1]], [A[j + 1][0], A[j + 1][1]]], o);
      B.quad([F.at(L, 0, op.a), F.at(L, -dep, op.a), F.at(L, -dep, op.s), F.at(L, 0, op.s)], F.ax, inn);
      B.quad([F.at(Q, -dep, op.a), F.at(Q, 0, op.a), F.at(Q, 0, op.s), F.at(Q, -dep, op.s)], F.ax.map(v => -v), inn);
      B.quad([F.at(L, 0, op.a), F.at(Q, 0, op.a), F.at(Q, -dep, op.a), F.at(L, -dep, op.a)], [0, 0, 1], inn);
      for (let j = 0; j < A.length - 1; j++) B.quad([F.at(A[j][0], 0, A[j][1]), F.at(A[j][0], -dep, A[j][1]), F.at(A[j + 1][0], -dep, A[j + 1][1]), F.at(A[j + 1][0], 0, A[j + 1][1])], [0, 0, -1], inn);
      if (op.ring) for (let j = 0; j < A.length - 1; j++) { const [a0, z0, u0, w0] = A[j], [a1, z1, u1, w1] = A[j + 1], r = op.ring; B.quad([F.at(a0, .04, z0), F.at(a1, .04, z1), F.at(a1 + u1 * r, .04, z1 + w1 * r), F.at(a0 + u0 * r, .04, z0 + w0 * r)], F.n, cast); }
      if (op.glass) {
        const g = op.glass, V = (xx, z) => B.vert(F.at(xx, -dep, z), F.n, [(xx - L) / (2 * op.w) * 3.4, (z - op.a) / (op.c - op.a) * 3.1], g), r = [V(L, op.a), V(Q, op.a), V(Q, op.s), V(L, op.s)];
        B.tri(r[0], r[1], r[2]); B.tri(r[0], r[2], r[3]); const c = V(op.x, op.s); for (let j = 0; j < A.length - 1; j++) B.tri(c, V(A[j][0], A[j][1]), V(A[j + 1][0], A[j + 1][1]));
      }
      x = Q;
    }
    rect(F, x, x1, b, t, o);
  }
  // Clay tile roofs. Only the faces that can turn toward the camera are built.
  function hip(u0, u1, v0, v1, z, h, o) {
    const tri = (a, b, c, n, q) => B.tri(B.vert(a, n, q[0], o), B.vert(b, n, q[1], o), B.vert(c, n, q[2], o));
    if (u1 - u0 >= v0 - v1) {
      const run = (v0 - v1) / 2, vm = v0 - run, r0 = u0 + run, r1 = u1 - run, sl = Math.hypot(run, h), Z = z + h;
      B.quad([[u0, v0, z], [u1, v0, z], [r1, vm, Z], [r0, vm, Z]], [0, h / sl, run / sl], o, [[u0, 0], [u1, 0], [r1, sl], [r0, sl]]);
      tri([u0, v1, z], [u0, v0, z], [r0, vm, Z], [-h / sl, 0, run / sl], [[0, 0], [v0 - v1, 0], [run, sl]]);
      tri([u1, v0, z], [u1, v1, z], [r1, vm, Z], [h / sl, 0, run / sl], [[0, 0], [v0 - v1, 0], [run, sl]]);
    } else {
      const run = (u1 - u0) / 2, um = u0 + run, s0 = v0 - run, s1 = v1 + run, sl = Math.hypot(run, h), Z = z + h;
      tri([u0, v0, z], [u1, v0, z], [um, s0, Z], [0, h / sl, run / sl], [[0, 0], [u1 - u0, 0], [run, sl]]);
      B.quad([[u0, v1, z], [u0, v0, z], [um, s0, Z], [um, s1, Z]], [-h / sl, 0, run / sl], o, [[v1, 0], [v0, 0], [s0, sl], [s1, sl]]);
      B.quad([[u1, v0, z], [u1, v1, z], [um, s1, Z], [um, s0, Z]], [h / sl, 0, run / sl], o, [[v0, 0], [v1, 0], [s1, sl], [s0, sl]]);
    }
  }
  const pyramid = (u, v, z, r, h, o) => { const top = [u, v, z + h], c = [[u - r, v + r], [u + r, v + r], [u + r, v - r], [u - r, v - r]], sl = Math.hypot(r, h);
    for (const [a, b, n] of [[c[0], c[1], [0, h / sl, r / sl]], [c[1], c[2], [h / sl, 0, r / sl]], [c[3], c[0], [-h / sl, 0, r / sl]]]) B.tri(B.vert([...a, z], n, [0, 0], o), B.vert([...b, z], n, [2 * r, 0], o), B.vert(top, n, [r, sl], o)); };

  // the hall: an arcade on the ground floor, tall arched windows on the main floor, pairs of small ones above
  const front = frame([0, f], [1, 0], [0, 1]);
  const ROWS = [[-1, u => [{ x: u, w: 1.5, a: -4.5, s: -2.2, c: -.7, ring: .26 }]], [0, u => [{ x: u, w: 1.7, a: .1, s: 2.6, c: 3.2, ring: .3 }]], [1, u => [-.95, .95].map(d => ({ x: u + d, w: .55, a: 4.5, s: 6.35, c: 6.9 }))]];
  for (let i = -5; i <= 5; i++) for (const [k, make] of ROWS) {
    const u = i * W, z = k * 4.2;
    arcade(front, u - W / 2, u + W / 2, z - .5, z + 3.7, make(u).map(op => ({ ...op, glass: i || k ? pane() : null })), brick); // the middle window stays open: we go through it
    if (k === 0) B.box(u, f + .1, -.1, 3.8, .36, .2, cast); else if (k === 1) B.box(u, f + .08, 4.3, 3.1, .3, .2, cast);
  }
  B.box(0, f + .12, GROUND, half * 2 + .3, .5, .3, cast); // plinth
  for (const z of [-.62, 3.58]) B.box(0, f + .09, z, half * 2 + .2, .3, .24, cast, cast); // string courses
  B.box(0, f + .3, 7.9, half * 2 + .9, .9, .6, cast); // cornice
  for (const s of [-1, 1]) B.quad([[s * half, f, GROUND], [s * half, f - 26, GROUND], [s * half, f - 26, 8.5], [s * half, f, 8.5]], [s, 0, 0], { color: brick.color, kind: K.facade, seed: .6, lit: .34 }, [[0, 0], [26, 0], [26, 13.5], [0, 13.5]]);
  hip(-half - .6, half + .6, f + .75, f - 26.6, 8.5, 5.4, tile);

  // its bell tower, lit from inside at the top
  { const l = -32.8, r = -24.4, fv = 3.6, bv = -4.8, cu = (l + r) / 2, cv = (fv + bv) / 2;
    [[frame([l, fv], [1, 0], [0, 1], 300), r - l], [frame([r, fv], [0, -1], [1, 0], 300), fv - bv], [frame([l, bv], [0, 1], [-1, 0], 300), fv - bv]].forEach(([F, w]) => {
      arcade(F, 0, w, GROUND, 22, [{ x: w / 2, w: .42, a: 12, s: 16.4, c: 16.82, dep: .4, glass: pane() }], brick);
      arcade(F, 0, w, 22, 28.5, [-1.9, 1.9].map(d => ({ x: w / 2 + d, w: 1.05, a: 23.2, s: 26.1, c: 27.15, ring: .22, dep: .55, glass: belfry })), brick);
    });
    for (const z of [8.3, 21.8]) B.box(cu, cv, z, r - l + .3, fv - bv + .3, .35, cast, cast);
    B.box(cu, cv, 28.5, r - l + .8, fv - bv + .8, .6, cast); pyramid(cu, cv, 29.1, (r - l) / 2 + .55, 6.6, tile); B.prism(cu, cv, 35.6, .3, .05, 1.8, 6, cast);
    for (const [x, y] of [[-1.9, 0], [1.9, 0]]) light(cu + x, fv + .2, 25, [1, .66, .32], 9); }

  // the campus floor, then the quad in front of the hall: lawns, a brick walk, lamps and palms
  const flat = (u0, u1, v0, v1, z, o) => B.quad([[u0, v0, GROUND + z], [u1, v0, GROUND + z], [u1, v1, GROUND + z], [u0, v1, GROUND + z]], [0, 0, 1], o, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
  const ground = { color: [.065, .085, .065], kind: K.turf }, grass = { color: [.13, .21, .10], kind: K.turf }, walk = { color: [.46, .29, .22], kind: K.turf, emi: 1 };
  flat(-175, 205, 235, -190, .25, ground); flat(-110, 205, -190, -305, .25, ground);
  flat(-42, -4, 152, 5, .4, grass); flat(4, 42, 152, 5, .4, grass);
  flat(-4, 4, 152, f + .4, .5, walk); flat(-42, 42, 76, 68, .5, walk); flat(-34, 34, 9, f + .4, .5, walk);
  for (let v = 12; v <= 148; v += 17) for (const s of [-1, 1]) { B.prism(s * 5.6, v, GROUND, .1, .07, 4.1, 4, { color: [.07, .06, .07] }); light(s * 5.6, v, GROUND + 4.3, [1, .80, .55], 2.6); }
  for (let v = 16; v <= 146; v += 18.5) for (const s of [-1, 1]) palm(s * (37 + R() * 1.5), v + R() * 2, GROUND, 19 + R() * 6, 1.05, 16, 6);
  const tree = (u, v, s) => { B.prism(u, v, GROUND, .3 * s, .2 * s, 3 * s, 5, { color: [.11, .08, .07] }); B.dome(u, v, GROUND + 2.4 * s, 3.3 * s, { color: pick([[.09, .14, .08], [.11, .15, .09], [.08, .12, .09]]) }, 3, 7); };
  for (const [u, v] of [[-22, 34], [22, 38], [-24, 112], [24, 106]]) tree(u, v, 1.3);

  // the halls round it, with tile roofs; cast stone for a few
  const HALLS = [[-74, 76, 52, 132, 12.5, 0], [74, 76, 52, 132, 12.5, 1], [0, -62, 66, 30, 15, 2], [-96, -44, 42, 50, 12, 0], [100, -46, 46, 46, 13, 3],
    [-58, -136, 50, 42, 14, 1], [62, -130, 56, 38, 12, 0], [-140, -118, 36, 56, 11, 2], [152, -108, 44, 52, 12, 1], [0, -214, 84, 36, 16, 0], [-75, -248, 46, 40, 12, 3], [124, -222, 52, 42, 13, 2],
    [-150, 64, 40, 64, 11, 2], [166, 70, 40, 64, 12, 3], [-140, 186, 56, 40, 10, 1], [150, 186, 56, 40, 10, 0]];
  const HUE = [[.60, .28, .18], [.66, .33, .21], [.54, .25, .17], [.80, .70, .57]];
  for (const [u, v, w, d, h, c] of HALLS) {
    B.box(u, v, GROUND, w, d, h, { color: HUE[c], kind: K.facade, seed: R(), lit: .22 + R() * .3 }, null);
    B.box(u, v, GROUND + h - .7, w + .5, d + .5, .7, cast, null); hip(u - w / 2 - .7, u + w / 2 + .7, v + d / 2 + .7, v - d / 2 - .7, GROUND + h, Math.min(w, d) * .21, tile);
  }
  B.box(0, -62, GROUND + 15, 18, 14, 7, { color: HUE[2], kind: K.facade, seed: .2, lit: .5 }, null); hip(-9.6, 9.6, -54.4, -69.6, GROUND + 22, 3.4, tile); // the library's tall middle
  const busy = (u, v) => HALLS.some(([x, y, w, d]) => Math.abs(u - x) < w / 2 + 6 && Math.abs(v - y) < d / 2 + 6) || (u > -40 && u < 30 && v > -30 && v < 10) || (Math.abs(u) < 46 && v > 0 && v < 156);
  for (let i = 0, n = 0; i < 400 && n < (small ? 40 : 90); i++) { const u = -170 + R() * 370, v = -300 + R() * 530; if (campus(u, v, -6) && !busy(u, v)) { n++; tree(u, v, 1 + R() * .5); } }
  for (let i = 0, n = 0; i < 200 && n < 12; i++) { const u = -170 + R() * 370, v = -300 + R() * 530; if (campus(u, v, -6) && !busy(u, v)) { n++; palm(u, v, GROUND, 18 + R() * 6, 1, 14, 5); } }
  for (let i = 0; i < 70; i++) { const u = -170 + R() * 370, v = -300 + R() * 530; if (campus(u, v, -4) && !busy(u, v)) light(u, v, GROUND + 4, [1, .80, .55], 2.2); }

  /* ---------- lights ---------- */
  const reach = small ? 1500 : 2700;
  for (let u = -reach; u <= reach; u += A) for (let v = -1100; v < 2500; v += small ? 92 : 58) if (hill(u, v) < GROUND + 3 && !campus(u, v) && Math.abs(u) < 420 + (v + 1100) * .8) light(u + 7 * (R() < .5 ? -1 : 1), v + R() * 8, GROUND + 8.5, R() < .55 ? SODIUM : LED, 3 + R() * 1.4);
  for (let v = -1056; v < 2500; v += C) for (let u = -reach; u <= reach; u += small ? 84 : 52) if (hill(u, v) < GROUND + 3 && !campus(u, v)) light(u + R() * 8, v + 21, GROUND + 8.5, R() < .55 ? SODIUM : LED, 3 + R() * 1.4);
  for (let i = 0; i < (small ? 3000 : 9500); i++) { const u = (R() + R() - 1) * 5200, v = 2300 - Math.pow(R(), .8) * 7800; if (hill(u, v) < GROUND + 3 && !campus(u, v)) light(u, v, GROUND + 4 + R() * 9, pick([SODIUM, LED, LED, WHITE, [1, .7, .4], [.7, .85, 1]]), 2 + R() * 3.4, R() < .25 ? 1 : 0); }
  const cars = small ? 380 : 900; // mode 2 rides the freeway, mode 4 an avenue running toward you, mode 5 a cross street
  for (let i = 0; i < cars; i++) { const to = i % 2, lane = 5 + (i % 4) * 3.6; light(to ? lane : -lane, 0, GROUND + 5.2, to ? [1, .94, .8] : RED, to ? 4.4 : 3.6, 2, R(), (to ? 1 : -1) * (24 + R() * 10)); }
  for (let i = 0; i < cars; i++) { const to = i % 2, a = Math.round((R() - .5) * 16) * A; if (Math.abs(a) < 230) continue; light(a + (to ? 3.4 : -3.4), 0, GROUND + .9, to ? [1, .94, .8] : RED, to ? 3 : 2.4, 4, R(), (to ? 1 : -1) * (9 + R() * 7)); }
  for (let i = 0; i < cars * .5; i++) { const to = i % 2, b = Math.round(R() * 13 - 4) * C; if (Math.abs(b) < 200) continue; light(0, b + 14 + (to ? 3 : -3), GROUND + .9, R() < .5 ? [1, .94, .8] : RED, 2.6, 5, R(), (to ? 1 : -1) * (9 + R() * 6)); }
  light(0, FV + .3, 1.5, [1, .66, .30], 15, 6); // the window we're heading for
  light(0, 0, 0, WHITE, 5, 7, 0); light(0, 0, 0, WHITE, 5, 7, .46); // planes on their way to LAX

  return { verts: B.buf.slice(0, B.n * STRIDE), idx: B.idx.slice(0, B.m), points: new Float32Array(P), count: B.n };
}

// Run as a worker, it builds the city off the main thread, so the page never stutters while Los Angeles goes up.
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) onmessage = e => { const g = buildCity(e.data); postMessage(g, [g.verts, g.idx.buffer, g.points.buffer]); };
