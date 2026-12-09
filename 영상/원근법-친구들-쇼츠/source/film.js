// 「선들은 어디서 만날까?」 — pencil & eraser friends explain one-point perspective. 1080×1920, 30 s, code-drawn scene + the user's character sheets.
import { mulberry } from '/core/lib.js';

const W = 1080, H = 1920, END = 30;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = u => u * u * (3 - 2 * u);
const eo = u => 1 - (1 - u) ** 3;

// narration start times (s) — lengths come from voices/dur.json
// authored timeline (old times) → final times: a piecewise-linear warp that gives the dialogue a little more air
const ANCH = [[0, 0], [4.7, 4.6], [7.2, 7.8], [9.2, 10.4], [15.2, 16.7], [18.8, 20.0], [23.4, 24.1], [25.2, 26.95], [30, 30]];
const Tm = t => { for (let i = 0; i < ANCH.length - 1; i++) { const [a, b] = ANCH[i], [c, d] = ANCH[i + 1]; if (t <= c) return b + (t - a) / (c - a) * (d - b); } return t; };
export const VO = Object.fromEntries(Object.entries({ p1: 0.8, e1: 4.7, p2: 7.2, e2: 9.2, p3: 15.2, e3: 18.8, p4: 23.4, e4: 25.2 }).map(([k, v]) => [k, +Tm(v).toFixed(3)]));
const TPOP = 14.15, TLBL = 14.5;
const WHO = { p1: 'p', e1: 'e', p2: 'p', e2: 'e', p3: 'p', e3: 'e', p4: 'p', e4: 'e' };
const VP = [540, 585];                                     // vanishing point
const GRAPHITE = '#4a4540', PINK = '#d9667f', GOLD = '#e6b140';

export async function build() {
  const dur = await (await fetch('voices/dur.json')).json();
  const meta = await (await fetch('sprites/meta.json')).json();
  const img = {};
  await Promise.all(Object.keys(meta).map(k => new Promise((res, rej) => { const i = new Image(); i.onload = () => { img[k] = i; res(); }; i.onerror = rej; i.src = `sprites/${k}.png`; })));

  // ───────── paper: cream sheet with a deckled edge and fibres, built once
  const paper = new OffscreenCanvas(W, H), pg = paper.getContext('2d'), R = mulberry(77);
  pg.fillStyle = '#f6f2ea'; pg.fillRect(0, 0, W, H);
  const edge = (m, amp) => { const p = new Path2D(), n = 160; for (let i = 0; i <= n * 2 + 2 * Math.round(H / W * n); i++) { } return p; };
  const sheet = new Path2D(); { const m = 26, pts = [];
    const side = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.round(L / 9); for (let i = 0; i < n; i++) { const u = i / n, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, j = (R() - .5) * 7 + Math.sin(u * 40) * 2; pts.push([lerp(x0, x1, u) + nx * j, lerp(y0, y1, u) + ny * j]); } };
    side(m, m, W - m, m); side(W - m, m, W - m, H - m); side(W - m, H - m, m, H - m); side(m, H - m, m, m);
    sheet.moveTo(pts[0][0], pts[0][1]); for (const p of pts) sheet.lineTo(p[0], p[1]); sheet.closePath(); }
  pg.save(); pg.shadowColor = 'rgba(80,60,30,.28)'; pg.shadowBlur = 16; pg.shadowOffsetY = 3; pg.fillStyle = '#efe3cd'; pg.fill(sheet); pg.restore();
  pg.save(); pg.clip(sheet);
  const gr = pg.createRadialGradient(W / 2, H * .45, 200, W / 2, H * .5, H * .75); gr.addColorStop(0, 'rgba(255,250,238,.55)'); gr.addColorStop(1, 'rgba(205,185,150,.22)');
  pg.fillStyle = gr; pg.fillRect(0, 0, W, H);
  for (let i = 0; i < 9000; i++) { pg.fillStyle = `rgba(${R() < .5 ? '120,95,60' : '255,255,255'},${R() * .06})`; pg.beginPath(); pg.arc(R() * W, R() * H, R() * 1.6 + .3, 0, 7); pg.fill(); }
  pg.lineCap = 'round';
  for (let i = 0; i < 220; i++) { pg.strokeStyle = `rgba(140,115,80,${R() * .07})`; pg.lineWidth = R() + .3; const x = R() * W, y = R() * H, a = R() * 6.28, l = 12 + R() * 40; pg.beginPath(); pg.moveTo(x, y); pg.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); pg.stroke(); }
  pg.restore();

  // ───────── pencil strokes (graphite on paper), each drawn progressively
  const strokes = [];
  const wob = (pts, seed, amp = 2.2) => { const r = mulberry(seed), out = []; let ph = r() * 9;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[Math.min(i + 1, pts.length - 1)], o = pts[Math.max(i - 1, 0)]; const dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1;
      const k = Math.sin(i * .21 + ph) * amp + Math.sin(i * .67 + ph * 2) * amp * .35; out.push([p[0] - dy / l * k, p[1] + dx / l * k]); } return out; };
  const dense = (a, b, step = 8) => { const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); return Array.from({ length: n + 1 }, (_, i) => [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)]); };
  let SEED = 5;
  const line = (a, b, t0, t1, o = {}) => { t0 = Tm(t0); t1 = Tm(t1); const pts = wob(dense(a, b), SEED += 7, o.amp ?? 2.2); const s = { pts, t0, t1, w: o.w ?? 6, color: o.color ?? GRAPHITE, alpha: o.alpha ?? .85, fade: o.fade || null, seed: SEED }; s.len = pts.reduce((L, p, i) => i ? L + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0); strokes.push(s); return s; };
  const poly = (list, t0, t1, o = {}) => { const n = list.length - 1, d = list.slice(1).map((p, i) => Math.hypot(p[0] - list[i][0], p[1] - list[i][1])), tot = d.reduce((a, b) => a + b, 0); let t = t0; d.forEach((L, i) => { const t1_ = t + (t1 - t0) * L / tot; line(list[i], list[i + 1], t, t1_, o); t = t1_; }); };

  // scene 1–2: the "flat" road — two parallel lines and evenly spaced rungs
  const PL = [[330, 1010], [330, 300]], PR = [[750, 1010], [750, 300]];
  const fadeOld = { t0: Tm(9.7), t1: Tm(10.5), to: .16 };
  line(PL[0], PL[1], 1.0, 2.9, { fade: fadeOld }); line(PR[0], PR[1], 1.5, 3.4, { fade: fadeOld });
  [900, 790, 680, 570, 460, 350].forEach((y, i) => line([330, y], [750, y], 4.9 + i * .26, 5.15 + i * .26, { w: 5, alpha: .7, fade: fadeOld }));
  // scene 4: the lines gather at the vanishing point
  line([90, 1018], [990, 1018], 9.6, 10.4, { w: 4, alpha: .5 });                    // horizon-ish ground line (light)
  line([60, VP[1]], [1020, VP[1]], 9.9, 10.9, { w: 4, alpha: .55 });                 // horizon
  line([250, 1010], VP, 10.9, 12.3, { w: 7, alpha: .9, amp: 1.6 }); line([830, 1010], VP, 11.1, 12.5, { w: 7, alpha: .9, amp: 1.6 });
  // scene 5: centre dashes receding to the point
  for (let i = 0; i < 6; i++) { const s0 = i * .17, s1 = s0 + .1, e = u => [lerp(540, VP[0], u), lerp(1010, VP[1], u)]; line(e(s0), e(s1), 15.4 + i * .28, 15.62 + i * .28, { w: 6 - i * .5, alpha: .8, amp: .5 }); }
  // scene 6: boxes that shrink with distance, on both sides of the road
  const edgeL = s => [lerp(250, VP[0], s), lerp(1010, VP[1], s)], edgeR = s => [lerp(830, VP[0], s), lerp(1010, VP[1], s)];
  const cube = (cx, base, size, t0, t1) => { const x0 = cx - size / 2, x1 = cx + size / 2, y1 = base, y0 = base - size, vx = (VP[0] - cx) * .12, vy = (VP[1] - y0) * .12, tt = (t1 - t0) / 3;
    poly([[x0, y1], [x1, y1], [x1, y0], [x0, y0], [x0, y1]], t0, t0 + tt * 1.6, { w: 4.5 * size / 180 + 2.2, alpha: .85, amp: 1 });
    poly([[x0, y0], [x0 + vx, y0 + vy], [x1 + vx, y0 + vy], [x1, y0]], t0 + tt * 1.6, t1, { w: 4, alpha: .8, amp: .8 }); };
  [[.14, -1], [.14, 1], [.42, -1], [.42, 1], [.64, -1], [.64, 1]].forEach(([s, side], i) => {
    const e = side < 0 ? edgeL(s) : edgeR(s), size = 175 * (1 - s) ** 1.15, cx = e[0] + side * (size * .62 + 36);
    cube(cx, e[1] + size * .35, size, 19.2 + i * .42, 19.2 + i * .42 + .42);
  });
  const sp = [];                                           // sparkles: t, x, y, size
  const spark = (t, x, y, s = 40) => sp.push({ t, x, y, s });
  [[TPOP, VP[0], VP[1], 60], [TPOP + .2, VP[0] - 70, VP[1] - 50, 34], [TPOP + .35, VP[0] + 80, VP[1] - 60, 38], [TPOP + .5, VP[0] + 20, VP[1] - 120, 30],
   [Tm(17.0), 800, 1160, 36], [Tm(17.2), 230, 1170, 30], [Tm(21.9), VP[0], VP[1] - 40, 46],
   [26.95, 300, 1170, 40], [27.1, 790, 1170, 40], [27.3, VP[0], VP[1], 70], [27.5, 150, 1300, 30], [27.65, 930, 1300, 30], [27.8, 540, 900, 36], [28.0, 440, 1000, 28], [28.2, 650, 1010, 28]].forEach(a => spark(...a));

  // vanishing-point label (Hangul handwriting, appears with the dot)
  const pop = (t, d = .35) => clamp((t - TPOP) / d);

  // ───────── characters
  const px = 300, ex = 790, base = 1525, SC = 1.15;
  const pe = [[0, 'pencil0'], [.8, 'pencil2'], [4.3, 'pencil0'], [7.2, 'pencil3'], [8.9, 'pencil0'], [14.3, 'pencil2'], [14.8, 'pencil6'], [18.2, 'pencil0'], [22.8, 'pencil1']].map(([t, k]) => [Tm(t), k]);
  const ee = [[0, 'eraser0'], [9.2, 'eraser1'], [14.6, 'eraser5'], [18.8, 'eraser1'], [22.2, 'eraser0'], [25.2, 'eraser9']].map(([t, k]) => [Tm(t), k]);
  const pick = (list, t) => { let i = 0; while (i + 1 < list.length && t >= list[i + 1][0]) i++; return { cur: list[i][1], prev: i ? list[i - 1][1] : null, since: t - list[i][0] }; };
  const talking = (who, t) => Object.entries(VO).some(([id, s]) => WHO[id] === who && t >= s && t < s + dur[id] + .15);
  function drawChar(ctx, list, x, t, who, phase) {
    const { cur, prev, since } = pick(list, t), x_ = t < .75 && who === 'p' ? -400 + 700 * eo(clamp(t / .75)) + (x - 300) : x;
    let hop = 0, squash = 1;
    if (who === 'p' && t < .9) { const u = clamp(t / .75); hop = -Math.sin(u * Math.PI) * 220; if (u >= 1) squash = 1 - .12 * Math.sin((t - .75) / .15 * Math.PI); }
    const talk = talking(who, t); const bob = talk ? -Math.abs(Math.sin(t * 9 + phase)) * 12 : Math.sin(t * 2 + phase) * 3, sq = talk ? 1 + Math.sin(t * 18 + phase) * .012 : 1 + Math.sin(t * 2 + phase) * .006;
    const one = (k, a) => { const m = meta[k]; ctx.save(); ctx.globalAlpha = a; ctx.translate(x_, base + hop + bob); ctx.scale(SC * sq, SC * squash / sq); ctx.drawImage(img[k], -m.cx, -m.bottom); ctx.restore(); };
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    // shadow-free cross-fade between expressions (0.14 s)
    const f = clamp(since / .14);
    if (prev && f < 1) { one(prev, 1 - f); } one(cur, prev && f < 1 ? f : 1);
    ctx.restore();
  }

  // ───────── drawing helpers
  function drawStroke(ctx, s, t) {
    if (t <= s.t0) return;
    const u = ease(clamp((t - s.t0) / (s.t1 - s.t0))), L = s.len * u; if (L <= 0) return;
    let alpha = s.alpha; if (s.fade) alpha = lerp(s.alpha, s.fade.to * s.alpha, ease(clamp((t - s.fade.t0) / (s.fade.t1 - s.fade.t0))));
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = s.color;
    for (const [off, wf, af] of [[0, 1, .55], [1.3, .55, .45], [-1.1, .4, .4]]) {
      ctx.globalAlpha = alpha * af; ctx.lineWidth = s.w * wf; ctx.beginPath(); let acc = 0, started = false;
      for (let i = 0; i < s.pts.length; i++) { const p = s.pts[i]; if (i) { acc += Math.hypot(p[0] - s.pts[i - 1][0], p[1] - s.pts[i - 1][1]); if (acc > L) break; }
        const x = p[0] + off * (((i * 7 + s.seed) % 5) - 2) * .35, y = p[1] + off * (((i * 3 + s.seed) % 5) - 2) * .35; if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y); }
      ctx.stroke();
    }
    ctx.restore();
  }
  function star(ctx, x, y, r, a) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * .28 : r, an = i * Math.PI / 4; ctx.lineTo(Math.sin(an) * rr, -Math.cos(an) * rr); } ctx.closePath(); ctx.restore(); }

  // ───────── subtitles
  const subs = [
    { id: 'p1', t0: VO.p1 - .05, t1: 4.55, rows: ['어? 내가 그린 길이', '너무 납작해 보여!'] },
    { id: 'e1', t0: VO.e1 - .05, t1: 7.65, rows: ['양쪽 선을 나란히', '그렸구나.'] },
    { id: 'p2', t0: VO.p2 - .05, t1: 10.35, rows: ['나란히 그리면 안 돼?'] },
    { id: 'e2', t0: VO.e2 - .05, t1: 14.0, rows: ['멀어질수록 선들은', '한 점으로 모여 보여.'] },
    { id: 'e2', t0: 14.05, t1: 16.65, rows: ['그 점이 소실점이야.'] },
    { id: 'p3', t0: VO.p3 - .05, t1: 19.95, rows: ['와, 선을 모으니까', '길이 깊어졌어!'] },
    { id: 'e3', t0: VO.e3 - .05, t1: 23.7, rows: ['멀리 있는 건 더 작게', '그리는 것도 잊지 마.'] },
    { id: 'p4', t0: VO.p4 - .05, t1: 26.9, rows: ['우리 복도를', '그려 볼까?'] },
    { id: 'e4', t0: VO.e4 - .05, t1: 29.2, rows: ['좋아!'] },
  ].map(s => ({ ...s, who: WHO[s.id], text: s.rows.join(' ') }));
  const FS = 74, LH = 92;
  const box = s => { const h = 46 + s.rows.length * LH, y0 = 1618, w = 940; return { x0: (W - w) / 2, y0, x1: (W + w) / 2, y1: y0 + h, h, w }; };

  // ───────── frame
  const q = new URLSearchParams(location.search);
  function render(ctx, t) {
    // gentle camera: push toward the vanishing point while the rule is explained, ease back, slow push at the end
    const z = 1 + .075 * ease(clamp((t - Tm(9.2)) / 2.5)) * (1 - ease(clamp((t - Tm(14.8)) / 2.5))) + .04 * ease(clamp((t - 27) / 3));
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(paper, 0, 0);
    ctx.save(); ctx.translate(540, 1010); ctx.scale(z, z); ctx.translate(-540, -1010);       // push in about the ground line (characters stay put)
    // title scribble (fades in)
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = clamp(t / .8) * .78; ctx.font = '84px GG'; ctx.fillStyle = '#5a4f44'; ctx.textAlign = 'center'; ctx.fillText('오늘의 미술 · 원근법', W / 2, 190); ctx.restore();
    for (const s of strokes) drawStroke(ctx, s, t);
    // vanishing point: pink dot + label
    if (t > TPOP) { const u = pop(t), r = 15 * (1 + .5 * Math.sin(u * Math.PI)) * (u < 1 ? eo(u) : 1);
      ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = PINK; ctx.globalAlpha = .9; ctx.beginPath(); ctx.arc(VP[0], VP[1], Math.max(r, 1), 0, 7); ctx.fill();
      const lt = clamp((t - TLBL) / .9); ctx.globalAlpha = lt * .9; ctx.font = '70px GG'; ctx.fillStyle = '#b84a63'; ctx.textAlign = 'center'; ctx.fillText('소실점', VP[0] + 150, VP[1] - 70 + (1 - eo(lt)) * 14);
      ctx.beginPath(); ctx.strokeStyle = '#b84a63'; ctx.lineWidth = 4; ctx.moveTo(VP[0] + 90, VP[1] - 56); ctx.quadraticCurveTo(VP[0] + 55, VP[1] - 40, VP[0] + 22, VP[1] - 14); ctx.globalAlpha = lt * .7; ctx.stroke(); ctx.restore(); }
    // sparkles at the vanishing point (zoomed with the scene)
    for (const s of sp.filter(s => s.y < 1090)) { const u = (t - s.t) / 1.3; if (u < 0 || u > 1) continue; const a = Math.sin(u * Math.PI), r = s.s * (.4 + .8 * eo(Math.min(1, u * 2.2)));
      ctx.save(); ctx.globalAlpha = a; star(ctx, s.x, s.y, r, u * .9); ctx.fillStyle = GOLD; ctx.fill(); ctx.strokeStyle = '#8a6a1c'; ctx.lineWidth = 2; ctx.globalAlpha = a * .6; ctx.stroke(); ctx.restore(); }
    ctx.restore();
    drawChar(ctx, pe, px, t, 'p', 0); drawChar(ctx, ee, ex, t, 'e', 1.7);
    for (const s of sp.filter(s => s.y >= 1090)) { const u = (t - s.t) / 1.3; if (u < 0 || u > 1) continue; const a = Math.sin(u * Math.PI), r = s.s * (.4 + .8 * eo(Math.min(1, u * 2.2)));
      ctx.save(); ctx.globalAlpha = a; star(ctx, s.x, s.y, r, u * .9); ctx.fillStyle = GOLD; ctx.fill(); ctx.strokeStyle = '#8a6a1c'; ctx.lineWidth = 2; ctx.globalAlpha = a * .6; ctx.stroke(); ctx.restore(); }
    // subtitles (burned in, screen space)
    if (q.has('nosubs')) return;
    const s = subs.find(s => t >= s.t0 && t < s.t1); if (!s) return;
    const a = Math.min(1, (t - s.t0) / .12, (s.t1 - t) / .12), b = box(s);
    ctx.save(); ctx.font = `${FS}px GG`; const w = Math.max(...s.rows.map(r => ctx.measureText(r).width)) + 130, x = (W - w) / 2;
    ctx.globalAlpha = a * .94; ctx.fillStyle = '#fffaf0'; ctx.shadowColor = 'rgba(70,50,20,.22)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 5;
    ctx.beginPath(); ctx.roundRect(x, b.y0, w, b.h, 30); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.globalAlpha = a;
    ctx.fillStyle = s.who === 'p' ? '#6b655e' : PINK; ctx.beginPath(); ctx.arc(x + 46, b.y0 + b.h / 2, 15, 0, 7); ctx.fill();   // speaker dot: graphite = pencil, pink = eraser
    ctx.fillStyle = '#2f2a25'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    s.rows.forEach((r, i) => ctx.fillText(r, W / 2 + 22, b.y0 + 23 + LH * (i + .5)));
    ctx.restore();
  }
  const TEXTS = t => { const s = subs.find(s => t >= s.t0 && t < s.t1); if (!s) return []; const b = box(s); return [{ id: 'sub' + s.t0, text: s.text, x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }]; };

  // sound events for the mixer
  const ev = [];
  for (const s of strokes) ev.push({ t: +s.t0.toFixed(3), type: 'stroke', dur: +(s.t1 - s.t0).toFixed(3), len: Math.round(s.len), w: s.w });
  for (const s of sp) ev.push({ t: s.t, type: 'sparkle', s: s.s });
  ev.push({ t: .3, type: 'hop', dur: .75 }); ev.push({ t: TPOP, type: 'pop' });
  [[TPOP + .02, 79], [Tm(15.35), 72], [Tm(15.65), 76], [Tm(15.95), 79], [Tm(21.95), 84]].forEach(([t, n]) => ev.push({ t: +t.toFixed(3), type: 'note', n }));
  for (const [id, t] of Object.entries(VO)) ev.push({ t, type: 'vo', id, who: WHO[id], dur: dur[id] });
  ev.sort((a, b) => a.t - b.t);
  return { dur: END, render, ev, subs, TEXTS, VO };
}
