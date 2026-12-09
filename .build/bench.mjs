// Draw the workbench and its models. Run: node .build/bench.mjs
// Writes .build/out/<model>.svg and .build/out/places.json; the page builders inline them.
import { writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { kit, UX, UY } from '../assets/js/iso.js';

const OUT = new URL('./out/', import.meta.url);
mkdirSync(OUT, { recursive: true });
const r = (x, y, w, h, c, rx = 0) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}"${rx ? ` rx="${rx}"` : ''}/>`;
const dot = (x, y, rad, c) => `<circle class="${c}" cx="${x}" cy="${y}" r="${rad}"/>`;
const txt = (x, y, size, s, c = 'ink', extra = '') => `<text class="${c}" x="${x}" y="${y}" font-size="${size}"${extra}>${s}</text>`;

/* ---------- SafeSense: the cardboard house from the CIIA booth ---------- */
function house() {
  const k = kit(.66), { box, poly, on, cyl, line, shadow, led } = k, H = 17, o = [];
  // turf
  o.push(shadow(-15, -5, 69, 43, 2));
  o.push(box(-15, -5, 0, 69, 43, .9, 'turf'));
  const z = .9;
  // a wall: MDF with the dark tape the real one has along every edge
  const wall = (x, y, w, d) => box(x, y, z, w, d, H, 'mdf taped');
  const strip = (x, y) => poly([[x, y, z], [x + .9, y, z], [x + .9, y, z + H], [x, y, z + H]], 'tape-f');
  o.push(poly([[41, 2, z], [48, 0, z], [48, 22, z], [41, 25, z]], 'shadow'));
  o.push(poly([[1, 1, z], [38, 1, z], [38, 24, z], [1, 24, z]], 'mdf-floor'));
  o.push(wall(0, 0, 39, 1));
  // perfboard with the wiring, on the back wall of the left room
  o.push(on('front', 4, 1, z + 15, r(0, 0, 12, 10, 'paper', .3)
    + [1.6, 4, 6.4, 8.8].map((x, i) => r(x, 1.6 + (i % 2) * .8, 1, 1.8, 'dark') + r(x + .3, 5.4 - (i % 2) * .6, 1, 1.8, 'dark')).join('')
    + '<path class="wire red" d="M1 8C4 4 8 9 11 5"/><path class="wire ink-w" d="M2 9C5 7 7 4 11 8"/>'));
  o.push(on('front', 24, 1, z + 14.5, r(0, 0, 5, 5, 'dark')));
  o.push(wall(0, 1, 1, 22), wall(19, 1, 1, 22));
  // porch, set back, with its doorway
  o.push(wall(20, 9, 9, 1));
  o.push(on('front', 22.6, 10, z + 13, r(0, 0, 3.8, 13, 'dark')));
  o.push(wall(29, 1, 1, 22));
  o.push(box(30, 12, z, 8, 1, H, 'mdf taped'));
  o.push(wall(38, 1, 1, 22));
  // front walls
  o.push(wall(0, 23, 20, 1), wall(29, 23, 10, 1));
  o.push(strip(0, 24), strip(19.1, 24), strip(29, 24), strip(38.1, 24));
  o.push(poly([[39, 23.1, z], [39, 24, z], [39, 24, z + H], [39, 23.1, z + H]], 'tape-s'));
  o.push(poly([[6, 24.2, z], [12.6, 24.2, z], [17, 35, z], [2, 35, z]], 'spill warm'), poly([[6, 24.2, z], [12.6, 24.2, z], [15, 29.5, z], [4, 29.5, z]], 'spill warm'));
  // porch step
  o.push(box(20, 23, z, 9, 5, 1.6, 'mdf'));
  // window with the two-eyed ultrasonic sensor behind it
  o.push(on('front', 6, 24, z + 12.4, r(-.6, -.9, 7.8, 1, 'mdf-top') + r(0, 0, 6.6, 6, 'dark') + `<g class="window">${r(.6, .5, 5.4, 4.9, 'pane')}</g>`
    + dot(2, 3.4, 1.15, 'steel') + dot(4.7, 3.4, 1.15, 'steel') + dot(2, 3.4, .55, 'dark') + dot(4.7, 3.4, .55, 'dark')));
  // LCD, LED and buzzer along the top of the front wall
  o.push(box(2.6, 22.4, z + H, 12, 1.6, 5.4, 'pcb'));
  o.push(on('front', 3.4, 24, z + H + 4.7, r(0, 0, 10.4, 3.9, 'dark', .2) + r(.6, .6, 9.2, 2.7, 'lcd-glass') + txt(1.1, 2.55, 1.9, 'All clear', 'lcd-text')));
  o.push(led(16, 23.4, z + H + .9, .75, 'amber'));
  o.push(cyl(18.6, 22.4, z + H, 2, 2.4, 'black'));
  o.push(`<g class="buzz">${line([[21.6, 22.4, z + H + 2.6], [23, 22.4, z + H + 4]], 'ring')}${line([[18.6, 22.4, z + H + 4.6], [18.6, 22.4, z + H + 6.8]], 'ring')}${line([[15.6, 22.4, z + H + 2.9], [14.6, 22.4, z + H + 3.8]], 'ring none')}</g>`);
  // plastic trees on the left
  const leaf = (x, y, zz, len, a, c) => {
    const [cx, cy] = k.at(x, y, zz), L = len * k.scale;
    return `<path class="${c}" d="M0 0Q${(L * .5).toFixed(1)} ${(-L * .34).toFixed(1)} ${L.toFixed(1)} 0Q${(L * .5).toFixed(1)} ${(L * .3).toFixed(1)} 0 0Z" transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${a})"/>`;
  };
  for (const [x, y, h, s] of [[-9, 6, 21, 1], [-7, 17, 15, .85], [-11, 25, 8, .6]]) {
    o.push(line([[x, y, z], [x, y, z + h]], 'trunk'));
    for (let lvl = 0; lvl < (s > .7 ? 3 : 2); lvl++) {
      const zz = z + h - lvl * 4.4 * s, len = (5.4 + lvl * 1.6) * s;
      for (const [a, c] of [[158, 'leaf-d'], [24, 'leaf-d'], [196, 'leaf'], [-18, 'leaf'], [232, 'leaf'], [-58, 'leaf-l']]) o.push(leaf(x, y, zz, len, a, c));
    }
  }
  // toy car
  o.push(box(7, 30, z + .6, 6, 3.4, 1.6, 'blue'), box(8.2, 30.3, z + 2.2, 3.4, 2.8, 1.5, 'blue'));
  o.push(on('front', 8.6, 33.1, z + 3.4, r(0, 0, 2.6, 1, 'glass')), on('front', 7, 33.4, z + 1.2, dot(1.4, .4, .75, 'dark') + dot(4.6, .4, .75, 'dark')));
  // fire truck with its ladder
  o.push(poly([[50.5, 10, z], [53, 9, z], [53, 25, z], [50.5, 27, z]], 'shadow'));
  o.push(box(44, 9, z + 1, 6.4, 12, 4.6, 'red'), box(44, 21, z + 1, 6.4, 5.6, 6, 'red'));
  o.push(on('front', 44.6, 26.6, z + 6.4, r(0, 0, 5.2, 2.5, 'glass', .3) + r(0, 3.5, 5.2, .7, 'white')));
  o.push(on('side', 50.4, 26.2, z + 6.3, r(0, 0, 3.6, 2.3, 'glass', .3) + r(6, 1.8, 10.5, .7, 'white')));
  o.push(on('side', 50.4, 26.6, z + 1.2, dot(2.8, 0, 1.35, 'dark') + dot(13.6, 0, 1.35, 'dark') + dot(2.8, 0, .55, 'steel') + dot(13.6, 0, .55, 'steel')));
  const lad = (x) => line([[x, 8, z + 6.2], [x, 24, z + 11]], 'ladder');
  o.push(lad(45.8), lad(48.8), ...[0, 1, 2, 3, 4, 5].map(i => line([[45.8, 9.5 + i * 2.6, z + 6.65 + i * .78], [48.8, 9.5 + i * 2.6, z + 6.65 + i * .78]], 'rung')));
  return { k, body: o.join(''), foot: [-15, -5, 69, 43] };
}

/* ---------- FitandFine: phone, stand and a can of soup ---------- */
function phone() {
  const k = kit(1.12), { box, poly, on, shadow, at } = k, o = [];
  o.push(shadow(-1.5, 0, 13, 6, 3));
  // light from the screen, only visible with the lights off
  o.push(poly([[0, 6, 0], [10, 6, 0], [14, 17, 0], [-4, 17, 0]], 'spill cool'), poly([[0, 6, 0], [10, 6, 0], [12, 11.5, 0], [-2, 11.5, 0]], 'spill cool'));
  o.push(box(-1.5, 0, 0, 13, 6, 2.2, 'ply'));
  o.push(box(0, 2.2, 2.2, 10, 1.1, 20, 'shell'));
  // the app's real Summary screen, simplified
  o.push(on('front', 0, 3.3, 22.2, r(0, 0, 10, 20, 'bezel', 1.5) + `<g class="screen">${r(.45, .45, 9.1, 19.1, 'app-bg', 1.1)}`
    + r(3.7, .95, 2.6, .55, 'bezel', .27)
    + txt(1.1, 3.9, 1.5, 'Summary', 'app-ink b')
    + r(1, 5, 8, 8.1, 'app-card', .7) + txt(1.6, 6.55, .95, 'Nutrition', 'app-rust b')
    + txt(1.6, 9, 2, '428', 'app-ink b kcal') + txt(5.3, 9, .95, 'kcal', 'app-mute')
    + r(1.6, 9.8, 6.8, .4, 'app-track', .2) + r(1.6, 9.8, 1.7, .4, 'app-rust-f bar', .2)
    + [['#1', 1.6], ['#2', 4], ['#3', 6.4]].map(([, x], i) => dot(x + .3, 11.2, .3, 'mac' + i) + r(x, 11.9, 1.7, .5, 'app-ink-f', .2)).join('')
    + r(1, 13.8, 8, 4, 'app-card', .7) + dot(2.1, 15.1, .5, 'led-f') + r(3.2, 14.8, 3, .55, 'app-ink-f', .2) + dot(2.1, 16.7, .5, 'lcd-f') + r(3.2, 16.4, 2.4, .55, 'app-ink-f', .2)
    + r(3.4, 18.8, 3.2, .28, 'app-ink-f', .14) + '</g>'));
  // the can, its label curved by hand
  const R = 4.1, [cx, cy] = at(18.6, 5, 0), s = k.scale, rx = R * s, ry = rx * .53;
  o.push(`<ellipse class="shadow" cx="${(cx + rx * .55).toFixed(1)}" cy="${(cy - ry * .12).toFixed(1)}" rx="${(rx * 1.35).toFixed(1)}" ry="${(ry * .98).toFixed(1)}"/>`);
  o.push(k.cyl(18.6, 5, 0, R, 11.4, 'tin'));
  const band = (z0, z1, c, x0 = -1, x1 = 1) => {
    const p = (f, z) => [cx + f * rx, cy - z * .848 * s + ry * Math.sqrt(Math.max(0, 1 - f * f))], q = [];
    const K = x1 - x0 > 1 ? 14 : 5, f = i => Math.sin(Math.asin(x0) + (Math.asin(x1) - Math.asin(x0)) * i / K);
    for (let i = 0; i <= K; i++) q.push(p(f(i), z1));
    for (let i = K; i >= 0; i--) q.push(p(f(i), z0));
    return `<path class="${c}" d="M${q.map(v => v.map(n => n.toFixed(1)).join(' ')).join('L')}Z"/>`;
  };
  o.push(band(1, 10.4, 'soup'), band(1, 10.4, 'soup-s', .5, 1));
  o.push(band(1.7, 9.7, 'white', -.78, .42), band(8.5, 9, 'ink-f', -.66, .2), band(7.6, 7.9, 'ink-f', -.66, .3));
  for (const [z0, x1] of [[6.6, .1], [5.6, .24], [4.6, 0], [3.6, .18], [2.6, .06]]) o.push(band(z0, z0 + .32, 'mute-f', -.66, x1));
  o.push(`<g class="scan">${band(5.2, 5.6, 'scanline', -.9, .9)}</g>`);
  return { k, body: o.join(''), foot: [-2, 0, 25, 9] };
}

/* ---------- the table ---------- */
const TABLE = { w: 152, d: 62 }; // cm, wide layout
function bench({ w, d }) {
  const k = kit(1), { poly, box } = k, o = [];
  o.push(box(3, 3, -60, w - 6, d - 6, 57, 'panel'));
  for (const x of [w * .25, w * .5, w * .75]) o.push(k.line([[x, d - 3, -3], [x, d - 3, -60]], 'seam'));
  o.push(poly([[3, d - 3, -3], [w - 3, d - 3, -3], [w - 3, d - 3, -7], [3, d - 3, -7]], 'shadow'));
  o.push(box(0, 0, -3, w, d, 3, 'laminate'));
  return { k, body: o.join('') };
}

/* ---------- write ---------- */
// centre of each model's footprint on the wide table
const PLACES = { house: [36, 41], phone: [88, 42] };
const svg = ({ k, body }, cls, pad = 3) => {
  const [x0, y0, x1, y1] = k.bounds, b = [x0 - pad, y0 - pad, x1 - x0 + pad * 2, y1 - y0 + pad * 2].map(v => +v.toFixed(1));
  return { b, s: `<svg class="${cls}" viewBox="${b.join(' ')}" aria-hidden="true" focusable="false">${body}</svg>` };
};
const CROP = 13; // cm of table front left showing below the top
const table = bench(TABLE), T = svg(table, 'bench-table', 0);
const cropY = TABLE.w * UX[1] + TABLE.d * UY[1] + CROP * .848;
T.b[3] = +(cropY - T.b[1]).toFixed(1);
T.s = T.s.replace(/viewBox="[^"]+"/, `viewBox="${T.b.join(' ')}"`);
writeFileSync(new URL('bench-wide.svg', OUT), T.s);
const places = { ratio: +(T.b[2] / T.b[3]).toFixed(4) };
let total = 0;
for (const [name, make] of Object.entries({ house, phone })) {
  const m = make(), v = svg(m, `model-art ${name}`), s = m.k.scale, [fx, fy, fw, fd] = m.foot, [cx, cy] = PLACES[name];
  const ox = cx - (fx + fw / 2) * s, oy = cy - (fy + fd / 2) * s; // model origin on the table
  const X = ox * UX[0] + oy * UY[0] + v.b[0], Y = ox * UX[1] + oy * UY[1] + v.b[1], pc = (a, b) => +(a / b * 100).toFixed(2);
  places[name] = { x: pc(X - T.b[0], T.b[2]), y: pc(Y - T.b[1], T.b[3]), w: pc(v.b[2], T.b[2]) };
  writeFileSync(new URL(`${name}.svg`, OUT), v.s);
  const nodes = (v.s.match(/<(?!\/)/g) || []).length; total += nodes;
  console.log(name, nodes, 'nodes', gzipSync(v.s).length, 'bytes gz', JSON.stringify(places[name]));
}
writeFileSync(new URL('places.json', OUT), JSON.stringify(places, null, 1));
console.log('bench', JSON.stringify(T.b), 'ratio', places.ratio, 'total nodes', total);
