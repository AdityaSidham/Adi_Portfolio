// Draws the section backdrops: the cutting mat's printed rulers, the pegboard tools and the hills.
// Run from the repo root: node .build/backdrops.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
mkdirSync('.build/out', { recursive: true });
const CM = 64, n = (v, d = 1) => +v.toFixed(d);

/* cutting mat: printed ticks and centimeter numbers, one strip per edge */
const ticks = (len, up) => { let d = ''; for (let i = 0; i <= len * 10; i++) { const p = n(i * CM / 10), l = i % 10 ? (i % 5 ? 6 : 10) : 15; d += up ? `M${p} 0v${l}` : `M0 ${p}h${l}`; } return d; };
const strip = (len, up) => { const L = len * CM, txt = Array.from({ length: len - 1 }, (_, i) => up ? `<text x="${(i + 1) * CM}" y="29">${i + 1}</text>` : `<text x="25" y="${(i + 1) * CM + 4}">${i + 1}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${up ? L : 36}" height="${up ? 34 : L}"><path d="${ticks(len, up)}" stroke="#fff" stroke-opacity=".5"/><g fill="#fff" fill-opacity=".62" font-family="Helvetica,Arial,sans-serif" font-size="11" text-anchor="middle">${txt}</g></svg>`; };
writeFileSync('assets/img/site/mat-x.svg', strip(44, true)); writeFileSync('assets/img/site/mat-y.svg', strip(80, false));
{ // the angle guide in the corner of every mat
  const R = 6 * CM, c = [R, 0], at = (a, r) => [n(c[0] - Math.cos(a) * r), n(c[1] + Math.sin(a) * r)]; let d = '';
  for (let a = 15; a < 90; a += 15) d += `M${at(a * Math.PI / 180, a % 45 ? CM * 2 : 0)}L${at(a * Math.PI / 180, R - 8)}`;
  for (const r of [2, 4, 5.8]) d += `M${at(0, r * CM)}A${r * CM} ${r * CM} 0 0 0 ${at(Math.PI / 2, r * CM)}`;
  const t = [15, 30, 45, 60, 75].map(a => { const [x, y] = at((a + 2.2) * Math.PI / 180, R - 34); return `<text x="${x}" y="${y}">${a}°</text>`; }).join('');
  writeFileSync('assets/img/site/mat-arc.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${R}" height="${R}"><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".3"/><g fill="#fff" fill-opacity=".62" font-family="Helvetica,Arial,sans-serif" font-size="11" text-anchor="middle">${t}</g></svg>`);
}

/* pegboard tools: the ones a person debugging Arduino circuits reaches for */
const hook = x => `<path class="hook" d="M${x} 4v11"/>`, tool = (x, body) => `<g transform="translate(${x} 0)">${body}</g>`;
const tools = `<svg class="tools" viewBox="0 0 430 190" aria-hidden="true" focusable="false">
${tool(0, `<rect class="shade-t" x="9" y="22" width="84" height="146" rx="13"/>${hook(48)}<rect class="t-amber" x="4" y="14" width="84" height="146" rx="13"/><rect class="t-dark" x="11" y="21" width="70" height="132" rx="8"/><rect class="t-lcd" x="18" y="29" width="56" height="30" rx="3"/><text class="t-num" x="68" y="51" text-anchor="end" font-size="20">5.02</text><circle class="t-steel" cx="46" cy="94" r="20"/><path class="t-line" d="M46 94 57 80"/><circle class="t-red" cx="27" cy="138" r="5"/><circle class="t-steel" cx="46" cy="138" r="5"/><circle class="t-steel" cx="65" cy="138" r="5"/><path class="t-lead" d="M27 138c0 34 22 46 44 32s30-6 34 6"/>`)}
${tool(134, `<path class="shade-t" d="M15 20h18v68l-4 10v32l-5 34-5-34V98l-4-10z"/>${hook(19)}<path class="t-blue" d="M10 12h18v68l-4 10H14l-4-10z"/><path class="t-blue-s" d="M22 12h6v68l-4 10h-2z"/><path class="t-steel" d="M15 90h8v32l-4 34-4-34z"/>`)}
${tool(196, `<path class="shade-t" d="M14 20h18v50l-5 10v86h-8V80l-5-10z"/>${hook(18)}<path class="t-red" d="M9 12h18v50l-5 10h-8l-5-10z"/><path class="t-red-s" d="M21 12h6v50l-5 10h-1z"/><path class="t-steel" d="M14 72h8v80l-2 8h-4l-2-8z"/>`)}
${tool(252, `${hook(44)}<path class="t-grip under" d="M40 74C20 96 12 124 16 166"/><path class="t-grip under" d="M60 74c20 22 28 50 24 92"/><path class="t-grip" d="M36 68C16 90 8 118 12 160"/><path class="t-grip" d="M52 68c20 22 28 50 24 92"/><path class="t-steel" d="M30 18c8-8 12-6 13 2v36l-11 14-9-12z"/><path class="t-steel-s" d="M58 18c-8-8-12-6-13 2v36l11 14 9-12z"/><circle class="t-dark" cx="44" cy="60" r="7"/>`)}
${tool(360, `<circle class="shade-t" cx="39" cy="54" r="33"/>${hook(34)}<path class="t-tape" fill-rule="evenodd" d="M34 13a33 33 0 1 0 0 66 33 33 0 0 0 0-66zm0 17a16 16 0 1 1 0 32 16 16 0 0 1 0-32z"/><path class="t-tape-s" d="M60 66l10 34-13 4-7-29z"/>`)}
</svg>`;
writeFileSync('.build/out/tools.svg', tools.replace(/\n/g, ''));

/* the hills behind Griffith Observatory: three ridges, the last one already in night color */
const W = 1600, H = 260, wave = (x, s) => Math.sin(x * .0041 + s) * .5 + Math.sin(x * .0098 + s * 2.3) * .28 + Math.sin(x * .023 + s * 3.1) * .13 + Math.sin(x * .061 + s) * .05;
const line = (s, base, amp, extra = () => 0) => x => base - wave(x, s) * amp - extra(x);
const ridge = f => { let d = `M0 ${H}`; for (let x = 0; x <= W; x += 16) d += `L${x} ${n(f(x), 0)}`; return d + `V${H}Z`; };
const far = line(1.2, 92, 46), mid = line(4.4, 142, 40, x => 44 * Math.exp(-(((x - 900) / 190) ** 4))), near = line(2.6, 206, 26), ox = 900, oy = mid(ox) + 8;
const obs = `<path class="r2" d="M${ox - 92} ${n(oy + 4)}v-12h10v-14h4v-4a13 13 0 0 1 26 0v4h24v-9h5v-6a23 23 0 0 1 46 0v6h5v9h24v-4a13 13 0 0 1 26 0v4h4v14h10v12z"/>`;
const palm = (x, h, s = 1) => { const y = near(x) + 4; let d = `M${x} ${n(y)}q${4 * s} ${-h / 2} ${2 * s} ${-h}`; const tx = x + 2 * s, ty = y - h; for (const [a, b] of [[-26, 7], [-23, -5], [-12, -14], [5, -16], [19, -9], [26, 4], [18, 14], [-17, 15]]) d += `M${tx} ${n(ty)}q${n(a * .55)} ${n(b - 9)} ${a} ${b}`; return d; };
writeFileSync('.build/out/hills.svg', `<svg class="hills" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><path class="r1" d="${ridge(far)}"/>${obs}<path class="r2" d="${ridge(mid)}"/><path class="r3" d="${ridge(near)}"/><path class="r3-l" d="${palm(212, 96)}${palm(262, 70, -1)}${palm(620, 62)}${palm(1120, 78, -1)}${palm(1392, 104)}${palm(1440, 72, -1)}"/></svg>`);
console.log('backdrops drawn');
