// The bench's drawing kit. Used by .build/bench.mjs to draw the models and by the
// browser to move them, so both agree on where a point in space lands on screen.
//
// Axonometric view, turned 19 degrees and tilted 32, close to the angle of the real
// SafeSense booth photo. x runs right, y comes toward you, z goes up. 1 unit = 1 cm.
const T = 19 * Math.PI / 180, P = 32 * Math.PI / 180;
export const UX = [Math.cos(T), Math.sin(T) * Math.sin(P)];
export const UY = [-Math.sin(T), Math.cos(T) * Math.sin(P)];
export const UZ = Math.cos(P);
export const FLAT = Math.sin(P); // how much a horizontal circle squashes

const n = v => +v.toFixed(2);

export function kit(scale = 1) {
  const bounds = [Infinity, Infinity, -Infinity, -Infinity];
  const at = (x, y, z = 0) => {
    const q = [(x * UX[0] + y * UY[0]) * scale, (x * UX[1] + y * UY[1] - z * UZ) * scale];
    bounds[0] = Math.min(bounds[0], q[0]); bounds[1] = Math.min(bounds[1], q[1]);
    bounds[2] = Math.max(bounds[2], q[0]); bounds[3] = Math.max(bounds[3], q[1]);
    return q;
  };
  const pt = (x, y, z) => at(x, y, z).map(n).join(' ');
  const cls = c => (c ? ` class="${c}"` : '');

  const poly = (points, c, extra = '') => `<path${cls(c)}${extra} d="M${points.map(p => pt(...p)).join('L')}Z"/>`;
  const line = (points, c, extra = '') => `<path${cls(c)}${extra} d="M${points.map(p => pt(...p)).join('L')}"/>`;

  // A solid: top, front (faces you) and side (faces right, in shade).
  function box(x, y, z, w, d, h, mat, hide = '') {
    const a = [x, y + d], b = [x + w, y + d], c = [x + w, y], t = z + h;
    return `<g class="${mat}">`
      + (hide.includes('t') ? '' : poly([[x, y, t], [...c, t], [...b, t], [...a, t]], 't'))
      + (hide.includes('f') ? '' : poly([[...a, t], [...b, t], [...b, z], [...a, z]], 'f'))
      + (hide.includes('s') ? '' : poly([[...b, t], [...c, t], [...c, z], [...b, z]], 's')) + '</g>';
  }

  // An upright cylinder with a shaded strip down its right side.
  function cyl(x, y, z, r, h, mat) {
    const [cx, cy] = at(x, y, z), R = r * scale, e = R * FLAT, H = h * UZ * scale;
    at(x - r, y, z); at(x + r, y, z + h);
    const k = .5, kx = cx + R * k, ky = e * Math.sqrt(1 - k * k);
    return `<g class="${mat}"><path class="f" d="M${n(cx - R)} ${n(cy - H)}V${n(cy)}A${n(R)} ${n(e)} 0 0 0 ${n(cx + R)} ${n(cy)}V${n(cy - H)}Z"/>`
      + `<path class="s" d="M${n(kx)} ${n(cy - H + ky)}V${n(cy + ky)}A${n(R)} ${n(e)} 0 0 0 ${n(cx + R)} ${n(cy)}V${n(cy - H)}Z"/>`
      + `<ellipse class="t" cx="${n(cx)}" cy="${n(cy - H)}" rx="${n(R)}" ry="${n(e)}"/></g>`;
  }

  // Draw flat artwork on a face. Inside, 1 unit = 1 cm, x right and y down.
  const FACES = { front: [UX, [0, UZ]], side: [[-UY[0], -UY[1]], [0, UZ]], top: [UX, UY] };
  function on(face, x, y, z, art, extra = '') {
    const [u, v] = FACES[face], [ox, oy] = at(x, y, z);
    return `<g${extra} transform="matrix(${[...u, ...v].map(k => +(k * scale).toFixed(4)).join(' ')} ${n(ox)} ${n(oy)})">${art}</g>`;
  }

  // Flat shadow: the footprint pushed away from the light, along the table.
  const shadow = (x, y, w, d, len) => poly([[x, y, 0], [x + w, y, 0], [x + w + len, y - len * .35, 0], [x + w + len, y + d - len * .35, 0], [x + w, y + d, 0], [x, y + d, 0]], 'shadow');

  const disc = (x, y, r, c) => { const [cx, cy] = at(x, y); return `<ellipse class="${c}" cx="${n(cx)}" cy="${n(cy)}" rx="${n(r * scale)}" ry="${n(r * FLAT * scale)}"/>`; };

  const led = (x, y, z, r, color) => {
    const [cx, cy] = at(x, y, z).map(n), R = r * scale;
    return `<g class="led ${color}"><circle class="halo" cx="${cx}" cy="${cy}" r="${n(R * 4.2)}"/><circle class="halo" cx="${cx}" cy="${cy}" r="${n(R * 2.4)}"/><circle class="bulb" cx="${cx}" cy="${cy}" r="${n(R)}"/></g>`;
  };

  return { at, pt, poly, line, box, cyl, on, shadow, disc, led, bounds, scale };
}
