// 종이 한옥 마을 (papercraft hanok village): a late-autumn Korean village as a pop-up book, for a middle-school art
// lesson demo. Harness: the skill's popup-3d harness, unchanged. Everything below is this world's own.
/*
BRIEF      late autumn (늦가을) in a Korean mountain village, mid-afternoon, calm and warm; must: giwa (tiled) and choga
           (thatched) houses, stone walls, onggi jar terraces, persimmon trees, red pines, golden rice paddies, jangseung,
           a stone pagoda, red peppers drying in yards. No hero (a diorama). Must-not: Japanese/Chinese roof forms, sky.
SUBJECT    a village nestled under layered mountains (배산임수): a dirt lane climbs from the lower right past the yards
           to the pagoda; the eye lands first on the big giwa house with its jar terrace and persimmon tree.
STOCK      cream cardstock, quiet fibre; thatch and paddies on kraft-ish warm stock
PALETTE    ground #d4c6a0 / #c4b48a, lane #eee0bd, paddy gold #d6ad48 / stubble #bfa264, plaster #eee5cf, timber #6a3e26,
           giwa #59606b, thatch #c9a256, pine #3f6648 / trunk #9a5634, persimmon #e0702a, leaf rust #b8562e,
           onggi #5b3323, granite #b5ad9d, ink #2e2018, shadow tint warm amber
LIGHT      harness day key (warm, from the left, ~50 deg up), fill ~1/3, warm amber shadows
LENS       harness default 26 deg, pitch 47, sharp band through the village centre, big blurred pines at the bottom
GROUND     packed earth with grass drifts, a torn pale lane, terraced paddies (golden + harvested stubble), straw mats
           with red peppers, pale swept yards (마당)
LAYOUT     lane bottom-right -> top-left; three giwa houses and three choga along it; pagoda and jangseung at the lane's
           top and foot; paddies to the right; layered mountains along the far edge
LIFE       falling persimmon / rust leaves, magpies crossing, chimney smoke, cloud shadows, hens pecking
TYPES      box folds (houses), crosses (pines, persimmon trees), layered cards (bushes, mountains), single cards (props)
SOUND      harness default flaps only
*/
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, layeredCard, clusterLayout, boxFold } from 'papercraft/lib/paperkit-3d.js';
import * as EX from 'papercraft/examples/countryside.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import { glideSchedule, polarCameraPos, checkContinuity } from 'papercraft/lib/paper-motion.js';
import { renderScoreOffline } from 'papercraft/lib/paper-music.js';
const FILM = new URLSearchParams(location.search).has('film');   // ?film: the 12 s opening film (no clicks, scripted camera)

const C = {
  ground: '#c9c4a8', groundB: '#b9b594', grass: '#97a274', lane: '#ebe4cd', yard: '#e4dfca',
  paddy: '#d6ad48', paddyB: '#c99a38', stubble: '#bfa264', bund: '#9c9a62',
  plaster: '#eee5cf', timber: '#6a3e26', hanji: '#f6ecd2', giwa: '#59606b', giwaB: '#4a5059', mud: '#d6b98c',
  thatch: '#b89458', pine: '#3f6648', pineB: '#56795a', trunk: '#9a5634', persimmon: '#e0702a', leafRust: '#b8562e',
  leafOchre: '#cf9a3c', onggi: '#5b3323', granite: '#b5ad9d', ink: '#2e2018', pepper: '#c23a28', straw: '#d9c08a',
  cosmos: '#e48aa6', mountain: '#8f9a6e', mountainB: '#b08a52',
};

const laneX = (z) => 3 + z * 0.62 + Math.sin(z * 0.14 + 1) * 2.6 + Math.sin(z * 0.23) * 2.0;   // bottom right -> top left
const H = createHarness({ ground: C.ground, view: { pitch: 47, dist: 62, target: [0, 1.5, -7] }, bounds: { x0: -64, x1: 64, z0: -62, z1: 38 },
  ...(FILM ? { autoOpen: false, roam: true, crossTurn: 40 } : {}) });
const { flags } = H;
let RES = 1;
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: RES, ...o });

// ---- the paddies and yards (placement data shared by the ground print and the keep-outs) ----------------------------
const PADDIES = [   // x, z, w, d, angle, harvested?
  [17, -6, 9, 6, 0.12, false], [27, -4, 8, 6.5, 0.18, true], [19, 1.5, 9.5, 5.5, 0.08, true], [29, 4, 8, 6, 0.2, false],
  [15, -14, 8, 5.5, 0.1, true], [25, -13, 9, 6, 0.16, false], [-30, 2, 9, 6, -0.2, false], [-40, -2, 8, 6, -0.25, true],
];
const paddyPts = ([x, z, w, d, a], k = 1) => [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]]
  .map(([u, v]) => [x + u * k * Math.cos(a) - v * k * Math.sin(a), z + u * k * Math.sin(a) + v * k * Math.cos(a)]);
const side = (z) => (z > -12 ? -1 : 1);                                   // which side of the lane the houses sit on
const at = (z, off) => [laneX(z) + side(z) * off, z];
const HOUSES = [   // z, offset from lane, kind, w, d, yaw, seed
  [-3.5, 8.0, 'giwa', 6.2, 4.2, 0.18, 11], [-11, 8.5, 'choga', 4.6, 3.6, 0.3, 21], [-19, 7.5, 'giwa', 5.6, 4.0, -0.2, 31],
  [3.5, 7.5, 'choga', 4.4, 3.4, 0.1, 41], [-26, 8.0, 'choga', 4.4, 3.4, -0.25, 51], [-15, -9.0, 'giwa', 5.4, 3.8, -0.15, 61],
];
const yardOf = ([z, off, , w, d, yaw]) => { const [x, hz] = at(z, off); return [x + Math.sin(yaw) * (d / 2 + 2.2), hz + Math.cos(yaw) * (d / 2 + 2.2), w * 0.75, 2.4]; };

// ---- the printed ground ------------------------------------------------------------------------------------------
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, band, ribbon, drifts }) => {
  washes([C.ground, C.ground, C.groundB, P2.mix(C.grass, C.ground, 0.5), C.ground]);
  // terraced paddies: a darker grass bund under each, then the field: standing gold rice (dabs) or cut stubble rows
  for (const p of PADDIES) {
    torn(paddyPts(p, 1.12), P2.rgba(C.bund, 0.85));
    torn(paddyPts(p), p[5] ? C.stubble : C.paddy, 'rgba(250,240,215,0.4)');
    const [px, pz, w, d, a] = p;
    g.save(); g.translate(X(px), Z(pz)); g.rotate(a);
    for (let v = -d / 2 + 0.5; v < d / 2 - 0.3; v += 0.55) for (let u = -w / 2 + 0.5; u < w / 2 - 0.3; u += 0.42) {
      if (p[5]) { g.fillStyle = P2.rgba(P2.shade(C.stubble, -0.35), 0.6); g.fillRect(u * ppu, v * ppu, 0.08 * ppu, 0.14 * ppu); }
      else { g.fillStyle = P2.rgba(rnd() < 0.5 ? P2.shade(C.paddy, 0.22) : P2.shade(C.paddyB, -0.12), 0.75);
        g.beginPath(); g.ellipse(u * ppu, v * ppu, 0.2 * ppu, 0.12 * ppu, 0.4, 0, 7); g.fill(); }
    }
    g.restore();
  }
  // swept yards in front of each house, with straw mats of red peppers drying
  for (const h of HOUSES) {
    const [yx, yz, yw, yd] = yardOf(h);
    torn(Array.from({ length: 28 }, (_, i) => { const t = i / 28 * 6.283; return [yx + Math.cos(t) * yw * (1 + 0.06 * Math.sin(t * 3)), yz + Math.sin(t) * yd]; }), C.yard);
    if (h[2] === 'giwa' || h[6] === 41) {
      const mx = yx - yw * 0.35, mz = yz + 0.3;
      torn([[mx - 1.3, mz - 0.8], [mx + 1.3, mz - 0.8], [mx + 1.3, mz + 0.8], [mx - 1.3, mz + 0.8]], C.straw);
      g.strokeStyle = P2.rgba(P2.shade(C.straw, -0.3), 0.6); g.lineWidth = 0.06 * ppu;
      for (let u = -1.2; u < 1.25; u += 0.22) { g.beginPath(); g.moveTo(X(mx + u), Z(mz - 0.75)); g.lineTo(X(mx + u), Z(mz + 0.75)); g.stroke(); }
      for (let k = 0; k < 70; k++) { const x = mx + (rnd() - 0.5) * 2.3, z = mz + (rnd() - 0.5) * 1.3;
        g.fillStyle = rnd() < 0.8 ? C.pepper : '#8f2418'; g.beginPath(); g.ellipse(X(x), Z(z), 0.2 * ppu, 0.07 * ppu, rnd() * 3, 0, 7); g.fill(); }
    }
  }
  // the lane: a torn strip of pale earth, a worn centre, a grassy fringe and grit
  torn(band(laneX, (z) => 1.5 + Math.sin(z * 0.45) * 0.15), C.lane);
  ribbon(laneX, 0.8, P2.rgba('#f8eed4', 0.5), undefined, undefined, 0.2);
  for (const sd of [-1, 1]) ribbon((z) => laneX(z) + sd * (1.72 + Math.sin(z * 0.45) * 0.15), 0.4, P2.rgba(P2.shade(C.grass, -0.1), 0.3), undefined, undefined, 0.15);
  for (let k = 0, n = Math.round(18 * (H.bounds.z1 - H.bounds.z0)); k < n; k++) {
    const z = H.bounds.z0 + rnd() * (H.bounds.z1 - H.bounds.z0), x = laneX(z) + (rnd() - 0.5) * 2.6, r = (0.05 + rnd() * 0.07) * ppu;
    g.fillStyle = rnd() < 0.6 ? P2.rgba(P2.shade(C.lane, -0.3), 0.55) : P2.rgba('#fff8e6', 0.7);
    g.beginPath(); g.ellipse(X(x), Z(z), r * 1.3, r, rnd() * 3, 0, 7); g.fill();
  }
  drifts((x, y) => {   // dry grass ticks and fallen leaves gathered in drifts
    if (rnd() < 0.7) { g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#8f8a55' : '#b39a5a', 0.7); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 5 - rnd() * 4); g.stroke(); }
    else { g.fillStyle = [C.leafRust, C.leafOchre, C.persimmon][Math.floor(rnd() * 3)]; g.beginPath(); g.ellipse(x, y, 2.6, 1.3, rnd() * 3, 0, 7); g.fill(); }
  });
});

// ---- the pieces ----------------------------------------------------------------------------------------------------
let rnd = P2.rng(7);
const D = P2.draw2, between = (a, b) => a + rnd() * (b - a);
const mound = (w, h, lobes = 7, depth = 0.18) => P2.shape.mound(rnd, { w, h, lobes, depth });
const peak = (w, h, lean = 0.15) => { const p = [[w / 2, 0]]; for (let i = 1; i < 28; i++) { const t = i / 28, x = w / 2 - t * w, k = Math.min(1, Math.abs(x / (w / 2) - lean)); p.push([x, h * (1 - Math.pow(k, 1.7)) * (0.95 + 0.05 * Math.sin(t * 11))]); } p.push([-w / 2, 0]); return p; };

// hanok walls: plaster panels between dark timber posts, a lintel, hanji lattice doors, a granite plinth (기단)
const paintHanokFront = ({ wall, wallH, doors = 3, plinth = true }) => (P) => {
  const { box, g } = P, W = box.w, x0 = box.x0;
  P.gradient(P2.shade(wall, 0.06), P2.shade(wall, -0.08), 0.5); P.felt(0.8);
  const ph = plinth ? wallH * 0.17 : 0;
  if (plinth) { P.layer((gg) => gg.fillRect(x0 - 1, box.y0 - 1, W + 2, ph + 1), C.granite, { lip: 0.8, depth: 0.8 });
    P.marks('brick', { color: P2.shade(C.granite, -0.35), alpha: 0.5, size: 0.09, region: { ...box, y1: ph } }); }
  P.layer((gg) => gg.fillRect(x0 - 1, ph, W + 2, wallH * 0.06), P2.shade(C.timber, 0.25), { lip: 0.7 });   // the maru edge
  const n = doors + 1, bayW = W / n, top = wallH * 0.86;
  P.layer((gg) => { gg.fillRect(x0 - 1, top, W + 2, wallH * 0.08); for (let i = 0; i <= n; i++) gg.fillRect(x0 + i * bayW - bayW * 0.05, ph, bayW * 0.1, wallH); }, C.timber, { lip: 0.7 });
  for (let i = 0; i < n; i++) {
    if (i === 0 || i === n - 1) continue;                                // end bays stay plaster
    const dx = x0 + i * bayW + bayW * 0.12, dw = bayW * 0.76, dy = ph + wallH * 0.1, dh = top - dy - wallH * 0.04;
    P.layer((gg) => gg.fillRect(dx, dy, dw, dh), C.hanji, { lip: 0.9, depth: 0.8 });
    P.draw((gg) => { gg.strokeStyle = P2.rgba(C.timber, 0.85); gg.lineWidth = Math.max(1.5, dw * 0.035) / P.px * P.px;
      gg.lineWidth = dw * 0.035; gg.strokeRect(dx, dy, dw, dh);
      for (let k = 1; k < 4; k++) { gg.beginPath(); gg.moveTo(dx + dw * k / 4, dy); gg.lineTo(dx + dw * k / 4, dy + dh); gg.stroke(); }
      for (let k = 1; k < 6; k++) { gg.beginPath(); gg.moveTo(dx, dy + dh * k / 6); gg.lineTo(dx + dw, dy + dh * k / 6); gg.stroke(); } });
  }
  P.innerShade(P2.shade(wall, -0.6), { alpha: 0.3, blurPx: 10 });
};
const paintHanokGable = ({ wall, wallH }) => (P) => {
  const { box } = P;
  P.gradient(P2.shade(wall, 0.04), P2.shade(wall, -0.1), 0.5); P.felt(0.8);
  P.layer((gg) => gg.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, wallH * 0.17 + 1), C.granite, { lip: 0.8 });
  P.layer((gg) => { gg.fillRect(box.x0 - 1, wallH * 0.82, box.w + 2, wallH * 0.07); gg.fillRect(box.x0 + box.w * 0.47, wallH * 0.17, box.w * 0.07, wallH); }, C.timber, { lip: 0.7 });
  P.layer((gg) => gg.fillRect(box.x0 + box.w * 0.15, wallH * 0.42, box.w * 0.22, wallH * 0.24), C.hanji, { lip: 0.8 });
  P.innerShade(P2.shade(wall, -0.6), { alpha: 0.3, blurPx: 10 });
};
// giwa roof slope: charcoal tiles in vertical runs (골기와), round end tiles along the eave, a pale mortar ridge line
const paintGiwa = (c) => (P) => {
  const { box } = P, n = Math.round(box.w / 0.42);
  P.gradient(P2.shade(c, 0.1), P2.shade(c, -0.12), 0); P.felt(0.6);
  P.layer((gg) => { for (let i = 0; i < n; i++) gg.fillRect(box.x0 + box.w * (i + 0.3) / n, box.y0 - 1, box.w * 0.4 / n, box.h + 2); }, P2.shade(c, 0.18), { lip: 0.8, depth: 0.7 });
  P.layer((gg) => { for (let i = 0; i < n; i++) { gg.beginPath(); gg.arc(box.x0 + box.w * (i + 0.5) / n, box.y0 + box.h * 0.045, box.w * 0.3 / n, 0, 7); gg.fill(); } }, P2.shade(c, -0.2), { lip: 0.9 });
  P.layer((gg) => gg.fillRect(box.x0 - 1, box.y1 - box.h * 0.07, box.w + 2, box.h * 0.07 + 1), '#e9e2d0', { lip: 0.6 });
  P.innerShade(P2.shade(c, -0.6), { alpha: 0.25, blurPx: 8 });
};
// thatch slope: straw with combed strokes and the rope net (새끼줄) that ties it down
const paintThatch = (c) => (P) => {
  const { box } = P;
  P.gradient(P2.shade(c, 0.12), P2.shade(c, -0.14), 0); P.felt(1);
  P.marks('hatch', { color: P2.shade(c, -0.35), alpha: 0.45, size: 0.035, angle: 1.45 });
  P.marks('hatch', { color: P2.shade(c, 0.35), alpha: 0.35, size: 0.05, angle: 1.6 });
  P.marks('tick', { color: P2.shade(c, -0.45), alpha: 0.5, size: 0.06, density: 1.4 });
  P.layer((gg) => { for (let k = 0; k < 4; k++) gg.fillRect(box.x0 - 1, box.y0 + box.h * (0.22 + k * 0.2), box.w + 2, box.h * 0.025); }, P2.shade(c, -0.25), { lip: 0.5, depth: 0.5 });
  P.layer((gg) => { for (let i = 0; i < 9; i++) { const x = box.x0 + box.w * (i + 0.5) / 9; gg.fillRect(x - box.w * 0.006, box.y0 - 1, box.w * 0.012, box.h + 2); } }, P2.shade(c, -0.3), { lip: 0.5, depth: 0.5 });
  P.layer((gg) => gg.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.1), P2.shade(c, -0.18), { lip: 0.9 });   // the trimmed eave
  P.innerShade(P2.shade(c, -0.6), { alpha: 0.3, blurPx: 10 });
};
// a ridge piece standing on the roof's ridge frame: giwa = a dark ridge with upturned ends; choga = a straw roll
function ridgeCard(house, w, kind, seed) {
  const L = w / 2 + 0.45, pts = [];
  if (kind === 'giwa') { for (let i = 0; i <= 20; i++) { const x = -L + 2 * L * i / 20, e = Math.pow(Math.abs(x) / L, 6); pts.push([x, 0.32 + e * 0.55]); } pts.push([L, 0], [-L, 0]); }
  else { for (let i = 0; i <= 20; i++) { const x = -L * 0.92 + 2 * L * 0.92 * i / 20; pts.push([x, 0.34 + 0.06 * Math.sin(i * 1.7)]); } pts.push([L * 0.92, 0], [-L * 0.92, 0]); }
  const col = kind === 'giwa' ? C.giwaB : P2.shade(C.thatch, -0.1);
  const m = makeCard(pts.reverse(), { paper: H.paper, thickness: 0.08, edgeWidth: 0.06, back: 'kraft', seed, folds: ['bottom'], pxPerUnit: 48, paint: (P) => {
    P.gradient(P2.shade(col, 0.12), P2.shade(col, -0.12), 0); P.felt(0.7);
    if (kind === 'giwa') P.layer((gg) => gg.fillRect(P.box.x0 - 1, P.box.y0 + P.box.h * 0.1, P.box.w + 2, P.box.h * 0.16), '#e9e2d0', { lip: 0.6 });
    else P.marks('hatch', { color: P2.shade(col, -0.35), alpha: 0.5, size: 0.08, angle: 0.8 });
    P.innerShade(P2.shade(col, -0.6), { alpha: 0.3, blurPx: 6 });
  } });
  m.position.set(0, -0.12, 0); house.userData.ridge.add(m);
}
function hanok(kind, w, d, seed, x, z) {
  const giwa = kind === 'giwa', wallH = giwa ? 2.9 : 2.5, roofH = giwa ? 2.4 : 2.0, wall = giwa ? C.plaster : C.mud;
  const g = boxFold({ w, d, wallH, roofH, overhang: giwa ? 0.7 : 0.55, paper: H.paper, seed, print: H.cardOpts(x, z), paints: {
    front: paintHanokFront({ wall, wallH, doors: Math.max(2, Math.round(w / 2)) }),
    gable: paintHanokGable({ wall, wallH }),
    roof: giwa ? paintGiwa(seed % 2 ? C.giwa : C.giwaB) : paintThatch(C.thatch),
  } });
  ridgeCard(g, w, kind, seed + 50);
  return { g, height: wallH + roofH };
}

// small props: every one designed for this village
const onggiPrint = (gg, ink, x, h, wid) => {   // one jar: body, shoulder band, lid; a glaze highlight printed on it
  gg.fillStyle = ink(P2.shade(C.onggi, (rnd() - 0.5) * 0.12)); D.ell(gg, x, h * 0.5, wid / 2, h * 0.5); D.rect(gg, x - wid * 0.32, h * 0.7, wid * 0.64, h * 0.34, wid * 0.08);
  gg.fillStyle = ink(P2.shade(C.onggi, -0.25)); D.ell(gg, x, h * 1.04, wid * 0.36, h * 0.09);
  gg.fillStyle = ink('#8b5a3a', 'print'); D.ell(gg, x - wid * 0.18, h * 0.62, wid * 0.08, h * 0.18, 0.2);
  gg.fillStyle = ink('#3a1e12', 'print'); D.rect(gg, x - wid * 0.45, h * 0.66, wid * 0.9, h * 0.03);
};
const K = {
  pine: () => { const h = between(7.5, 9.5), lean = (rnd() - 0.5) * 0.8; return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.trunk); const pts = [];
    for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([Math.sin(t * 2.6) * 0.45 + lean * t - 0.22 * (1 - t * 0.5), t * h * 0.82]); }
    for (let i = 10; i >= 0; i--) { const t = i / 10; pts.push([Math.sin(t * 2.6) * 0.45 + lean * t + 0.22 * (1 - t * 0.5), t * h * 0.82]); }
    D.poly(gg, pts);
    gg.fillStyle = ink('#6e3a22', 'print'); for (let i = 1; i < 8; i++) { const t = i / 9; D.ell(gg, Math.sin(t * 2.6) * 0.45 + lean * t, t * h * 0.8, 0.12, 0.05, 0.3); }
    const pads = [[lean + 0.1, 0.92, 2.4], [lean - 1.2, 0.76, 1.8], [lean + 1.3, 0.68, 1.9], [lean - 0.5, 0.58, 1.5], [lean + 0.6, 0.82, 1.6]];
    for (const [px, py, pw] of pads) { gg.fillStyle = ink(C.pine); D.ell(gg, px, py * h, pw, pw * 0.38); }
    for (const [px, py, pw] of pads) { gg.fillStyle = ink(C.pineB); D.ell(gg, px - pw * 0.15, py * h + pw * 0.12, pw * 0.7, pw * 0.2); }
    gg.fillStyle = ink('#7f9a6a', 'print'); for (const [px, py, pw] of pads) for (let k = -2; k <= 2; k++) D.ell(gg, px + k * pw * 0.28, py * h + pw * 0.16, pw * 0.1, pw * 0.05, 0.4);
  }, { w: 8, h: h * 1.18, name: 'pine' }); },
  persimmon: () => { const h = between(6.5, 8); return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink('#5e3a28'); D.rect(gg, -0.3, 0, 0.6, h * 0.45, 0.1);
    for (const [a, l] of [[-0.7, 0.35], [0.6, 0.32], [-0.2, 0.3], [0.15, 0.36]]) D.poly(gg, [[-0.12, h * 0.4], [0.12, h * 0.4], [Math.sin(a) * h * l + 0.08, h * (0.4 + Math.cos(a) * l * 0.8)], [Math.sin(a) * h * l - 0.08, h * (0.4 + Math.cos(a) * l * 0.8)]]);
    for (const [cx, cy, r] of [[0, 0.72, 1.9], [-1.5, 0.62, 1.3], [1.5, 0.6, 1.35], [-0.7, 0.86, 1.2], [0.9, 0.85, 1.1]]) { gg.fillStyle = ink(rnd() < 0.5 ? C.leafRust : C.leafOchre); D.ell(gg, cx, cy * h, r, r * 0.78); }
    for (let k = 0; k < 16; k++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 1.9; gg.fillStyle = ink(C.persimmon); D.ell(gg, Math.cos(a) * r * 1.2, h * 0.72 + Math.sin(a) * r * 0.85, 0.24, 0.22); }
    gg.fillStyle = ink('#f3b05a', 'print'); for (let k = 0; k < 6; k++) D.ell(gg, (rnd() - 0.5) * 3.2, h * (0.6 + rnd() * 0.25), 0.07, 0.06);
  }, { w: 6.4, h: h * 1.16, name: 'persimmon' }); },
  jars: () => P2.drawnPiece((gg, ink) => {   // 장독대: a granite step with 5-6 onggi jars of different sizes
    gg.fillStyle = ink(C.granite); D.rect(gg, -2.6, 0, 5.2, 0.45, 0.06);
    gg.fillStyle = ink(P2.shade(C.granite, -0.2), 'print'); D.rect(gg, -2.6, 0.18, 5.2, 0.04);
    const jars = [[-1.9, 1.5, 1.0], [-0.85, 2.0, 1.3], [0.35, 1.7, 1.1], [1.45, 2.2, 1.35], [-1.35, 1.0, 0.75], [0.95, 1.05, 0.8]];
    for (const [x, hh, wid] of jars.slice(0, 4)) onggiPrint(gg, ink, x, hh, wid);
    gg.save(); gg.translate(0, 0.02); for (const [x, hh, wid] of jars.slice(4)) onggiPrint(gg, ink, x, hh, wid); gg.restore();
  }, { w: 5.4, h: 2.5, name: 'jars' }),
  jar: () => { const hh = between(1.1, 1.6); return P2.drawnPiece((gg, ink) => onggiPrint(gg, ink, 0, hh, hh * 0.72), { w: hh, h: hh * 1.2, name: 'jar' }); },
  wall: (w = 6) => P2.drawnPiece((gg, ink) => {   // 돌담: rounded fieldstones, a thatched cap
    gg.fillStyle = ink(P2.shade(C.granite, -0.15)); D.rect(gg, -w / 2, 0, w, 1.3, 0.15);
    for (let row = 0; row < 3; row++) for (let x = -w / 2 + 0.35 + (row % 2) * 0.3; x < w / 2 - 0.25; x += 0.6) {
      gg.fillStyle = ink(P2.shade(C.granite, (rnd() - 0.4) * 0.22)); D.ell(gg, x, 0.25 + row * 0.38, 0.29, 0.18, (rnd() - 0.5) * 0.4); }
    gg.fillStyle = ink(P2.shade(C.thatch, -0.08)); D.rect(gg, -w / 2 - 0.1, 1.22, w + 0.2, 0.3, 0.14);
  }, { w: w + 0.4, h: 1.6, name: 'stone wall' }),
  jangseung: () => P2.drawnPiece((gg, ink) => {   // a pair of village guardians: big eyes, a toothy grin, a tall hat on one
    for (const [x, hat] of [[-0.55, true], [0.55, false]]) {
      gg.fillStyle = ink('#a8764a'); D.rect(gg, x - 0.36, 0, 0.72, 3.0, 0.2);
      gg.fillStyle = ink(hat ? '#2e2a2a' : '#a8764a'); if (hat) D.rect(gg, x - 0.4, 2.9, 0.8, 0.7, 0.12); else D.ell(gg, x, 3.0, 0.36, 0.3);
      gg.fillStyle = ink(hat ? '#c23a28' : '#d9c48a'); D.rect(gg, x - 0.36, 0.3, 0.72, 1.3, 0.05);
      gg.fillStyle = ink('#f4ead2', 'print'); D.ell(gg, x - 0.15, 2.45, 0.12, 0.13); D.ell(gg, x + 0.15, 2.45, 0.12, 0.13); D.rect(gg, x - 0.22, 1.9, 0.44, 0.16, 0.05);
      gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, x - 0.15, 2.45, 0.05, 0.06); D.ell(gg, x + 0.15, 2.45, 0.05, 0.06); D.rect(gg, x - 0.04, 2.1, 0.08, 0.25);
      gg.fillStyle = ink('#2a1608', 'print'); for (let k = 0; k < 3; k++) D.rect(gg, x - 0.08, 0.55 + k * 0.3, 0.16, 0.16);
    }
  }, { w: 1.9, h: 3.8, name: 'jangseung' }),
  pagoda: () => P2.drawnPiece((gg, ink) => {   // a three-storey stone pagoda (석탑)
    gg.fillStyle = ink(P2.shade(C.granite, -0.1)); D.rect(gg, -1.4, 0, 2.8, 0.9, 0.05);
    let y = 0.9;
    for (let k = 0; k < 3; k++) { const bw = 1.5 - k * 0.3, bh = 1.0 - k * 0.2, rw = 2.4 - k * 0.42;
      gg.fillStyle = ink(P2.shade(C.granite, 0.06 - k * 0.03)); D.rect(gg, -bw / 2, y, bw, bh);
      gg.fillStyle = ink(P2.shade(C.granite, -0.08)); D.poly(gg, [[-rw / 2, y + bh], [rw / 2, y + bh], [rw / 2 + 0.12, y + bh + 0.3], [rw / 2 - 0.25, y + bh + 0.42], [-rw / 2 + 0.25, y + bh + 0.42], [-rw / 2 - 0.12, y + bh + 0.3]]);
      gg.fillStyle = ink(P2.shade(C.granite, -0.3), 'print'); D.rect(gg, -0.04, y + 0.1, 0.08, bh - 0.2);
      y += bh + 0.42; }
    gg.fillStyle = ink(P2.shade(C.granite, -0.18)); D.rect(gg, -0.1, y, 0.2, 0.9); D.ell(gg, 0, y + 0.45, 0.2, 0.12); D.ell(gg, 0, y + 0.75, 0.16, 0.1);
  }, { w: 2.9, h: 5.6, name: 'pagoda' }),
  firewood: () => P2.drawnPiece((gg, ink) => {   // 장작더미: split logs stacked, round ends facing out
    gg.fillStyle = ink('#7a4a2c'); D.rect(gg, -1.3, 0, 2.6, 1.5, 0.1);
    for (let r = 0; r < 4; r++) for (let x = -1.1 + (r % 2) * 0.17; x < 1.15; x += 0.34) { gg.fillStyle = ink(rnd() < 0.5 ? '#e2c08a' : '#d4a96c'); D.ell(gg, x, 0.2 + r * 0.36, 0.15, 0.15); }
    gg.fillStyle = ink('#9a6a3c', 'print'); for (let k = 0; k < 10; k++) D.ell(gg, -1.1 + rnd() * 2.2, 0.2 + Math.floor(rnd() * 4) * 0.36, 0.04, 0.04);
  }, { w: 2.7, h: 1.6, name: 'firewood' }),
  sheaf: () => [P2.roughen((() => { const p = [[-1.5, 0], [1.5, 0]]; for (let i = 1; i < 20; i++) { const a = i / 20 * Math.PI; p.push([Math.cos(a) * 1.5, Math.sin(a) * 2.1 + (i === 10 ? 0.4 : 0)]); } return p; })(), rnd),
    (P) => { const c = C.straw; P.gradient(P2.shade(c, 0.12), P2.shade(c, -0.16), 0.5); P.marks('hatch', { color: P2.shade(c, -0.4), alpha: 0.45, size: 0.05, angle: 1.3 });
      P.layer((gg) => gg.fillRect(P.box.x0 - 1, P.box.y0 + P.box.h * 0.35, P.box.w + 2, P.box.h * 0.08), '#8a6a34', { lip: 0.6 }); P.innerShade(P2.shade(c, -0.6), { alpha: 0.4, blurPx: 8 }); }],
  grass: () => [P2.shape.mound(rnd, { w: between(2.6, 3.4), h: between(2.6, 3.2), lobes: 8, depth: 0.5 }),   // 억새: silver plumes on gold stems
    (P) => { P.gradient('#ece2c6', '#b9a46a', 0); P.marks('hatch', { color: '#9a8650', alpha: 0.5, size: 0.06, angle: 1.4 }); P.marks('dab', { color: '#f7f1e2', alpha: 0.8, size: 0.12, region: { ...P.box, y0: P.box.y0 + P.box.h * 0.55 } }); P.innerShade('#5a4a2a', { alpha: 0.3, blurPx: 8 }); }],
  cosmos: () => [P2.roughen(mound(4.2, 1.9, 9, 0.28), rnd), EX.paintBush({ leaf: '#6f8a55' }, { bands: 0, flowers: true, motifs: false })],
  rock: () => { const w = between(2.6, 3.8); return [P2.roughen(mound(w, w * 0.5, 4, 0.1), rnd), EX.paintRock({ stone: C.granite, ink: C.ink })]; },
  hen: () => EX.critter.hen(1.5),
  magpie: () => P2.drawnPiece((gg, ink) => {   // 까치 on the ground: black and white, long tail, a blue sheen on the wing
    gg.fillStyle = ink('#24222b'); D.ell(gg, 0, 0.55, 0.42, 0.3); D.ell(gg, 0.38, 0.85, 0.18, 0.17); D.poly(gg, [[-0.3, 0.55], [-1.15, 0.85], [-1.1, 0.7], [-0.32, 0.4]]);
    D.poly(gg, [[0.5, 0.88], [0.72, 0.84], [0.52, 0.8]]); D.rect(gg, -0.05, 0, 0.05, 0.32); D.rect(gg, 0.1, 0, 0.05, 0.32);
    gg.fillStyle = ink('#f3eee2'); D.ell(gg, 0.05, 0.45, 0.3, 0.16);
    gg.fillStyle = ink('#3e5a8a', 'print'); D.ell(gg, -0.12, 0.62, 0.22, 0.08, 0.2);
  }, { w: 1.9, h: 1.1, name: 'magpie' }),
  sotdae: () => P2.drawnPiece((gg, ink) => {   // 솟대: a carved bird on a tall pole
    gg.fillStyle = ink('#8a5a34'); D.rect(gg, -0.09, 0, 0.18, 4.2);
    gg.fillStyle = ink('#b98a58'); D.ell(gg, 0, 4.3, 0.42, 0.16); D.ell(gg, 0.36, 4.42, 0.12, 0.1); D.poly(gg, [[0.45, 4.44], [0.7, 4.42], [0.45, 4.38]]); D.poly(gg, [[-0.35, 4.3], [-0.6, 4.45], [-0.3, 4.22]]);
  }, { w: 1.4, h: 4.6, name: 'sotdae' }),
};
// a layered autumn bush: a dark scalloped back card and a lighter front card with printed sprigs
function bushStack(x, z, { yaw = 0, scale = 1 } = {}) {
  const w = between(4.5, 6), col = [C.leafRust, '#8c8a4a', '#a66a32'][Math.floor(rnd() * 3)];
  const node = layeredCard([
    { pts: P2.roughen(mound(w, w * 0.42, 6, 0.2), rnd), paint: EX.paintBush({ leaf: P2.shade(col, -0.12) }, { bands: 0, motifs: false, grass: false }) },
    { pts: P2.roughen(mound(w * 0.74, w * 0.3, 5, 0.14), rnd), paint: EX.paintBush({ leaf: P2.mix(col, '#f2c46a', 0.4), stem: P2.shade(col, -0.35) }, { bands: 0 }), z: 0.4 },
  ], H.cardOpts(x, z, scale, null, RES));
  return popup(null, null, { node, height: w * 0.42, x, z, yaw, scale, sway: 0.5 });
}
// the mountains along the far edge: layered ridges, darkest at the back, each nearer one lighter
function mountains(x, z, { w = 16, h = 9, col = C.mountain } = {}) {
  const layers = Array.from({ length: 4 }, (_, k) => ({ pts: P2.roughen(peak(w * (1 - k * 0.12), h * (1 - k * 0.2), (k % 2 ? 0.2 : -0.15)), rnd).map(([px, py]) => [px + (k - 1.5) * w * 0.1, py]),
    paint: (P) => { const c = P2.shade(k % 2 ? col : C.mountainB, -0.18 + k * 0.1); P.gradient(P2.shade(c, 0.1), P2.shade(c, -0.08), 0.3); P.felt(0.7);
      P.marks('dab', { color: P2.shade(c, k % 2 ? 0.2 : -0.15), alpha: 0.6, size: 0.06, density: 0.6, region: { ...P.box, y1: P.box.y0 + P.box.h * 0.7 } });
      P.layer((gg) => { gg.beginPath(); P.pts.forEach(([px, py], i) => (i ? gg.lineTo : gg.moveTo).call(gg, px, py - P.box.h * 0.07)); gg.lineTo(P.box.x1, P.box.y0); gg.lineTo(P.box.x0, P.box.y0); gg.closePath(); gg.fill(); }, P2.shade(c, -0.08), { rim: 0.8 });
      P.innerShade(P2.shade(c, -0.6), { alpha: 0.3, blurPx: 10 }); }, z: k * 0.7 }));
  return popup(null, null, { node: layeredCard(layers, H.cardOpts(x, z, 1, null, RES)), height: h, x, z });
}

// ---- keep-outs ---------------------------------------------------------------------------------------------------
const laneDist = (x, z) => { let d = 1e9; for (let s = -5; s <= 5; s += 0.25) d = Math.min(d, Math.hypot(x - laneX(z + s), s)); return d; };
const inPaddy = (x, z, m = 0) => PADDIES.some(([px, pz, w, d, a]) => { const dx = x - px, dz = z - pz, u = dx * Math.cos(a) + dz * Math.sin(a), v = -dx * Math.sin(a) + dz * Math.cos(a); return Math.abs(u) < w * 0.56 + m && Math.abs(v) < d * 0.56 + m; });
const keepOut = [], mark = (x, z, r) => keepOut.push([x, z, r]);
const free = (x, z, m = 0) => laneDist(x, z) > 2.0 + m && !inPaddy(x, z, m) && keepOut.every(([hx, hz, r]) => Math.hypot(x - hx, z - hz) > r + m);
const LIFE = { chimneys: [], creatures: [] };

// ---- the world ---------------------------------------------------------------------------------------------------
if (flags.TEST) {
  const { g, height } = hanok('giwa', 6, 4, 3, 0, -6); popup(null, null, { node: g, height, x: 0, z: -6, yaw: 0.15 });
  popup(...K.pine(), { x: -7, z: -8, cross: true, sway: 0.5 }); popup(...K.jars(), { x: 5, z: -2 }); popup(...K.persimmon(), { x: 8, z: -9, cross: true });
} else buildWorld();

function buildWorld() {
  // houses (giwa and choga), a low chimney beside each, the yard dressing in front
  const DOOR = [['jars', 'persimmon', 'hen'], ['firewood', 'sheaf', 'hen'], ['jars', 'cosmos', 'magpie'], ['sheaf', 'firewood', 'jar'], ['firewood', 'cosmos'], ['jars', 'persimmon']];
  HOUSES.forEach((hd, i) => {
    const [z0, off, kind, w, d, yaw, seed] = hd, [x, z] = at(z0, off);
    const { g, height } = hanok(kind, w, d, seed, x, z);
    popup(null, null, { node: g, height, x, z, yaw, solid: Math.max(w, d) * 0.5 }); mark(x, z, Math.max(w, d) * 0.62);
    // the chimney: a low stone-and-clay stack at the gable end (smoke rises from it)
    const cx = x + Math.cos(yaw) * (w / 2 + 1.1), cz = z - Math.sin(yaw) * (w / 2 + 1.1) - 0.8;
    const ch = popup(P2.fromDrawing((gg) => { D.rect(gg, -0.35, 0, 0.7, 1.8, 0.08); D.rect(gg, -0.45, 1.7, 0.9, 0.25, 0.05); }, { w: 1, h: 2, name: 'chimney' }),
      (P) => { P.gradient('#c2b29a', '#9a8a74', 0.4); P.marks('brick', { color: '#5a4a3a', alpha: 0.5, size: 0.12 }); P.innerShade('#3a2a1a', { alpha: 0.4, blurPx: 6 }); }, { x: cx, z: cz, yaw });
    LIFE.chimneys.push({ object: ch.group, offset: [0, 2.05, 0] }); mark(cx, cz, 0.8);
    const [yx, yz] = yardOf(hd);
    DOOR[i].forEach((k, j) => {
      const u = (j - (DOOR[i].length - 1) / 2) * 2.9 + side(z0) * 1.2, px = yx + u * Math.cos(yaw) + 1.6 * Math.sin(yaw), pz = yz - u * Math.sin(yaw) + 0.2;
      if (k === 'persimmon') { popup(...K.persimmon(), { x: px + side(z0) * 3.5, z: pz - 3.8, cross: true, sway: 0.6 }); mark(px + side(z0) * 3.5, pz - 3.8, 2.6); return; }
      const h = popup(...K[k](), { x: px, z: pz, yaw: yaw + (rnd() - 0.5) * 0.3, scale: k === 'jars' ? 1.0 : 1.1, sway: k === 'cosmos' ? 0.5 : 0 });
      if (k === 'hen' || k === 'magpie') LIFE.creatures.push([h, 'peck']);
      mark(px, pz, 1.4);
    });
    // stone walls flanking the yard
    for (const s of [-1, 1]) { const u = s * (w / 2 + 2.6), wx = x + u * Math.cos(yaw) + (d / 2 + 2.6) * Math.sin(yaw) * 0.6, wz = z - u * Math.sin(yaw) + d / 2 + 1.6;
      if (laneDist(wx, wz) > 2.4) { popup(...K.wall(4.2), { x: wx, z: wz, yaw: yaw + s * 0.5 }); mark(wx, wz, 2.2); } }
  });
  // landmarks: the pagoda at the top of the lane, jangseung at its foot, sotdae by the paddies
  { const [x, z] = at(-23, -5.5); popup(...K.pagoda(), { x, z, scale: 1.25, solid: 1.8 }); mark(x, z, 2.6); popup(...K.persimmon(), { x: x - 3.6, z: z - 2.4, cross: true, sway: 0.6 }); mark(x - 3.6, z - 2.4, 2.4); }
  { const [x, z] = at(6.5, -3.4); popup(...K.jangseung(), { x, z, yaw: -0.35, scale: 1.1 }); mark(x, z, 1.4); }
  for (const [sx, sz, yaw] of [[11.5, -9.5, 0.1], [22, -1.5, -0.2], [12, -1.8, 0.3]]) { popup(...K.sotdae(), { x: sx, z: sz, yaw }); mark(sx, sz, 1); }
  for (const [px, pz] of [[22, -9.5], [14.5, -10.2], [31, 0.6], [24.5, 7.2]]) popup(...K.sheaf(), { x: px, z: pz, yaw: (rnd() - 0.5) * 0.4 });
  // mountains along the far edge (cut by the top of the frame)
  for (const [mx, mz, o] of [[-34, -44, { w: 22, h: 12 }], [-10, -48, { w: 20, h: 13, col: C.mountainB }], [14, -46, { w: 22, h: 12 }], [38, -44, { w: 20, h: 11, col: C.mountainB }]]) { mountains(mx, mz, o); mark(mx, mz + 2, 10); }

  // the fill: groves of pines and persimmons where the noise is high, groups of different pieces in the middle,
  // clearings where it is low; only what the camera sees
  rnd = P2.rng(202);
  const cellSeed = (gx, gz, salt) => (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
  const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  const lush = (x, z) => 0.5 + 0.26 * Math.sin(x * 0.12 + ph[0]) * Math.sin(z * 0.14 + ph[1]) + 0.18 * Math.sin(x * 0.2 + z * 0.15 + ph[2]);
  const trees = [], placed = [];
  const DRESS = ['bush', 'bush', 'rock', 'grass', 'grass', 'cosmos', 'jar', 'sheaf', 'firewood', 'magpie', 'hen'];
  const CAP = { magpie: 3, hen: 3, firewood: 2, sheaf: 3, jar: 3 }, used = {};
  const kindsFor = (n) => { const out = []; let tries = 0; while (out.length < n && tries++ < 60) { const k = DRESS[Math.floor(rnd() * DRESS.length)]; if (!out.includes(k) && (used[k] || 0) < (CAP[k] ?? Infinity)) { out.push(k); used[k] = (used[k] || 0) + 1; } } return out; };
  const group = (x, z, kinds, size) => clusterLayout(x, z, { n: kinds.length, size: size * 5, seed: Math.round(x * 13 + z * 7) & 1023 }).forEach((c, i) => {
    if (!free(c.x, c.z, 0.2)) return;
    if (kinds[i] === 'bush') { bushStack(c.x, c.z, { yaw: c.yaw, scale: c.scale * size }); return; }
    const h = popup(...K[kinds[i]](), { x: c.x, z: c.z, yaw: c.yaw, scale: c.scale * size, sway: ['grass', 'cosmos'].includes(kinds[i]) ? 0.6 : 0 });
    if (kinds[i] === 'hen' || kinds[i] === 'magpie') LIFE.creatures.push([h, 'peck']);
  });
  for (let gz = -42; gz <= 16; gz += 3.2) for (let gx = -46; gx <= 46; gx += 3.2) {
    rnd = P2.rng(cellSeed(gx, gz, 19));
    const x = gx + (rnd() - 0.5) * 2.6, z = gz + (rnd() - 0.5) * 2.6, l = lush(x, z);
    if (!H.inFrame(x, z, 0.12, 4) || l < 0.3 || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.0)) continue;
    placed.push([x, z]);
    if (l > 0.58 && free(x, z, 1.6) && trees.every(([tx, tz]) => Math.hypot(x - tx, z - tz) > 4.6)) {
      trees.push([x, z]);
      if (rnd() < 0.7) popup(...K.pine(), { x, z, cross: true, sway: 0.4 }); else popup(...K.persimmon(), { x, z, cross: true, sway: 0.6 });
    } else if (free(x, z, 1.0)) group(x, z, kindsFor(3 + Math.floor(rnd() * 3)), 1.0);
  }
  for (let gz = -34; gz <= 12; gz += 2.1) for (let gx = -42; gx <= 42; gx += 2.1) {   // small fillers between groups
    rnd = P2.rng(cellSeed(gx, gz, 69));
    const x = gx + (rnd() - 0.5) * 1.6, z = gz + (rnd() - 0.5) * 1.6;
    if (!H.inFrame(x, z, 0.05, 1) || lush(x, z) < 0.32 || !free(x, z, 0.4) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 1.9)) continue;
    placed.push([x, z]);
    const k = ['grass', 'cosmos', 'rock', 'grass'][Math.floor(rnd() * 4)];
    popup(...K[k](), { x, z, yaw: (rnd() - 0.5) * 0.7, scale: 0.6 + rnd() * 0.25, sway: k === 'rock' ? 0 : 0.6 });
  }
  // big blurred pines and a bush across the bottom edge: the miniature read
  rnd = P2.rng(303);
  for (const [sx, dz, s, kind] of [[-1.05, 5.2, 1.9, 'pine'], [-0.4, 6.8, 1.6, 'bush'], [1.05, 7.0, 2.0, 'pine'], [0.35, 8.2, 1.4, 'bush']]) {
    const p = H.groundAt(sx, -1); if (!p) continue;
    if (kind === 'bush') bushStack(p.x, p.z + dz, { scale: s }); else popup(...K.pine(), { x: p.x, z: p.z + dz, cross: true, scale: s, sway: 0.4 });
  }
}

// ---- a living world: falling persimmon leaves, magpies crossing, chimney smoke, cloud shadows, pecking birds --------
if (!flags.TEST) {
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 41, wind: [0.9, 0.4] });
  life.fallers({ count: 50, cut: 'leaf', colors: [C.leafRust, C.leafOchre, C.persimmon, '#9a3a22'], size: [0.2, 0.3], land: 9 });
  life.flock({ size: 4, height: 3.4, colors: ['#26242c', '#f2ede2'] });
  life.puffs({ at: LIFE.chimneys, perEmitter: 2, life: 4, rise: 0.4, size: [0.12, 0.24], colors: ['#f3ecdc', '#e6ddca'] });
  life.cloudShadows({ count: 3 });
  for (const [h, behaviour] of LIFE.creatures) life.critter(h.group, { behaviour, roam: 1.0 });
  life.setNight({ night: 1, dusk: 0.5 }[flags.MOOD] ?? 0);
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));
}

// ---- ?film: the opening film. The village lies flat, rises in flat-stack order, and the camera turns and dollies down
// toward the big giwa house with its jar terrace; a felt-piano tune on a pentatonic scale (C D E G A) leads.
if (FILM) {
  const DUR = 12;
  const [hx, hz] = at(HOUSES[0][0], HOUSES[0][1]);
  const glide = glideSchedule({ duration: DUR, fps: 30, holdStart: 0.6, easeIn: 2.5, easeOut: 2.5, holdEnd: 1.0 });
  const lerp = (a, b, u) => a + (b - a) * u;
  const cam = (t) => {
    const u = glide(t), tgt = [lerp(0, hx + 1.5, u), lerp(1.5, 2.2, u), lerp(-7, hz + 1, u)], azim = lerp(-0.32, 0.22, u), dist = lerp(66, 34, u), pitchDeg = lerp(52, 43, u);
    return { tgt, yaw: azim, dist, pitchDeg, pos: polarCameraPos({ target: tgt, azim, pitchDeg, dist, time: t }) };
  };
  const check = checkContinuity(cam, { duration: DUR, fps: 30 });
  if (!check.ok) console.warn('film: the camera path jumps', check.issues);
  H.setCameraController((t, dt, ctx) => {
    const c = cam(t);
    ctx.target.set(...c.tgt); ctx.camera.position.set(...c.pos); ctx.camera.lookAt(ctx.target);
    ctx.fitShadow(ctx.lights, ctx.target);
    const k = glide(t); ctx.post.o.focusBand = lerp(0.26, 0.2, k); ctx.post.o.maxBlur = lerp(14, 16, k);
  });
  H.cue(0.5, () => H.setOpen(true));
  const SCORE = { bpm: 72, gain: 0.55, seed: 9, fadeIn: 0.4, fadeOut: 1.4, bars: [
    { beats: 4, chord: [36, 43, 52, 55], melody: [[0, 64], [1.5, 67], [3, 69]] },
    { beats: 4, chord: [33, 40, 48, 52], melody: [[0, 67], [1, 64], [2.5, 62]] },
    { beats: 4, chord: [29, 41, 45, 52], melody: [[0, 60], [1.5, 62], [3, 64]] },
    { beats: 4, chord: [31, 43, 47, 50], melody: [[0, 62], [2, 67]] },
  ], bells: [{ t: 9.2, midi: 72, vel: 0.08 }] };
  H.setMusicRenderer((sec, sr, from) => renderScoreOffline(SCORE, sec, { sampleRate: sr, from }));
}

H.start();
