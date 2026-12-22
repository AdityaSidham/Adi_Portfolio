// Draw the workbench and its models. Run: node .build/bench.mjs
// Writes .build/out/<model>.svg and .build/out/places.json; the page builders inline them.
import { writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { kit, UX, UY } from '../assets/js/iso.js';
import { SCALE, figure as figureParts, drawer, fingers, arm as armParts, tile, rod, clawAt, CRATE } from '../assets/js/models.js';

const OUT = new URL('./out/', import.meta.url);
mkdirSync(OUT, { recursive: true });
const r = (x, y, w, h, c, rx = 0) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}"${rx ? ` rx="${rx}"` : ''}/>`;
const dot = (x, y, rad, c) => `<circle class="${c}" cx="${x}" cy="${y}" r="${rad}"/>`;
const txt = (x, y, size, s, c = 'ink', extra = '') => `<text class="${c}" x="${x}" y="${y}" font-size="${size}"${extra}>${s}</text>`;

/* ---------- SafeSense: the cardboard house from the CIIA booth ---------- */
function house() {
  const k = kit(SCALE.house), { box, poly, on, cyl, line, shadow, led } = k, H = 17, o = [];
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
  o.push(led(16, 23.4, z + H + .9, .75, 'amber on'));
  o.push(cyl(18.6, 22.4, z + H, 2, 2.4, 'black'));
  o.push(`<g class="buzz">${line([[21.6, 22.4, z + H + 2.6], [23, 22.4, z + H + 4]], 'ring')}${line([[18.6, 22.4, z + H + 4.6], [18.6, 22.4, z + H + 6.8]], 'ring')}${line([[15.6, 22.4, z + H + 2.9], [14.6, 22.4, z + H + 3.8]], 'ring none')}</g>`);
  // the two messages that leave the house: a text and a Wi-Fi alert
  o.push(`<g class="sig sms">${on('front', 22, 12, z + H + 9, r(0, 0, 8, 5, 'sig-bg', 1) + '<path class="sig-bg" d="M1.4 4.6V6.8L4 4.8Z"/>' + r(1.4, 1.5, 5.2, .7, 'sig-ink') + r(1.4, 2.9, 3.4, .7, 'sig-ink'))}</g>`);
  o.push(`<g class="sig wifi">${on('front', 37, 12, z + H + 8, '<path class="sig-arc" d="M-3.6 -2.2Q0 -5.4 3.6 -2.2M-2 -.6Q0 -2.4 2 -.6"/>' + dot(0, 1.1, .75, 'sig-bg'))}</g>`);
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
  const k = kit(SCALE.phone), { box, poly, on, shadow, at } = k, o = [];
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

/* ---------- FitForm: an artist's mannequin with a rep counter ---------- */
function figure() {
  const k = kit(SCALE.figure), o = [];
  o.push(k.disc(2.6, -.6, 5.6, 'shadow'));
  o.push(k.cyl(.6, 0, 0, 5.2, 1.1, 'ply'));
  o.push(`<g data-part="figure">${figureParts(k)}</g>`);
  o.push(k.shadow(8, 1, 9, 3, 2.4), k.box(8, 1, 0, 9, 3, 7.4, 'black'));
  o.push(k.on('front', 8, 4, 7.4, r(.7, .7, 7.6, 6, 'lcd-glass', .4) + txt(1.5, 2.6, 1.7, 'Reps', 'lcd-text') + txt(1.4, 6, 3.6, '0', 'lcd-text b reps')));
  k.at(0, 0, 33);
  return { k, body: o.join(''), foot: [-4.6, -4, 21.6, 9] };
}

/* ---------- Chat-DB: a small monitor and a card cabinet ---------- */
function terminal() {
  const k = kit(SCALE.terminal), { box, on, shadow } = k, o = [];
  o.push(shadow(0, 0, 17, 10, 4), shadow(20, 1, 9, 9, 4));
  o.push(box(3.5, 1.5, 0, 10, 8, 1.4, 'crt'), box(0, 0, 1.4, 17, 11, 13.6, 'crt'));
  const bars = [60, 51.5, 47.4, 36.5, 26.2];
  o.push(on('front', 0, 11, 15, r(1, 1, 15, 10.4, 'dk-f', 1) + r(1.7, 1.7, 13.6, 9, 'crt-glass', .7)
    + bars.map((b, i) => r(3 + i * 2.3, +(9.6 - b / 9).toFixed(2), 1.5, +(b / 9).toFixed(2), 'bar5')).join('') + r(2.6, 9.6, 11.8, .25, 'bar5-axis')
    + dot(14.6, 12.6, .4, 'turf-f') + r(1.4, 12.3, 4, .5, 'crt-line', .2)));
  o.push(box(20, 1, 0, 9, 9, 12, 'ply'));
  for (const z of [.7, 4.6]) o.push(box(20.4, 10, z, 8.2, .6, 3.1, 'ply'), on('front', 24.5, 10.6, z + 1.55, r(-1.9, -1, 3.8, 1.1, 'card') + dot(0, .85, .42, 'steel')));
  o.push(`<g data-part="drawer">${drawer(k, 0)}</g>`);
  return { k, body: o.join(''), foot: [0, 0, 29, 12], tag: [25, 13.5] };
}

/* ---------- Face and Hand: a wooden hand and five LEDs ---------- */
function hand() {
  const k = kit(SCALE.hand), o = [], hx = 9, hy = 0;
  o.push(`<ellipse class="shadow" cx="${((hx + 2.4) * UX[0] * k.scale).toFixed(1)}" cy="${((hx + 2) * UX[1] * k.scale).toFixed(1)}" rx="6.6" ry="3"/>`);
  o.push(k.cyl(hx, hy, 0, 4, 1.2, 'ply'), rod(k, [hx, hy, 1.4], [hx, hy, 5], 1.5, 'wood'));
  o.push(`<g data-part="fingers">${fingers(k, 2, hx, hy)}</g>`);
  o.push(k.shadow(0, 6, 20, 7, 1.6), k.box(0, 6, 0, 20, 7, 1.3, 'bread'));
  o.push(k.on('top', 0, 6, 1.3, r(.8, 3.25, 18.4, .5, 'bread-line') + r(.8, .7, 18.4, .25, 'rail-r') + r(.8, 6, 18.4, .25, 'rail-b')));
  ['amber', 'green', 'amber', 'green', 'amber'].forEach((c, i) => {
    const x = 2.6 + i * 3.7, [cx, cy] = k.at(x, 9, 4.6);
    o.push(k.line([[x - .35, 9, 1.3], [x - .35, 9, 3]], 'leg'), k.line([[x + .35, 9, 1.3], [x + .35, 9, 3]], 'leg'));
    const X = cx.toFixed(1), w = .95 * k.scale;
    o.push(`<g class="led ${c}${i < 2 ? ' on' : ''}"><circle class="halo" cx="${X}" cy="${cy.toFixed(1)}" r="${(w * 3.4).toFixed(1)}"/><circle class="halo" cx="${X}" cy="${cy.toFixed(1)}" r="${(w * 2.1).toFixed(1)}"/><path class="bulb" d="M${(cx - w).toFixed(2)} ${(cy + w * 1.7).toFixed(2)}V${cy.toFixed(2)}a${w.toFixed(2)} ${w.toFixed(2)} 0 0 1 ${(2 * w).toFixed(2)} 0v${(w * 1.7).toFixed(2)}z"/></g>`);
  });
  k.at(hx, hy, 24);
  return { k, body: o.join(''), foot: [0, -3, 20, 16] };
}

/* ---------- Robotic arm: black brackets, steel pulleys, and the tilt tile ---------- */
function arm(withBox) {
  const k = kit(SCALE.arm), o = [], [mx, my] = clawAt({ roll: 30, pitch: 45 }), q = 2.2, [bx, by] = clawAt({ roll: -30, pitch: 45 });
  o.push(k.shadow(-5, -5, 10, 10, 4));
  if (withBox) o.push(k.poly([[mx - q, my - q, 0], [mx + q, my - q, 0], [mx + q, my + q, 0], [mx - q, my + q, 0]], 'drop'));
  o.push(k.box(-5.5, -5.5, 0, 11, 11, .7, 'black'), k.box(-3.2, -3.2, .7, 6.4, 6.4, 4.1, 'black'));
  o.push(k.on('front', -3.2, 3.2, 4.8, [1, 5.4].map(x => dot(x, 1, .35, 'steel') + dot(x, 3.1, .35, 'steel')).join('')));
  o.push(`<g data-part="arm">${armParts(k, {}, withBox ? { at: [bx, by, CRATE / 2] } : null)}</g>`);
  o.push(k.shadow(-16.5, 5.5, 7, 7, 1.6), k.box(-15.5, 6.5, 0, 5, 5, 1, 'black'));
  o.push(`<g data-part="tile">${tile(k)}</g>`);
  return { k, body: o.join(''), foot: [-17, -5.5, 30, 18] };
}

/* ---------- the scheduling portal: a week on a board, shifts as cards. Not on the bench. ---------- */
function rota() {
  const k = kit(SCALE.terminal), { box, on, shadow, line } = k, o = [], W = 29, days = [[[2.6, 3.4, 'turf-f'], [6.2, 4.6, 'lcd-f']], [[4.4, 5, 'led-f']], [[2.6, 2.6, 'lcd-f'], [8.2, 4.4, 'turf-f']], [[2.6, 5.6, 'led-f'], [8.4, 3, 'lcd-f']], [[5.4, 4.6, 'turf-f']]];
  o.push(shadow(0, 2, W, 5, 4), box(1.5, 0, 0, 2.4, 8, 1.2, 'ply'), box(W - 3.9, 0, 0, 2.4, 8, 1.2, 'ply'));
  o.push(box(0, 3, 1.2, W, 1.6, 19, 'ply'));
  o.push(on('front', 0, 4.6, 20.2, r(1, 1, W - 2, 17, 'paper', .4) + ['M', 'T', 'W', 'T', 'F'].map((d, i) => txt(3 + i * 5.2, 3.1, 1.7, d, 'ink-f b')).join('')
    + [1, 2, 3, 4].map(i => r(1.7 + i * 5.2, 1.6, .12, 15.8, 'mute-f')).join('')
    + days.map((c, i) => c.map(([y, h, m]) => r(2.2 + i * 5.2, y + 1.4, 4.2, h, m, .5)).join('')).join('')));
  o.push(line([[4, 4.6, 21], [4, 4.6, 19.6]], 'leg'));
  return { k, body: o.join(''), foot: [0, 0, W, 8] };
}

/* ---------- the tables ---------- */
function slab({ w, d }, skirt, crop) {
  const k = kit(1), o = [];
  if (skirt) {
    o.push(k.box(3, 3, -60, w - 6, d - 6, 57, 'panel'));
    for (const x of [w * .25, w * .5, w * .75]) o.push(k.line([[x, d - 3, -3], [x, d - 3, -60]], 'seam'));
    o.push(k.poly([[3, d - 3, -3], [w - 3, d - 3, -3], [w - 3, d - 3, -7], [3, d - 3, -7]], 'shadow'));
  }
  o.push(k.box(0, 0, -3, w, d, 3, 'laminate'));
  const b = [...k.bounds]; // x0 y0 x1 y1
  if (skirt) b[3] = w * UX[1] + d * UY[1] + crop * .848;
  return { body: o.join(''), b: [b[0], b[1], b[2] - b[0], b[3] - b[1]] };
}

/* ---------- write ---------- */
const MODELS = { phone, figure, terminal, house, hand, arm };
const WIDE = { w: 160, d: 62 }, SHELF = { w: 78, d: 34 }, ROW = 53, TOP = 22; // TOP: headroom above the first phone-layout shelf
// centre of each model's footprint: on the wide table, and on [shelf, x, y] for phones
const AT = {
  terminal: [[40, 9], [1, 24, 15]], house: [[33, 43], [0, 48, 17]], figure: [[70, 20], [0, 14, 13]],
  phone: [[100, 46], [1, 58, 17]], arm: [[117, 12], [2, 26, 16]], hand: [[143, 43], [2, 58, 16]],
};
const LAYER = { terminal: 1, arm: 1, figure: 2, house: 3, phone: 4, hand: 4 };
const fix = (a, d = 1) => a.map(v => +v.toFixed(d)), pc = (a, b) => +(a / b * 100).toFixed(2);

const wide = slab(WIDE, true, 13), shelf = slab(SHELF, false);
const tallBox = [shelf.b[0], -TOP, shelf.b[2], TOP + ROW * 2 + shelf.b[3]];
const out = (name, s) => { writeFileSync(new URL(`${name}.svg`, OUT), s); return gzipSync(s).length; };
out('bench-wide', `<svg class="bench-table wide" viewBox="${fix(wide.b).join(' ')}" aria-hidden="true" focusable="false">${wide.body}</svg>`);
out('bench-tall', `<svg class="bench-table tall" viewBox="${fix(tallBox).join(' ')}" aria-hidden="true" focusable="false">${[0, 1, 2].map(i => `<g transform="translate(0 ${i * ROW})">${shelf.body}</g>`).join('')}</svg>`);
const places = { wide: +(wide.b[2] / wide.b[3]).toFixed(4), tall: +(tallBox[2] / tallBox[3]).toFixed(4), models: {} };
// trays for the hardware section, and the stage for the FitForm demo
const TRAY = { w: 62, d: 36 };
const tray = (name, make, up) => {
  const base = slab(TRAY, false), { k, body, foot: [fx, fy, fw, fd] } = make(), s = k.scale * up;
  const ox = TRAY.w / 2 - (fx + fw / 2) * s, oy = TRAY.d / 2 - (fy + fd / 2) * s, X = ox * UX[0] + oy * UY[0], Y = ox * UX[1] + oy * UY[1];
  const b = [base.b[0], -22, base.b[2], base.b[3] + 22];
  out(`tray-${name}`, `<svg class="art ${name}" viewBox="${fix(b).join(' ')}" aria-hidden="true" focusable="false">${base.body}<g transform="translate(${fix([X, Y], 2).join(' ')}) scale(${up})">${body}</g></svg>`);
};
tray('house', house, 1.16); tray('hand', hand, 1.5); tray('arm', () => arm(true), 1.4);
{
  const k = kit(SCALE.figure);
  out('figure-demo', `<svg class="art figure" viewBox="-12 -32 27 37" aria-hidden="true" focusable="false">${k.disc(2.8, -.6, 6.2, 'shadow')}${k.cyl(.6, 0, 0, 5.8, 1.1, 'ply')}<g data-part="figure">${figureParts(k)}</g><circle class="handle" r="1.75"/></svg>`);
}
{
  const { k, body } = rota(), [x0, y0, x1, y1] = k.bounds;
  out('rota', `<svg class="art rota" viewBox="${fix([x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2]).join(' ')}" aria-hidden="true" focusable="false">${body}</svg>`);
}
let nodes = 0, bytes = 0;
for (const [name, make] of Object.entries(MODELS)) {
  const { k, body, foot: [fx, fy, fw, fd], tag = [fx + fw / 2, fy + fd] } = make(), s = k.scale, [x0, y0, x1, y1] = k.bounds;
  const b = [x0 - 3, y0 - 3, x1 - x0 + 6, y1 - y0 + 6], svg = `<svg class="art ${name}" viewBox="${fix(b).join(' ')}" aria-hidden="true" focusable="false">${body}</svg>`;
  const spot = ([cx, cy], box, dy = 0) => {
    const ox = cx - (fx + fw / 2) * s, oy = cy - (fy + fd / 2) * s;
    return [pc(ox * UX[0] + oy * UY[0] + b[0] - box[0], box[2]), pc(ox * UX[1] + oy * UY[1] + b[1] + dy - box[1], box[3]), pc(b[2], box[2])];
  };
  const [w, [row, tx, ty]] = AT[name], lx = (tag[0] * UX[0] + tag[1] * UY[0]) * s, ly = (tag[0] * UX[1] + tag[1] * UY[1]) * s;
  places.models[name] = { wide: spot(w, wide.b), tall: spot([tx, ty], tallBox, row * ROW), label: [pc(lx - b[0], b[2]), pc(ly - b[1], b[3])], layer: LAYER[name] };
  const gz = out(name, svg), n = (svg.match(/<(?!\/)/g) || []).length; nodes += n; bytes += gz;
  console.log(name.padEnd(9), String(n).padStart(4), 'nodes', gz, 'bytes gz');
}
writeFileSync(new URL('places.json', OUT), JSON.stringify(places, null, 1));
console.log('total', nodes, 'nodes', bytes, 'bytes gz');
