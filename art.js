'use strict';
// =====================================================================
//  ART LAYER – everything that is drawn lives here, separate from game logic.
//  The game only draws through ART.tile(id, tx, ty) and ART.sprite(name, x, y, state).
//
//  Style: soft vector shapes (circles, rounded rects, gradients, soft shadows)
//  drawn with canvas paths. One tile = 32x32 world units.
//
//  To swap in real image art later (still works):
//    ART.useSheet({ src: <Image|canvas|dataURL>, tile: 32,
//                   map: { meadow: [0,0], player: [0,3], tree: [4,3,1,2] } });   // [col,row,w,h] in tiles
//  Anything not in `map` is still drawn in code, so you can replace one thing at a time.
//  Tile names: see TILE_NAME. Sprites have their feet at bottom-center.
// =====================================================================
const TS = 32;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
let W = 0, H = 0, Z = 1, dpr = 1, cx = 0, cy = 0, VIEW_TILES = 9;
function setView(n) { VIEW_TILES = n; Z = H / (n * TS); }
function resize() {
  dpr = window.devicePixelRatio || 1;
  W = window.innerWidth; H = window.innerHeight;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  Z = H / (VIEW_TILES * TS);
}
window.addEventListener('resize', resize); resize();

function hash(i, j) { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function sx(x) { return (x - cx) * Z + W / 2; }
function sy(y) { return (y - cy) * Z + H / 2; }

// ---------------------------------------------------------------- drawing helpers (world coordinates)
function R(x, y, w, h, c) {                       // plain rectangle, tiles use this so there are no seams
  ctx.fillStyle = c;
  const x0 = Math.round(sx(x)), y0 = Math.round(sy(y)), x1 = Math.round(sx(x + w)), y1 = Math.round(sy(y + h));
  ctx.fillRect(x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0));
}
// ---- dark outlines on everything drawn as a sprite (trees, rocks, enemies, buildings...). OL is on only inside ART.sprite().
let OL = 0;
const OLC = '#2b1b12', olOk = c => typeof c === 'string' && c[0] === '#' && c.length <= 7;
const olStroke = () => { ctx.strokeStyle = OLC; ctx.lineWidth = Math.max(1.2, 1.6 * Z); ctx.lineJoin = 'round'; ctx.stroke(); };
function circ(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(sx(x), sy(y), Math.max(0.5, r * Z), 0, 6.2832); ctx.fill(); if (OL && r >= 3.2 && olOk(c)) olStroke(); }
function ell(x, y, rx, ry, c, rot) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(sx(x), sy(y), Math.max(0.5, rx * Z), Math.max(0.5, ry * Z), rot || 0, 0, 6.2832); ctx.fill(); if (OL && rx >= 3 && ry >= 2.2 && olOk(c)) olStroke(); }
// ellipse with a soft light-to-dark gradient (c0 = highlight, c1 = edge)
function gell(x, y, rx, ry, c0, c1) {
  ctx.save(); ctx.translate(sx(x), sy(y)); ctx.scale(Math.max(0.5, rx * Z), Math.max(0.5, ry * Z));
  const g = ctx.createRadialGradient(-0.3, -0.4, 0.05, 0, 0, 1.05); g.addColorStop(0, c0); g.addColorStop(1, c1);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 6.2832); ctx.fill();
  if (OL && rx >= 3.5 && ry >= 3) { ctx.restore(); ctx.save(); ctx.beginPath(); ctx.ellipse(sx(x), sy(y), Math.max(0.5, rx * Z), Math.max(0.5, ry * Z), 0, 0, 6.2832); olStroke(); }
  ctx.restore();
}
function shad(x, y, rx, ry, a) {
  ctx.save(); ctx.translate(sx(x), sy(y)); ctx.scale(rx * Z, Math.max(0.3, ry * Z));
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(0,0,0,' + (a || 0.32) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 6.2832); ctx.fill(); ctx.restore();
}
function rpath(x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function rrect(x, y, w, h, r, c0, c1) {           // rounded rect, optional vertical gradient (top c0 -> bottom c1)
  const X = sx(x), Y = sy(y), Wd = w * Z, Hd = h * Z;
  if (c1) { const g = ctx.createLinearGradient(0, Y, 0, Y + Hd); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; } else ctx.fillStyle = c0;
  ctx.beginPath(); rpath(X, Y, Wd, Hd, r * Z); ctx.fill(); if (OL && Math.min(w, h) >= 5 && olOk(c0)) olStroke();
}
function line(x0, y0, x1, y1, w, c) {
  if (OL && w >= 3.5 && olOk(c)) { ctx.strokeStyle = OLC; ctx.lineWidth = Math.max(1, (w + 2.6) * Z); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sx(x0), sy(y0)); ctx.lineTo(sx(x1), sy(y1)); ctx.stroke(); }
  ctx.strokeStyle = c; ctx.lineWidth = Math.max(1, w * Z); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sx(x0), sy(y0)); ctx.lineTo(sx(x1), sy(y1)); ctx.stroke(); }
function poly(pts, c, st) { ctx.fillStyle = c; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(sx(p[0]), sy(p[1])) : ctx.moveTo(sx(p[0]), sy(p[1])))); ctx.closePath(); ctx.fill(); if (st) { ctx.strokeStyle = st; ctx.lineWidth = 1.3 * Z; ctx.lineJoin = 'round'; ctx.stroke(); } else if (OL && olOk(c)) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of pts) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } if (Math.min(x1 - x0, y1 - y0) >= 4) olStroke(); } }
// UI helper in screen space
function RR(x, y, w, h, r, fill, stroke, lw) {
  ctx.beginPath(); rpath(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); }
}

// ---------------------------------------------------------------- tileset swap
const ART = {
  sheet: null, map: {}, ts: 32,
  useSheet(o) {
    const set = im => { ART.sheet = im; ART.ts = o.tile || 32; ART.map = o.map || {}; };
    if (typeof o.src === 'string') { const im = new Image(); im.onload = () => set(im); im.src = o.src; } else set(o.src);
  },
  clear() { ART.sheet = null; ART.map = {}; }
};
function sheetDraw(name, x, y, mode) {
  const m = ART.map[name];
  if (!ART.sheet || !m) return false;
  const T = ART.ts, c = m[0], r = m[1], w = m[2] || 1, h = m[3] || 1, dw = w * TS, dh = h * TS;
  const dx = mode === 'tile' ? x : x - dw / 2, dy = mode === 'tile' ? y : y - dh + 4;
  const x0 = Math.round(sx(dx)), y0 = Math.round(sy(dy)), x1 = Math.round(sx(dx + dw)), y1 = Math.round(sy(dy + dh));
  ctx.imageSmoothingEnabled = false; ctx.drawImage(ART.sheet, c * T, r * T, w * T, h * T, x0, y0, x1 - x0, y1 - y0); ctx.imageSmoothingEnabled = true;
  return true;
}

// ---------------------------------------------------------------- tiles
const TILE_NAME = { 0: 'meadow', 1: 'forest', 2: 'quarry', 3: 'swamp', 4: 'plateau', 5: 'path', 6: 'water', 7: 'mountain', 8: 'crack', 9: 'gate', 10: 'bridge', 11: 'sand', 20: 'dfloor', 21: 'dwall', 22: 'dexit', 23: 'ddoor' };
const PAL = {
  0: ['#78c755', '#6fbd4d', '#62b044', '#fbeeb0'],
  1: ['#58a652', '#509e4d', '#468f43', '#7cc16a'],
  2: ['#a39a88', '#9b9381', '#8a826f', '#c0b8a2'],
  3: ['#5f8a63', '#59835e', '#4c7452', '#6fa59b'],
  4: ['#97a68a', '#8f9e82', '#808f75', '#b6c5a8'],
  5: ['#c79d68', '#bf9562', '#a8814f', '#dcbc8c'],
  11: ['#f0dfa8', '#ead89d', '#ddc98c', '#fbf2cf']
};
function groundTile(id, x, y, tx, ty) {
  const h = hash(tx, ty), h2 = hash(tx * 7 + 3, ty * 13 + 5), p = PAL[id], blk = hash(tx >> 1, ty >> 1);
  R(x, y, TS, TS, blk < 0.33 ? p[2] : (h < 0.5 ? p[0] : p[1]));
  if (id === 5) {
    const isP = (a, b) => { const t = tileAt(a, b); return t === 5 || t === 10 || t === 8 || t === 9; };
    if (!isP(tx, ty - 1)) R(x, y, TS, 3, '#a8814f'); if (!isP(tx, ty + 1)) R(x, y + TS - 3, TS, 3, '#a8814f');
    if (!isP(tx - 1, ty)) R(x, y, 3, TS, '#a8814f'); if (!isP(tx + 1, ty)) R(x + TS - 3, y, 3, TS, '#a8814f');
    if (h2 > 0.55) ell(x + 6 + h * 18, y + 8 + h2 * 16, 3, 2, p[3]); if (h < 0.3) ell(x + 20, y + 22, 2.5, 1.8, p[2]);
    return;
  }
  if (id === 11) { if (h2 > 0.5) ell(x + 10 + h * 8, y + 10 + h2 * 10, 7, 1.4, p[3]); if (h < 0.12) circ(x + 20, y + 22, 1.8, p[2]); return; }
  if (GRND[id]) {   // soft blend toward a neighbouring kind of ground, plus a little detail per area
    const edge = (nx, ny, X0, Y0, X1, Y1) => { const q = tileAt(nx, ny); if (q === id || !GRND[q]) return; const g = ctx.createLinearGradient(sx(X0), sy(Y0), sx(X1), sy(Y1)); const c = PAL[q][0]; g.addColorStop(0, c); g.addColorStop(1, c + '00'); ctx.fillStyle = g; ctx.fillRect(Math.min(sx(x), sx(x + TS)), Math.min(sy(y), sy(y + TS)), Math.abs(sx(x + TS) - sx(x)) + 1, Math.abs(sy(y + TS) - sy(y)) + 1); };
    edge(tx - 1, ty, x, y, x + 14, y); edge(tx + 1, ty, x + TS, y, x + TS - 14, y); edge(tx, ty - 1, x, y, x, y + 14); edge(tx, ty + 1, x, y + TS, x, y + TS - 14);
    const big = hash((tx >> 2) + 11, (ty >> 2) + 7); if (big > 0.62) ell(x + 16, y + 16, 15, 11, id === 11 ? '#f6e8b6' : 'rgba(255,255,255,0.07)');
    if (id === 1 && h2 < 0.14) { ell(x + 8 + h * 16, y + 10 + h2 * 60, 3.4, 2.2, h > 0.5 ? '#d9a441' : '#c9702f', h * 3); }
    if (id === 1 && h2 > 0.88) ell(x + 14, y + 20, 7, 3.4, '#3f8a45');
    if (id === 2 && h2 > 0.82) { line(x + 6, y + 10, x + 14, y + 15, 1.2, p[2]); line(x + 14, y + 15, x + 12, y + 24, 1.2, p[2]); }
    if (id === 2 && h < 0.3) circ(x + 8 + h2 * 18, y + 6 + h * 60, 1.5, p[3]);
    if (id === 0 && h2 > 0.9) circ(x + 12 + h * 10, y + 14, 1.6, '#fff4a8');
    if (id === 4 && h > 0.8) { line(x + 8, y + 22, x + 6, y + 16, 1.2, '#b9a66a'); line(x + 12, y + 22, x + 13, y + 15, 1.2, '#b9a66a'); }
  }
  if (h > 0.55) ell(x + 6 + h2 * 18, y + 8 + h * 14, 5, 3, p[2]);
  if (h2 > 0.7) { const gx = x + 4 + h * 22, gy = y + 10 + h2 * 14; line(gx, gy, gx - 1.5, gy - 5, 1.3, p[3]); line(gx + 3, gy, gx + 4, gy - 4, 1.3, p[3]); }
  if (id === 3 && h > 0.5 && h < 0.62) { ell(x + 16, y + 16, 12, 6, '#46665a'); ell(x + 15, y + 15, 9.5, 4.5, '#5f958c'); }
  if (id === 2 && h2 < 0.1) ell(x + 14, y + 14, 4, 2.5, p[3]);
}
const GRND = { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 11: 1 };
function tMountainCorners(x, y, tx, ty) {
  const gr = (a, b) => { const q = tileAt(a, b); return GRND[q] ? q : -1; }, r = 12;
  for (const [cxo, cyo, dx, dy] of [[0, 0, -1, -1], [1, 0, 1, -1], [0, 1, -1, 1], [1, 1, 1, 1]]) {
    const q1 = gr(tx + dx, ty), q2 = gr(tx, ty + dy); if (q1 < 0 || q2 < 0) continue;
    const X = x + cxo * TS, Y = y + cyo * TS, Cx = X - dx * r, Cy = Y - dy * r, a0 = dy * Math.PI / 2, a1 = dx > 0 ? 0 : Math.PI;
    let dl = a1 - a0; while (dl > Math.PI) dl -= 6.2832; while (dl <= -Math.PI) dl += 6.2832;
    ctx.fillStyle = PAL[q1][0]; ctx.beginPath(); ctx.moveTo(sx(X), sy(Y)); ctx.lineTo(sx(Cx), sy(Y));
    for (let k = 0; k <= 8; k++) { const th = a0 + dl * k / 8; ctx.lineTo(sx(Cx + Math.cos(th) * r), sy(Cy + Math.sin(th) * r)); }
    ctx.closePath(); ctx.fill();
  }
}
function tMountain(x, y, tx, ty) {
  const h = hash(tx, ty), below = tileAt(tx, ty + 1) !== 7, above = tileAt(tx, ty - 1) !== 7;
  R(x, y, TS, TS, h < 0.5 ? '#7c8294' : '#757b8d');
  if (h > 0.55) ell(x + 14, y + 10, 8, 4, '#8b91a3');
  if (above) R(x, y, TS, 3, '#a2a8ba');
  if (below) {
    R(x, y + 16, TS, 16, '#555a6b'); R(x, y + 16, TS, 3, '#9aa0b3');
    for (let i = 0; i < 3; i++) line(x + 6 + i * 10, y + 22, x + 6 + i * 10, y + 30, 1.6, '#444857');
  }
  tMountainCorners(x, y, tx, ty);
}
function tWater(x, y, tx, ty) {
  const h = hash(tx, ty), t = Date.now() / 900;
  R(x, y, TS, TS, (tx + ty) & 1 ? '#5db2ea' : '#58aae3');
  const ph = Math.sin(t + h * 6.28);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = Math.max(1, 1.5 * Z); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(sx(x + 5 + ph * 3), sy(y + 10)); ctx.quadraticCurveTo(sx(x + 11 + ph * 3), sy(y + 7), sx(x + 17 + ph * 3), sy(y + 10)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx(x + 14 - ph * 3), sy(y + 24)); ctx.quadraticCurveTo(sx(x + 20 - ph * 3), sy(y + 21), sx(x + 26 - ph * 3), sy(y + 24)); ctx.stroke();
  const land = (a, b) => { const q = tileAt(a, b); return q !== 6 && q !== 10; };
  const f = 'rgba(235,248,255,0.85)';
  if (land(tx - 1, ty)) R(x, y, 3, TS, f); if (land(tx + 1, ty)) R(x + TS - 3, y, 3, TS, f);
  if (land(tx, ty - 1)) R(x, y, TS, 3, f); if (land(tx, ty + 1)) R(x, y + TS - 3, TS, 3, '#4a96d0');
}
function tBridge(x, y, tx, ty) {
  tWater(x, y, tx, ty);
  const horiz = tileAt(tx, ty - 1) === 6 || tileAt(tx, ty + 1) === 6 || tileAt(tx, ty - 1) === 10 || tileAt(tx, ty + 1) === 10;
  if (horiz) {
    R(x, y + 3, TS, TS - 6, '#c79a62'); for (let i = 0; i < 4; i++) line(x + 4 + i * 8, y + 4, x + 4 + i * 8, y + TS - 4, 1.6, '#97703f');
    R(x, y, TS, 4, '#6b4423'); R(x, y + TS - 4, TS, 4, '#6b4423');
  } else {
    R(x + 3, y, TS - 6, TS, '#c79a62'); for (let i = 0; i < 4; i++) line(x + 4, y + 4 + i * 8, x + TS - 4, y + 4 + i * 8, 1.6, '#97703f');
    R(x, y, 4, TS, '#6b4423'); R(x + TS - 4, y, 4, TS, '#6b4423');
  }
}
function tCrack(x, y, tx, ty, open) {
  if (open) {
    R(x, y, TS, TS, '#a39a88'); ell(x + 9, y + 10, 5, 3.5, '#85806f'); ell(x + 22, y + 21, 5.5, 4, '#8f897a'); ell(x + 12, y + 24, 3.5, 2.5, '#bdb59f'); ell(x + 24, y + 8, 3, 2, '#85806f');
    return;
  }
  tMountain(x, y, tx, ty);
  const pts = [[x + 16, y], [x + 12, y + 9], [x + 17, y + 17], [x + 13, y + 25], [x + 15, y + 32]];
  ctx.strokeStyle = '#15171d'; ctx.lineWidth = Math.max(2, 4 * Z); ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(sx(p[0]), sy(p[1])) : ctx.moveTo(sx(p[0]), sy(p[1])))); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,224,140,0.8)'; ctx.lineWidth = Math.max(1, 1.2 * Z); ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(sx(p[0] + 1), sy(p[1])) : ctx.moveTo(sx(p[0] + 1), sy(p[1])))); ctx.stroke();
}
function tGate(x, y, tx, ty, open) {
  R(x, y, TS, TS, '#b88a55');
  if (open) { ell(x + 8, y + 22, 5, 2.5, '#8a6038'); ell(x + 22, y + 10, 4, 2, '#97703f'); return; }
  for (let i = 0; i < 4; i++) { rrect(x - 1, y + 1 + i * 8, TS + 2, 7, 3.5, '#b87c42', '#6e4624'); line(x + 3, y + 3 + i * 8, x + TS - 3, y + 3 + i * 8, 1.2, 'rgba(255,220,160,0.5)'); }
  line(x + 8, y, x + 8, y + TS, 2, '#d8c9a0'); line(x + TS - 8, y, x + TS - 8, y + TS, 2, '#d8c9a0');
}
const DPAL = [   // dungeon colours per theme: 0 slime cave, 1 titan mine, 2 bog hollow, 3 warlord keep, 4 hidden
  { f: ['#2d3040', '#292c3a'], w: ['#555a73', '#7b8199', '#3f4358'] }, { f: ['#3a3128', '#342c24'], w: ['#6e5c48', '#9a8468', '#4a3c2c'] },
  { f: ['#26382f', '#223229'], w: ['#46695a', '#6a9482', '#2f4a3e'] }, { f: ['#2a3044', '#262b3d'], w: ['#5a6a92', '#8a9ac2', '#3c4868'] },
  { f: ['#3a2f40', '#332a3a'], w: ['#6a5278', '#9a7ca8', '#463556'] }
];
ART.dtheme = 0;
const TILE_PROC = {
  0: groundTile, 1: groundTile, 2: groundTile, 3: groundTile, 4: groundTile, 5: groundTile, 11: groundTile,
  6: (id, x, y, tx, ty) => tWater(x, y, tx, ty),
  7: (id, x, y, tx, ty) => tMountain(x, y, tx, ty),
  8: (id, x, y, tx, ty) => tCrack(x, y, tx, ty, gateOpenAt(tx, ty)),
  9: (id, x, y, tx, ty) => tGate(x, y, tx, ty, gateOpenAt(tx, ty)),
  10: (id, x, y, tx, ty) => tBridge(x, y, tx, ty),
  20: (id, x, y, tx, ty) => { const d = DPAL[ART.dtheme | 0] || DPAL[0]; R(x, y, TS, TS, (tx + ty) & 1 ? d.f[0] : d.f[1]); if (hash(tx, ty) > 0.85) ell(x + 14, y + 14, 6, 2, 'rgba(0,0,0,0.25)'); },
  21: (id, x, y, tx, ty) => { const d = DPAL[ART.dtheme | 0] || DPAL[0]; R(x, y, TS, TS, d.w[0]); R(x, y, TS, 5, d.w[1]); R(x, y + 22, TS, 10, d.w[2]); for (let i = 0; i < 3; i++) line(x + 6 + i * 10, y + 25, x + 6 + i * 10, y + 31, 1.6, 'rgba(0,0,0,0.3)'); },
  22: (id, x, y, tx, ty) => { R(x, y, TS, TS, '#0a0b0f'); ell(x + 16, y + 14, 6, 8, '#3f4358'); },
  23: (id, x, y, tx, ty) => { R(x, y, TS, TS, '#292c3a'); rrect(x + 1, y + 2, TS - 2, TS - 2, 5, '#b8844c', '#6e4624'); line(x + 16, y + 3, x + 16, y + TS - 1, 1.4, '#4a2e14'); line(x + 4, y + 11, x + TS - 4, y + 11, 2, '#3a3d4a'); line(x + 4, y + 23, x + TS - 4, y + 23, 2, '#3a3d4a'); circ(x + 16, y + 17, 3.4, '#ffd36a'); }
};
ART.tile = function (id, tx, ty) {
  const x = tx * TS, y = ty * TS;
  if (sheetDraw(TILE_NAME[id], x, y, 'tile')) return;
  (TILE_PROC[id] || TILE_PROC[0])(id, x, y, tx, ty);
};

// ---------------------------------------------------------------- sprites
const WC = ['#f1c27d', '#a8763c', '#aeb6c4', '#d4dbe8', '#ff9a4a', '#c58bff'];   // weapon colour per level
const AC = ['#4a86d8', '#9a6a3a', '#8aa0b8', '#c0c6d0', '#e0b04a', '#b36bff'];   // armour colour per level
const SPR = {};
// Things the hero holds. ang = direction the item points, (hx,hy) = the hand.
function heldDraw(k, hx, hy, ang, w) {
  const c = Math.cos(ang), sn = Math.sin(ang), px = -sn, py = c, P_ = d => [hx + c * d, hy + sn * d];
  const ln = (d0, d1, wd, col) => { const A = P_(d0), B = P_(d1); line(A[0], A[1], B[0], B[1], wd, col); };
  if (k === 'axe') { ln(-3, 17, 2.8, '#8a5a2b'); const h = P_(15); ell(h[0] + px * 2, h[1] + py * 2, 6.2, 3.8, '#aeb6c4', ang + 1.5708); ell(h[0] + px * 2.6, h[1] + py * 2.6, 4.2, 1.8, '#eef2f8', ang + 1.5708); }
  else if (k === 'pick') {
    ln(-3, 17, 2.8, '#8a5a2b'); const A = P_(16), M = P_(19), A1 = [A[0] + px * 9, A[1] + py * 9], B1 = [A[0] - px * 9, A[1] - py * 9];
    line(A1[0], A1[1], M[0], M[1], 3, '#aeb6c4'); line(M[0], M[1], B1[0], B1[1], 3, '#aeb6c4'); circ(A1[0], A1[1], 1.7, '#e8ecf4'); circ(B1[0], B1[1], 1.7, '#e8ecf4');
  }
  else if (k === 'club') { ln(-2, 14, 3.2, '#8a5a2b'); const h = P_(14); gell(h[0], h[1], 4.2, 4.2, '#c8935a', '#7a5028'); }
  else if (k === 'spear') { ln(-5, 27, 2.2, '#8a5a2b'); const t = P_(33), a1 = P_(27); poly([[a1[0] + px * 2.8, a1[1] + py * 2.8], [t[0], t[1]], [a1[0] - px * 2.8, a1[1] - py * 2.8]], '#c8cdd6'); }
  else if (k === 'sword') {
    ln(-2, 5, 3, '#7a5028'); const g = P_(5); line(g[0] + px * 5.5, g[1] + py * 5.5, g[0] - px * 5.5, g[1] - py * 5.5, 2.6, '#e8c050'); ln(5, 25, 3.8, WC[w] || '#d4dbe8'); ln(6, 23, 1.2, 'rgba(255,255,255,0.7)');
  }
  else if (k === 'bow') { const A = [hx + c * -1 + px * 11, hy + sn * -1 + py * 11], B = [hx + c * -1 - px * 11, hy + sn * -1 - py * 11], T = P_(6); line(A[0], A[1], T[0], T[1], 2.6, '#8a5a2b'); line(T[0], T[1], B[0], B[1], 2.6, '#8a5a2b'); line(A[0], A[1], B[0], B[1], 0.9, 'rgba(255,255,255,0.85)'); }
  else if (k === 'rod') { ln(-4, 26, 2, '#8a5a2b'); const t = P_(26); circ(t[0], t[1], 1.6, '#ffe9a8'); }
  else if (k === 'stone') { const h = P_(4); gell(h[0], h[1], 3.6, 3.6, '#e4e8f0', '#7c8391'); }
}
SPR.playerVec = (x, y, s) => {                         // the hero: a chunky bean-shaped capybara on two legs, in a green tunic
  const a = s.al | 0, w = s.wl | 0, fx = s.fx || 1;
  const B0 = '#e0ad7e', B1 = '#a8724a', NOSE = '#3b2616', EAR = '#8a5a36', FT = '#6a4428', SNT = '#c08a5e', EYE = '#201818';
  const TC0 = a > 0 ? AC[a] : '#5aa452', TC1 = a > 0 ? 'rgba(0,0,0,0.25)' : '#2f6a34', BELT = '#7a4f2a', BUCK = '#e8c050', BLUSH = 'rgba(255,120,110,0.4)';
  const eye = (ex, ey) => { circ(ex, ey, 1.7, EYE); circ(ex + 0.5, ey - 0.5, 0.6, '#fff'); };
  // body egg with the tunic clipped inside it, outline redrawn on top. q = turn toward a side, lookF = we see the front
  const body = (bx, bcy, rx, ry, q, lookF, sideV) => {
    gell(bx, bcy, rx, ry, B0, B1);
    ctx.save(); ctx.beginPath(); ctx.ellipse(sx(bx), sy(bcy), rx * Z, ry * Z, 0, 0, 6.2832); ctx.clip();
    if (a > 0) rrect(bx - rx - 1, bcy - 4, 2 * rx + 2, ry + 6, 3, TC0, TC1); else rrect(bx - rx - 1, bcy - 4, 2 * rx + 2, ry + 6, 3, TC0, TC1);
    if (lookF) poly([[bx + q * 2.5 - 3.4, bcy - 4.2], [bx + q * 2.5, bcy + 0.6], [bx + q * 2.5 + 3.4, bcy - 4.2]], B0);   // v-neck
    rrect(bx - rx - 1, bcy + 3, 2 * rx + 2, 2.8, 1, BELT);
    if (lookF || sideV) rrect(bx + (sideV ? sideV * 5 : q * 3.5) - 1.8, bcy + 2.5, 3.6, 3.8, 0.9, BUCK);
    ctx.restore(); ctx.beginPath(); ctx.ellipse(sx(bx), sy(bcy), rx * Z, ry * Z, 0, 0, 6.2832); olStroke();
  };
  if (s.roll != null) {                                  // tumble: curled into a furry ball with the tunic showing
    const ang = s.roll * 12.57 * fx, cy = y - 12; shad(x, y, 13, 5);
    ctx.save(); ctx.translate(sx(x), sy(cy)); ctx.rotate(ang); ctx.scale(Z, Z);
    const E = (px, py, rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, 6.2832); ctx.fill(); ctx.strokeStyle = OLC; ctx.lineWidth = 1.5; ctx.stroke(); };
    E(0, 0, 12, 12, B0); E(-2, 4, 8, 6, TC0); E(7, -4, 6.5, 5, SNT); E(11, -6, 1.8, 1.8, NOSE); E(-3, -10, 2.8, 2.2, EAR); E(-7, 8, 3, 2.4, FT); E(4, 9.5, 3, 2.4, FT);
    ctx.restore(); return;
  }
  const dir = s.dir || (fx > 0 ? 'r' : 'l'), V = { r: [1, 0], dr: [0.71, 0.71], d: [0, 1], dl: [-0.71, 0.71], l: [-1, 0], ul: [-0.71, -0.71], u: [0, -1], ur: [0.71, -0.71] }[dir] || [1, 0], held = s.held;
  const front = V[1] > 0.3 && Math.abs(V[0]) < 0.3, back = V[1] < -0.3 && Math.abs(V[0]) < 0.3, fq = V[1] > 0.3 && !front, bq = V[1] < -0.3 && !back;
  const side = !front && !back && !fq && !bq, sd = V[0] >= 0 ? 1 : -1;
  const b = s.moving ? Math.sin(s.walk) : 0, breathe = s.moving ? 0 : Math.sin(Date.now() / 520) * 0.5;
  const by = y - Math.abs(b) * 1.6, tilt = b * 0.6;  // little waddle
  shad(x, y, 11, 4);
  const hx = front ? x + 10.5 : back ? x - 10.5 : (fq || bq) ? x + sd * 10 : x + sd * 5 + b * 2, hy = by - 12;
  if (side) {
    // legs swing back and forth, the far one darker
    const l1 = x - 2.5 + b * 3.4, l2 = x + 2.5 - b * 3.4;
    rrect(l1 - 3, by - 7, 6, 6.5, 2.6, B1); ell(l1 + sd * 1.3, y - 1.4, 4, 2.3, FT);
    if (!held) ell(x - sd * 4 - b * 2, by - 13, 2.8, 4.6, B1, -sd * 0.35);      // far arm
    rrect(l2 - 3, by - 7, 6, 6.5, 2.6, B0, B1); ell(l2 + sd * 1.3, y - 1.4, 4, 2.3, FT);
    body(x - sd * 1.5 + tilt, by - 12 + breathe, 11.5, 10.5, 0, false, sd);
    const hb = by - 24.5 + breathe * 0.6, X0 = (sd > 0 ? x - 7 : x - 16) + tilt;
    rrect(X0, hb - 8, 23, 15.5, 7, B0, B1);                                      // the long, boxy capybara head growing out of the body
    rrect((sd > 0 ? x + 6.5 : x - 16) + tilt, hb - 5.5, 9.5, 11.5, 5, SNT);           // darker snout
    ell(x + sd * 14 + tilt, hb - 2.6, 1.5, 1.9, NOSE); line(x + sd * 10 + tilt, hb + 4.4, x + sd * 13.5 + tilt, hb + 4, 0.9, '#5a3a1e');
    ell(x - sd * 3.5 + tilt, hb - 8, 3.2, 2.6, EAR); eye(x + sd * 2.5 + tilt, hb - 3.4); ell(x + sd * 4.5 + tilt, hb + 1.8, 2, 1.2, BLUSH);
    if (!held) ell(x + sd * 5 + b * 2.4 + tilt, by - 11, 2.8, 4.4, B0, sd * 0.3);  // near arm
  } else {
    // front, back and the two three-quarter views. q shifts face and body toward the side it looks at
    const q = (fq || bq) ? sd : 0, lookF = front || fq;
    const lu = Math.max(0, b) * 2.4, ru = Math.max(0, -b) * 2.4;
    rrect(x - 8 - tilt + q, by - 7 - lu, 6, 6.5, 2.6, B1); rrect(x + 2 - tilt + q, by - 7 - ru, 6, 6.5, 2.6, B1);
    ell(x - 5 - tilt + q * 2, y - 1.3 - lu, 4.2, 2.4, FT); ell(x + 5 - tilt + q * 2, y - 1.3 - ru, 4.2, 2.4, FT);
    const as = b * 1.8;
    if (q) ell(x - q * 9.5 + tilt, by - 12 - as, 2.8, 4.6, B1, q * 0.35);                 // far arm, behind the body
    body(x + tilt - q * 0.5, by - 12 + breathe, 12, 10.5, q, lookF, 0);
    if (!q) ell(x - 10.8 + tilt, by - 12 + as, 3, 5, B0, 0.35);
    if (!held) ell(x + (q ? q * 9.8 : 10.8) + tilt, by - 12 + (q ? as : -as), 3, 5, B0, -(q || 1) * 0.35);
    const hb = by - 25 + breathe * 0.6, hx0 = x + tilt + q * 2;
    if (bq) rrect(hx0 + (q > 0 ? 5.5 : -13.5), hb - 3, 8, 10, 4.5, SNT);                          // snout peeking out from behind
    rrect(hx0 - 10, hb - 8.5, 20, 17, 7.5, B0, B1);
    if (q) { ell(hx0 - q * (lookF ? 6 : 7.6), hb - 8.8, 3, 2.3, EAR); ell(hx0 + q * (lookF ? 7.6 : 5), hb - 9, 3, 2.3, EAR); }
    else { ell(hx0 - 7.4, hb - 8.8, 3, 2.3, EAR); ell(hx0 + 7.4, hb - 8.8, 3, 2.3, EAR); }
    if (lookF) {
      const mx = hx0 + q * 4;                                                                 // the big flat muzzle, pushed toward where it looks
      rrect(mx - 7.5, hb - 1, 15, 10, 5, SNT);
      ell(mx - 2.2 + q * 1.4, hb + 1, 1.4, 1.1, NOSE); ell(mx + 2.2 + q * 1.4, hb + 1, 1.4, 1.1, NOSE);
      line(mx, hb + 3.6, mx, hb + 5.2, 0.9, '#5a3a1e'); line(mx - 2.4, hb + 5.6, mx, hb + 5.2, 0.9, '#5a3a1e'); line(mx, hb + 5.2, mx + 2.4, hb + 5.6, 0.9, '#5a3a1e');
      if (q) { eye(hx0 - q * 2.6, hb - 3.8); eye(hx0 + q * 5.2, hb - 3.8); ell(hx0 - q * 5.8, hb + 0.8, 1.6, 1.1, BLUSH); }
      else { eye(hx0 - 4.6, hb - 3.8); eye(hx0 + 4.6, hb - 3.8); ell(hx0 - 7.6, hb + 0.8, 1.9, 1.2, BLUSH); ell(hx0 + 7.6, hb + 0.8, 1.9, 1.2, BLUSH); }
    }
  }
  if (held) {
    const idle = { d: -1.15, u: Math.PI + 1.15, r: -1.2, l: Math.PI + 1.2, dr: -1.2, dl: Math.PI + 1.2, ur: -1.35, ul: Math.PI + 1.35 }[dir];
    let ang = idle, ox = 0, oy = 0;
    if (s.sm === 'chop') { const sg = Math.cos(s.sa) >= 0 ? 1 : -1, u = Math.min(1, s.su / 0.75), e = u * u, from = s.sa - 1.9 * sg; ang = from + (s.sa - from) * e; ox = Math.cos(s.sa) * 3 * e; oy = Math.sin(s.sa) * 3 * e; }
    else if (s.sm === 'swing') { const sg = Math.cos(s.sa) >= 0 ? 1 : -1; if (held === 'bow') ang = s.sa; else ang = s.sa - 1.1 * sg + 2.2 * sg * s.su; }
    heldDraw(held, hx + ox, hy + oy, ang, w); ell(hx + ox, hy + oy, 3.2, 3, B0);
  }
};
// tree: 0 big leafy, 1 small leafy, 2 dead
SPR.tree = (x, y, s) => {
  const F = s.f, sh = s.sh || 0, v = s.v | 0;
  if (v === 2) {
    shad(x, y, 11, 4); const c = F ? '#fff' : '#5e4b3a';
    line(x + sh, y, x + sh, y - 34, 6, c); line(x + sh, y - 18, x - 11 + sh, y - 28, 3.4, c); line(x + sh, y - 24, x + 10 + sh, y - 36, 3, c); line(x + sh, y - 30, x - 5 + sh, y - 41, 2.4, c);
    return;
  }
  const big = v === 0, k = big ? 1 : 0.74;
  shad(x, y, 19 * k, 6, 0.3);
  rrect(x - 4.5 * k + sh, y - 24 * k, 9 * k, 24 * k, 3, F ? '#fff' : '#a2723f', F ? '#fff' : '#5e3f1f');
  const blobs = [[0, -37, 19.5], [-12.5, -29, 13.5], [12.5, -29, 13.5], [-5, -47, 13.5], [7, -46, 12.5]];
  const o = OL; OL = 0;
  // one soft dark silhouette under the crown (thin, not a thick ring), then the lit blobs
  for (const q of blobs) circ(x + q[0] * k + sh, y + q[1] * k, q[2] * k + 1.3, F ? '#fff' : '#1f4d27');
  for (const q of blobs) { const bx_ = x + q[0] * k + sh, by_ = y + q[1] * k, r_ = q[2] * k; circ(bx_, by_, r_, F ? '#fff' : '#43a24d'); if (!F) { circ(bx_ - r_ * 0.14, by_ - r_ * 0.22, r_ * 0.7, '#6cc462'); } }
  if (!F) { ell(x - 5 * k + sh, y - 52 * k, 6 * k, 3.2 * k, 'rgba(255,255,255,0.28)', -0.4); circ(x + 9 * k + sh, y - 31 * k, 3 * k, 'rgba(30,80,40,0.22)'); }
  OL = o;
};
SPR.stump = (x, y) => { shad(x, y, 12, 4); rrect(x - 8, y - 11, 16, 11, 4, '#9a6a3a', '#6b4423'); ell(x, y - 11, 8, 3.4, '#d9ad72'); ell(x, y - 11, 4.5, 1.8, '#b98a52'); };
SPR.rock = (x, y, s) => {
  const F = s.f, sh = s.sh || 0; shad(x, y, 18, 6, 0.3);
  gell(x + sh, y - 11, 16, 12, F ? '#fff' : '#d4d9e2', F ? '#fff' : '#6c7380'); if (!F) { gell(x - 5 + sh, y - 16, 6, 4, '#ffffff', '#cfd4de'); ell(x + 7 + sh, y - 6, 5, 3, 'rgba(0,0,0,0.12)'); }
};
SPR.iron = (x, y, s) => {
  const F = s.f, sh = s.sh || 0; shad(x, y, 18, 6, 0.3);
  gell(x + sh, y - 11, 16, 12, F ? '#fff' : '#9aa1b3', F ? '#fff' : '#3d4352');
  if (!F) { gell(x - 6 + sh, y - 14, 3.6, 3.6, '#e6f6ff', '#6ab8f0'); gell(x + 6 + sh, y - 8, 4, 3.4, '#e6f6ff', '#58a4e6'); gell(x + 1 + sh, y - 5, 2.4, 2.4, '#fff', '#9ad1ff'); circ(x + 8 + sh, y - 15, 1.8, '#f0b070'); }
};
SPR.rockdead = (x, y) => { shad(x, y, 10, 3); gell(x, y - 3, 9, 4.5, '#b8bdc8', '#7c8391'); };
SPR.flower = (x, y, s) => {
  const c = ['#ff7a9a', '#ffd24a', '#ffffff', '#b78cff'][s.v & 3];
  line(x, y, x, y - 8, 1.3, '#3f8c3c'); for (let i = 0; i < 5; i++) { const a = i * 1.2566; circ(x + Math.cos(a) * 2.6, y - 10 + Math.sin(a) * 2.6, 2, c); } circ(x, y - 10, 1.6, '#ffcc33');
  line(x + 7, y + 1, x + 7, y - 4, 1.2, '#3f8c3c'); circ(x + 7, y - 5.5, 2.2, c);
};
SPR.mushroom = (x, y) => { rrect(x - 1.8, y - 6, 3.6, 6, 1.8, '#fff6e8'); gell(x, y - 7, 5.5, 4, '#ff8a80', '#d33f3f'); circ(x - 2, y - 8, 1, '#fff'); circ(x + 2, y - 7, 1, '#fff'); };
SPR.bush = (x, y) => { shad(x, y, 13, 4, 0.25); gell(x, y - 8, 13, 9, '#7fd070', '#2f7d3a'); gell(x - 6, y - 7, 7, 6, '#8fdc7a', '#3a9446'); circ(x - 4, y - 9, 1.6, '#e0443f'); circ(x + 4, y - 6, 1.6, '#e0443f'); circ(x + 1, y - 11, 1.4, '#e0443f'); };
SPR.tuft = (x, y) => { line(x - 3, y, x - 5, y - 6, 1.4, '#4aa04a'); line(x, y, x, y - 8, 1.4, '#5cb85c'); line(x + 3, y, x + 5, y - 5, 1.4, '#4aa04a'); };
SPR.pile = (x, y) => { shad(x, y, 12, 4, 0.25); gell(x - 4, y - 5, 8, 5.5, '#d4d9e2', '#7c8391'); gell(x + 5, y - 4, 6.5, 4.5, '#cfd4de', '#858c9a'); gell(x, y - 9, 5.5, 4, '#fff', '#a5abb8'); };
SPR.reed = (x, y) => { line(x, y, x - 1, y - 16, 1.8, '#7a9a4a'); line(x - 3, y, x - 5, y - 12, 1.6, '#6a8a3a'); line(x + 3, y, x + 5, y - 19, 1.6, '#7a9a4a'); ell(x - 1, y - 17, 1.8, 4, '#7a5a2a'); ell(x + 5, y - 20, 1.8, 4, '#7a5a2a'); };
SPR.log = (x, y) => { shad(x, y, 16, 4, 0.25); rrect(x - 15, y - 10, 30, 10, 5, '#a8763c', '#6b4423'); ell(x - 15, y - 5, 3.6, 5, '#d9ad72'); line(x - 8, y - 6, x + 10, y - 6, 1, 'rgba(60,30,10,0.4)'); };
SPR.lily = (x, y) => { ell(x, y - 2, 7, 3.4, '#4aa04a'); circ(x - 1, y - 4, 2.4, '#ffa8c8'); };
SPR.stick = (x, y, s) => { line(x - 6, y - 2, x + 6, y - 3, 2.6, '#8a5a2b'); line(x + 1, y - 3, x + 5, y - 7, 1.6, '#8a5a2b'); if (Math.sin((s.t || 0) / 260 + x) > 0.8) circ(x + 6, y - 9, 1.5, '#fff'); };
SPR.pebble = (x, y, s) => { shad(x, y, 6, 2, 0.25); gell(x, y - 3, 5.5, 4, '#e4e8f0', '#7c8391'); if (Math.sin((s.t || 0) / 260 + y) > 0.8) circ(x + 5, y - 9, 1.5, '#fff'); };
SPR.shell = (x, y, s) => { const c = ['#f7d7c4', '#f6b8c4', '#fff2d0'][s.v % 3]; gell(x, y - 2.5, 4.2, 3.2, '#fff', c); line(x - 2, y - 3, x + 2, y - 3, 0.8, 'rgba(180,100,100,0.5)'); };
SPR.soul = (x, y, s) => {
  const t = (s.t || 0) / 300, g = 0.5 + 0.5 * Math.sin(t);
  ctx.save(); ctx.translate(sx(x), sy(y - 12)); const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 26 * Z); gr.addColorStop(0, 'rgba(160,240,255,' + (0.5 + g * 0.3) + ')'); gr.addColorStop(1, 'rgba(160,240,255,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 26 * Z, 0, 6.2832); ctx.fill(); ctx.restore();
  rrect(x - 1.5, y - 72, 3, 58, 1.5, 'rgba(160,240,255,' + (0.35 + g * 0.3) + ')'); shad(x, y, 11, 4);
  gell(x, y - 8, 9, 8, '#c58a4c', '#7a5028'); rrect(x - 4, y - 19, 8, 7, 3, '#a8763c', '#7a5028'); circ(x, y - 8, 2.6, '#bff4ff');
};
SPR.rabbit = (x, y, s) => {
  const fx = s.fx || 1, hop = s.hop || 0, F = s.f; shad(x, y, 9, 3.2, 0.25);
  const bc = F ? '#fff' : '#f4eee2';
  gell(x - fx * 2, y - 8 - hop, 8.5, 6.5, '#ffffff', F ? '#fff' : '#d8cfbd');
  gell(x + fx * 6, y - 11 - hop, 5.2, 4.8, '#ffffff', bc);
  ell(x + fx * 4.5, y - 21 - hop, 3.1, 6.6, bc, 0.15 * fx); ell(x + fx * 4.6, y - 21 - hop, 1.2, 4.4, F ? '#fff' : '#f2b6bc', 0.15 * fx); ell(x + fx * 9, y - 20 - hop, 3.1, 6, F ? '#fff' : '#e8dfcf', -0.1 * fx);
  circ(x + fx * 8, y - 12 - hop, 1.2, '#2a2a33'); circ(x + fx * 11.5, y - 10.5 - hop, 1.2, '#e79aa0'); circ(x - fx * 10, y - 8 - hop, 3.6, '#ffffff', '#2b1b12');
};
SPR.deer = (x, y, s) => {
  const fx = s.fx || 1, hop = s.hop || 0, F = s.f, B0 = F ? '#fff' : '#d29a5e', B1 = F ? '#fff' : '#a46a36', LG = F ? '#fff' : '#7a4c28';
  shad(x, y, 12, 4, 0.25);
  for (const lx of [-8, -4, 5, 9]) rrect(x + lx - 1.7, y - 14 - hop * 0.3, 3.4, 14, 1.6, LG);
  line(x - fx * 11, y - 19 - hop, x - fx * 14, y - 22 - hop, 3.6, F ? '#fff' : '#fff6e6');
  gell(x, y - 17 - hop, 13, 7.6, B0, B1);
  if (!F) { circ(x - 4, y - 19 - hop, 1.2, '#fff2d6'); circ(x + 2, y - 21 - hop, 1.1, '#fff2d6'); circ(x + 6, y - 18 - hop, 1, '#fff2d6'); }
  line(x + fx * 8, y - 20 - hop, x + fx * 12, y - 29 - hop, 4.2, B0);
  gell(x + fx * 13.5, y - 30 - hop, 5.6, 4.8, B0, B1); ell(x + fx * 18, y - 29 - hop, 2.6, 2.2, F ? '#fff' : '#5a3a22');
  ell(x + fx * 10.2, y - 34 - hop, 2.2, 3.4, B1, fx * 0.5); circ(x + fx * 15, y - 31.4 - hop, 1.1, '#201818');
}
SPR.slime = (x, y, s) => {
  const sq = s.sq || 0, z = s.z || 0, F = s.f, w = 12 + sq * 4, h = 10 - sq * 3.5 + z * 0.12;
  shad(x, y, 11 - z * 0.1, 4, 0.3 - z * 0.006);
  gell(x, y - z - h, w, h, F ? '#fff' : '#b6f5a0', F ? '#fff' : '#3fb14a');
  if (!F) { ell(x - w * 0.35, y - z - h * 1.35, 3.4, 1.8, 'rgba(255,255,255,0.7)', -0.5); circ(x - 4, y - z - h * 0.9, 1.7, '#1d3a1f'); circ(x + 4, y - z - h * 0.9, 1.7, '#1d3a1f'); circ(x - 3.6, y - z - h * 0.95, 0.6, '#fff'); circ(x + 4.4, y - z - h * 0.95, 0.6, '#fff'); }
};
SPR.goblin = (x, y, s) => {
  const F = s.f, fx = s.fx || 1, aim = s.sub === 'aim', b = Math.sin((s.ph || 0) + Date.now() / 140) * (s.moving ? 1.2 : 0.3);
  shad(x, y, 10, 3.6);
  rrect(x - 6, y - 8, 5, 8 + (b > 0 ? 0 : -2), 2.5, '#5a3f1a'); rrect(x + 1, y - 8, 5, 8 + (b > 0 ? -2 : 0), 2.5, '#5a3f1a');
  rrect(x - 7.5, y - 22 + b, 15, 15, 6, F ? '#fff' : '#b88a4a', F ? '#fff' : '#7a5a2a');
  ell(x - 10, y - 28 + b, 5, 2.4, F ? '#fff' : '#8ed04a', -0.3); ell(x + 10, y - 28 + b, 5, 2.4, F ? '#fff' : '#8ed04a', 0.3);
  gell(x, y - 28 + b, 8, 7.5, F ? '#fff' : '#b8ec78', F ? '#fff' : '#5fa52c');
  if (!F) { circ(x - 3, y - 29 + b, 1.8, '#d22'); circ(x + 3, y - 29 + b, 1.8, '#d22'); line(x - 3, y - 24.5 + b, x + 3, y - 24.5 + b, 1.2, '#2a3a14'); }
  if (aim) { line(x + fx * 8, y - 14, x + fx * 8, y - 36, 2.4, '#6b4423'); circ(x + fx * 8, y - 39, 4, '#9a9a9a'); }
  else if (s.sub === 'stab') {
    // wind-up: club goes up and back (with a shiver), then it swings down in an arc with a trail
    const u = s.st || 0, hx = x + fx * 6, hy = y - 17;
    let ang; if (u < 0.65) { const k = u / 0.65; ang = -Math.PI / 2 - fx * (0.2 + k * 0.9); } else { const k = (u - 0.65) / 0.35; ang = -Math.PI / 2 - fx * 1.1 + fx * k * 2.7; if (k > 0.05 && k < 1) { for (let i = 1; i <= 5; i++) { const aa = ang - fx * i * 0.22; ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 - i * 0.09) + ')'; ctx.lineWidth = (5 - i * 0.7) * Z; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sx(hx + Math.cos(aa) * 14), sy(hy + Math.sin(aa) * 14)); ctx.lineTo(sx(hx + Math.cos(aa) * 27), sy(hy + Math.sin(aa) * 27)); ctx.stroke(); } } }
    const shv = u < 0.65 ? Math.sin(u * 90) * 0.8 : 0, ex = hx + Math.cos(ang) * 22 + shv, ey = hy + Math.sin(ang) * 22;
    line(hx, hy, ex, ey, 3, '#6b4423'); circ(ex, ey, 5, '#8a5a2b'); if (u < 0.65) { ctx.fillStyle = 'rgba(255,60,40,' + (0.2 + 0.5 * u) + ')'; ctx.beginPath(); ctx.arc(sx(x), sy(y - 14), (20 + u * 10) * Z, 0, 6.2832); ctx.fill(); }
  } else line(x + fx * 9, y - 10, x + fx * 9, y - 22, 2.4, '#6b4423');
};
SPR.boar = (x, y, s) => {
  const F = s.f, fx = s.fx || 1, sub = s.sub, sh = sub === 'wind' ? (Math.random() - 0.5) * 3 : 0, run = sub === 'charge' ? Math.sin(Date.now() / 50) * 2.4 : (s.moving ? Math.sin(Date.now() / 120) * 1.4 : 0);
  const W = sub === 'wind', B0 = F ? '#fff' : (W ? '#e89a68' : '#b98a62'), B1 = F ? '#fff' : (W ? '#8a4a2a' : '#5e3b22'), MANE = F ? '#fff' : '#3d2616';
  shad(x, y, 19, 5.5);
  // legs with hooves
  for (const lx of [-11, -5, 4, 10]) { const ly = (lx > 0 ? run : -run * 0.6); rrect(x + lx - 2.3 + sh, y - 9 + ly, 4.6, 9, 2, F ? '#fff' : '#4a3020'); rrect(x + lx - 2.3 + sh, y - 2.2 + ly, 4.6, 2.4, 1, F ? '#fff' : '#1e140c'); }
  // tail
  line(x - fx * 15 + sh, y - 18, x - fx * 20 + sh, y - 24 + run * 0.4, 2, MANE); circ(x - fx * 20.5 + sh, y - 24.5 + run * 0.4, 1.8, MANE);
  // body + bristle mane along the back
  gell(x + sh, y - 15, 17, 11, B0, B1);
  if (!F) { for (let i = -3; i <= 3; i++) poly([[x + i * 4.2 - 2.2 + sh, y - 24.5 + Math.abs(i) * 0.6], [x + i * 4.2 + sh, y - 29.5 + Math.abs(i) * 0.9], [x + i * 4.2 + 2.2 + sh, y - 24.5 + Math.abs(i) * 0.6]], MANE); ell(x - fx * 3 + sh, y - 11, 9, 4.4, 'rgba(255,225,190,0.28)'); }
  // head
  const hx = x + fx * 15 + sh, hy = y - 14;
  gell(hx, hy, 9, 8, B0, B1);
  ell(hx - fx * 2.5, hy - 8.4, 3.4, 4.6, F ? '#fff' : '#7a4a2e', fx * 0.5);
  ell(hx + fx * 7.5, hy + 2.2, 5.6, 4.4, F ? '#fff' : '#e3a9a4');
  if (!F) { circ(hx + fx * 10, hy + 1.2, 1.1, '#6a2e2e'); circ(hx + fx * 10, hy + 4, 1.1, '#6a2e2e'); circ(hx + fx * 2, hy - 2.4, 1.9, '#2a1a14'); circ(hx + fx * 2.5, hy - 2.9, 0.7, '#fff');
    poly([[hx + fx * 6, hy + 4.4], [hx + fx * 12, hy - 1.4], [hx + fx * 8.4, hy + 6.4]], '#fbf4e2', '#8a7a60'); }
  if (sub === 'stun') { circ(x - 8, y - 36, 2.4, '#ffd24a'); circ(x + 6, y - 38, 2.4, '#ffd24a'); circ(x, y - 33, 2.4, '#ffd24a'); }
};
SPR.brute = (x, y, s) => {
  const F = s.f, sub = s.sub, up = sub === 'wind' ? 14 : 0, b = Math.sin((s.ph || 0) + Date.now() / 220) * 1.1;
  shad(x, y, 21, 6);
  rrect(x - 12, y - 10, 9, 10, 4, '#6a3030'); rrect(x + 3, y - 10, 9, 10, 4, '#6a3030');
  rrect(x - 16, y - 33 + b, 32, 26, 12, F ? '#fff' : '#e07a70', F ? '#fff' : '#8a3a3a');
  line(x - 22, y - 26 - up * 0.6, x - 22, y - 10, 8, F ? '#fff' : '#a54646'); line(x + 22, y - 26 - up * 0.6, x + 22, y - 10, 8, F ? '#fff' : '#a54646');
  if (up) circ(x - 23, y - 38 - up * 0.6, 7, F ? '#fff' : '#b8b8c0');
  gell(x, y - 42 + b, 10.5, 9.5, F ? '#fff' : '#e8908a', F ? '#fff' : '#9a4040');
  if (!F) { ell(x - 10, y - 51 + b, 2.6, 5.5, '#f4efe0', -0.3); ell(x + 10, y - 51 + b, 2.6, 5.5, '#f4efe0', 0.3); circ(x - 4, y - 43 + b, 2.2, '#ffd24a'); circ(x + 4, y - 43 + b, 2.2, '#ffd24a'); rrect(x - 5, y - 37 + b, 10, 3, 1.5, '#3a1010'); }
};
const BTH = [   // boss colours: body light, body dark, windup light, windup dark
  ['#d8a6ff', '#7a36b4', '#ff9a8a', '#c02a2a'], ['#d9c8b0', '#6a5848', '#ffb070', '#b04a1a'],
  ['#a8e890', '#2f7a3a', '#ffe08a', '#b07a1a'], ['#ff9a7a', '#a02a2a', '#ffd0a0', '#e03a1a']
];
SPR.boss = (x, y, s) => {
  const th = s.theme | 0, C = BTH[th] || BTH[0], F = s.f, wind = s.sub === 'wind' && Math.floor(Date.now() / 80) % 2 === 0, b = Math.abs(Math.sin(Date.now() / 300)) * 3;
  shad(x, y, 36, 9, 0.35);
  if (th === 1 && !F) { gell(x - 33, y - 16 - b * 0.5, 11, 10, C[0], C[1]); gell(x + 33, y - 16 - b * 0.5, 11, 10, C[0], C[1]); }
  gell(x, y - 26 - b, 30, 27 + b * 0.5, F ? '#fff' : (wind ? C[2] : C[0]), F ? '#fff' : (wind ? C[3] : C[1]));
  if (!F) {
    ell(x - 12, y - 42 - b, 9, 4, 'rgba(255,255,255,0.5)', -0.4);
    const ec = th === 1 ? '#ff9a2a' : th === 2 ? '#ffe040' : th === 3 ? '#fff0a0' : '#14091e';
    circ(x - 11, y - 28 - b, 5.5, '#14091e'); circ(x + 11, y - 28 - b, 5.5, '#14091e');
    if (th === 0) { circ(x - 9.5, y - 30 - b, 1.8, '#fff'); circ(x + 12.5, y - 30 - b, 1.8, '#fff'); } else { circ(x - 11, y - 28 - b, 3, ec); circ(x + 11, y - 28 - b, 3, ec); }
    ctx.strokeStyle = '#2a0e3a'; ctx.lineWidth = Math.max(1, 2.4 * Z); ctx.beginPath(); ctx.arc(sx(x), sy(y - 18 - b), 9 * Z, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    if (th === 0) { poly([[x - 16, y - 50 - b], [x - 14, y - 64 - b], [x - 7, y - 56 - b], [x, y - 68 - b], [x + 7, y - 56 - b], [x + 14, y - 64 - b], [x + 16, y - 50 - b]], '#ffd24a'); circ(x, y - 58 - b, 2, '#e0443f'); }
    else if (th === 1) { poly([[x - 18, y - 48 - b], [x - 12, y - 66 - b], [x - 5, y - 50 - b]], '#8a8f98'); poly([[x - 6, y - 52 - b], [x, y - 72 - b], [x + 7, y - 52 - b]], '#aab0bc'); poly([[x + 5, y - 50 - b], [x + 12, y - 64 - b], [x + 18, y - 48 - b]], '#8a8f98'); line(x - 10, y - 36 - b, x - 4, y - 24 - b, 1.6, 'rgba(40,30,20,0.5)'); line(x + 8, y - 38 - b, x + 13, y - 30 - b, 1.6, 'rgba(40,30,20,0.5)'); }
    else if (th === 2) { for (let k = -2; k <= 2; k++) { line(x + k * 7, y - 50 - b, x + k * 9, y - 66 - b - Math.abs(k) * -2, 2, '#4a8a3a'); } circ(x, y - 66 - b, 4, '#ff9ac8'); circ(x - 14, y - 60 - b, 3, '#ffd0e8'); circ(x + 14, y - 60 - b, 3, '#ffd0e8'); ell(x - 18, y - 6, 4, 6, 'rgba(120,200,120,0.6)'); }
    else { gell(x, y - 54 - b, 19, 11, '#8a909c', '#3a3d4a'); poly([[x - 4, y - 62 - b], [x, y - 80 - b], [x + 5, y - 62 - b]], '#d6403f'); poly([[x - 20, y - 52 - b], [x - 30, y - 70 - b], [x - 12, y - 56 - b]], '#e8e0c8'); poly([[x + 20, y - 52 - b], [x + 30, y - 70 - b], [x + 12, y - 56 - b]], '#e8e0c8'); }
  }
};
// ---- base and camps
SPR.campfire = (x, y, s) => {
  const f = s.fl || 1; shad(x, y, 20, 6);
  line(x - 11, y - 3, x + 9, y - 7, 5, '#5b3a1a'); line(x + 11, y - 3, x - 9, y - 7, 5, '#6b4a2a'); for (let i = 0; i < 6; i++) circ(x - 14 + i * 5.6, y + 1, 3.2, '#9a9aa4');
  ctx.save(); ctx.translate(sx(x), sy(y - 8)); const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 34 * Z * f); gr.addColorStop(0, 'rgba(255,170,60,0.35)'); gr.addColorStop(1, 'rgba(255,170,60,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 34 * Z * f, 0, 6.2832); ctx.fill(); ctx.restore();
  gell(x, y - 8 - 8 * f, 8, 11 * f, '#ffd34a', '#ff7a1c'); gell(x, y - 8 - 6 * f, 4.5, 7 * f, '#fff6c0', '#ffc13a');
};
SPR.tent = (x, y, s) => {
  const e = s.enemy, c = e ? ['#e07a7a', '#9a3a3a'] : ['#efe0b0', '#b7a47a']; shad(x, y, 36, 7);
  poly([[x - 34, y - 2], [x, y - 44], [x + 34, y - 2]], c[1]); poly([[x - 30, y - 3], [x, y - 40], [x + 30, y - 3]], c[0]);
  poly([[x - 10, y - 3], [x, y - 24], [x + 10, y - 3]], '#3a2a14'); line(x, y - 44, x, y - 52, 2, '#5b3a1a');
  if (e) { circ(x, y - 34, 4, '#f4efe0'); circ(x - 1.5, y - 34.5, 1, '#222'); circ(x + 1.5, y - 34.5, 1, '#222'); poly([[x + 1, y - 52], [x + 14, y - 49], [x + 1, y - 45]], '#d33'); }
};
SPR.banner = (x, y) => { line(x, y, x, y - 50, 3, '#6b4423'); poly([[x, y - 50], [x + 22, y - 45], [x + 17, y - 39], [x + 22, y - 33], [x, y - 36]], '#c0443f'); circ(x + 9, y - 42, 3, '#f4efe0'); };
SPR.board = (x, y) => {
  shad(x, y, 24, 5); line(x - 15, y, x - 15, y - 42, 5, '#6b4423'); line(x + 15, y, x + 15, y - 42, 5, '#6b4423');
  rrect(x - 24, y - 48, 48, 30, 6, '#c08a4c', '#8a5a2b'); rrect(x - 19, y - 44, 13, 13, 2, '#fbf3d8'); rrect(x - 3, y - 42, 12, 15, 2, '#fbf3d8'); rrect(x + 11, y - 43, 9, 11, 2, '#efe2b0'); rrect(x - 12, y - 29, 12, 8, 2, '#efe2b0');
  circ(x - 12.5, y - 42, 1.6, '#d6403f'); circ(x + 3, y - 40, 1.6, '#d6403f');
};
SPR.crates = (x, y) => { shad(x, y, 24, 5); rrect(x - 18, y - 17, 17, 17, 3, '#c08a4c', '#8a5a2b'); rrect(x, y - 12, 15, 12, 3, '#b07a3c', '#7a4f22'); rrect(x - 12, y - 27, 13, 11, 3, '#cf9a5a', '#946029'); };
SPR.bench = (x, y) => {
  shad(x, y, 28, 6); rrect(x - 22, y - 15, 5, 15, 2, '#6b4423'); rrect(x + 17, y - 15, 5, 15, 2, '#6b4423'); rrect(x - 26, y - 24, 52, 10, 4, '#d9a468', '#a8763c');
  line(x - 14, y - 26, x - 14, y - 40, 3, '#6b4423'); gell(x - 14, y - 41, 7, 4.5, '#e4e8f0', '#8a909c'); line(x + 8, y - 26, x + 8, y - 36, 3, '#6b4423'); rrect(x + 3, y - 40, 11, 6, 2, '#aeb6c4', '#6c7380'); circ(x - 1, y - 28, 2.6, '#f1e8d0');
};
SPR.chest = (x, y) => {
  shad(x, y, 24, 5); rrect(x - 17, y - 20, 34, 20, 6, '#b8844c', '#7a5028'); rrect(x - 17, y - 30, 34, 13, 7, '#d09a5c', '#946029'); rrect(x - 17, y - 16, 34, 3.5, 1.5, '#4a4e5c'); rrect(x - 4.5, y - 20, 9, 10, 3, '#ffe27a', '#d9a62a'); circ(x, y - 15.5, 1.5, '#7a5a10');
};
SPR.shrine = (x, y) => {
  const g = 0.5 + 0.5 * Math.sin(Date.now() / 400), bob = Math.sin(Date.now() / 500) * 2; shad(x, y, 26, 6);
  ctx.save(); ctx.translate(sx(x), sy(y - 34)); const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 34 * Z); gr.addColorStop(0, 'rgba(120,240,230,' + (0.35 + g * 0.25) + ')'); gr.addColorStop(1, 'rgba(120,240,230,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 34 * Z, 0, 6.2832); ctx.fill(); ctx.restore();
  gell(x, y - 8, 22, 9, '#d8dde8', '#7c8391'); gell(x, y - 14, 15, 7, '#e8ecf4', '#9aa1b0');
  gell(x, y - 36 + bob, 7.5, 11, '#ffffff', '#5fd6cc'); circ(x - 2, y - 40 + bob, 2, 'rgba(255,255,255,0.9)');
};
SPR.wreck = (x, y) => {
  shad(x, y, 64, 9, 0.28);
  poly([[x - 60, y - 22], [x + 56, y - 20], [x + 46, y - 2], [x - 50, y - 2]], '#6b4423'); poly([[x - 56, y - 20], [x + 52, y - 18], [x + 47, y - 12], [x - 54, y - 14]], '#8a5a2b');
  for (let i = 0; i < 6; i++) line(x - 44 + i * 18, y - 18, x - 46 + i * 18, y - 3, 1.4, 'rgba(40,20,5,0.5)');
  line(x - 20, y - 20, x - 22, y - 50, 4, '#6b4423'); poly([[x - 20, y - 48], [x + 6, y - 44], [x - 2, y - 28], [x - 20, y - 30]], '#f2e8cc'); line(x - 20, y - 44, x + 4, y - 40, 1, '#cbbd98');
};
SPR.post = (x, y) => { line(x, y, x, y - 17, 5, '#8a6a38'); };
SPR.cave = (x, y, s) => {
  const g = 0.5 + 0.5 * Math.sin(Date.now() / 300), hid = s.hid, EC = ['255,60,60', '255,160,60', '120,230,120', '255,230,100'][s.th | 0];
  shad(x, y, hid ? 44 : 58, 8, 0.3);
  const sc = hid ? 0.78 : 1;
  gell(x, y - 30 * sc, 56 * sc, 48 * sc, hid ? '#8a9a88' : '#9aa1b8', hid ? '#4a5a48' : '#4a4f66'); gell(x - 30 * sc, y - 12, 18 * sc, 14 * sc, '#aab0c4', '#575c74'); gell(x + 32 * sc, y - 12, 18 * sc, 14 * sc, '#aab0c4', '#575c74');
  ctx.fillStyle = '#07080c'; ctx.beginPath(); ctx.moveTo(sx(x - 24 * sc), sy(y)); ctx.lineTo(sx(x - 24 * sc), sy(y - 28 * sc)); ctx.quadraticCurveTo(sx(x), sy(y - 66 * sc), sx(x + 24 * sc), sy(y - 28 * sc)); ctx.lineTo(sx(x + 24 * sc), sy(y)); ctx.closePath(); ctx.fill();
  if (hid) { for (let k = -2; k <= 2; k++) line(x + k * 9, y - 52, x + k * 10, y - 36 - Math.abs(k) * 2, 2, '#4aa04a'); circ(x - 16, y - 46, 3, '#ffb0d0'); circ(x + 18, y - 44, 3, '#ffe27a'); circ(x - 4, y - 14, 1.6, 'rgba(255,255,255,' + (0.3 + g * 0.7) + ')'); circ(x + 8, y - 20, 1.3, 'rgba(255,255,255,' + (0.3 + (1 - g) * 0.7) + ')'); }
  else { circ(x - 7, y - 30, 3.2, 'rgba(' + EC + ',' + (0.45 + g * 0.55) + ')'); circ(x + 7, y - 30, 3.2, 'rgba(' + EC + ',' + (0.45 + g * 0.55) + ')'); }
};
SPR.gate = (x, y, s) => {            // the World Gate: four sockets, one for every boss part
  const g = 0.5 + 0.5 * Math.sin(Date.now() / 400), n = s.n | 0, open = s.open; shad(x, y, 70, 9, 0.3);
  rrect(x - 66, y - 70, 24, 70, 6, '#b8bdcc', '#6a7088'); rrect(x + 42, y - 70, 24, 70, 6, '#b8bdcc', '#6a7088');
  ctx.strokeStyle = '#8a90a8'; ctx.lineWidth = Math.max(2, 22 * Z); ctx.lineCap = 'butt'; ctx.beginPath(); ctx.arc(sx(x), sy(y - 62), 48 * Z, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = open ? 'rgba(180,240,255,' + (0.55 + g * 0.3) + ')' : '#0a0b12'; ctx.beginPath(); ctx.moveTo(sx(x - 42), sy(y)); ctx.lineTo(sx(x - 42), sy(y - 62)); ctx.arc(sx(x), sy(y - 62), 42 * Z, Math.PI, 0); ctx.lineTo(sx(x + 42), sy(y)); ctx.closePath(); ctx.fill();
  const col = ['#d8a6ff', '#ffb070', '#a8e890', '#ff9a7a'];
  for (let k = 0; k < 4; k++) { const a = Math.PI + (k + 0.5) * Math.PI / 4, px = x + Math.cos(a) * 48, py = y - 62 + Math.sin(a) * 48, on = (s.parts || [])[k]; circ(px, py, 7, '#3a3d4a'); circ(px, py, 5.4, on ? col[k] : '#14151c'); if (on) circ(px, py, 9 + g * 3, 'rgba(255,255,255,0.18)'); }
};
SPR.treasure = (x, y, s) => {
  const b = Math.sin(Date.now() / 300) * 2; shad(x, y, 24, 5);
  ctx.save(); ctx.translate(sx(x), sy(y - 20)); const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 40 * Z); gr.addColorStop(0, 'rgba(255,220,100,0.45)'); gr.addColorStop(1, 'rgba(255,220,100,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 40 * Z, 0, 6.2832); ctx.fill(); ctx.restore();
  rrect(x - 18, y - 20, 36, 20, 6, '#e0a040', '#8a5a18'); rrect(x - 18, y - 32, 36, 14, 8, '#f2c260', '#a8701c'); rrect(x - 18, y - 17, 36, 3.5, 1.5, '#6a4a1a'); rrect(x - 4.5, y - 21, 9, 10, 3, '#fff2a8', '#d9a62a');
  circ(x - 8, y - 38 + b, 2, '#fff'); circ(x + 10, y - 36 - b, 1.5, '#fff');
};
SPR.buildspot = (x, y, s) => {       // a glowing outline where something can be built
  const g = 0.5 + 0.5 * Math.sin(Date.now() / 350);
  ctx.save(); ctx.setLineDash([6 * Z, 5 * Z]); ctx.strokeStyle = 'rgba(255,240,170,' + (0.55 + g * 0.4) + ')'; ctx.lineWidth = Math.max(1.5, 2 * Z); ctx.beginPath(); ctx.ellipse(sx(x), sy(y - 3), 30 * Z, 11 * Z, 0, 0, 6.2832); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(sx(x), sy(y - 3)); const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 36 * Z); gr.addColorStop(0, 'rgba(255,240,170,' + (0.18 + g * 0.18) + ')'); gr.addColorStop(1, 'rgba(255,240,170,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 36 * Z, 0, 6.2832); ctx.fill(); ctx.restore();
};
SPR.crystal = (x, y, s) => {
  const t = Date.now() / 300, g = s.lit ? 1 : 0.55 + 0.35 * Math.sin(t);
  ctx.save(); ctx.translate(sx(x), sy(y - 16)); const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 30 * Z); gr.addColorStop(0, s.lit ? 'rgba(140,255,170,0.55)' : 'rgba(120,200,255,' + (0.35 + g * 0.3) + ')'); gr.addColorStop(1, 'rgba(120,200,255,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 30 * Z, 0, 6.2832); ctx.fill(); ctx.restore();
  shad(x, y, 12, 4); gell(x, y - 4, 10, 4, '#8a90a0', '#4a4e5c'); poly([[x - 7, y - 6], [x, y - 34], [x + 7, y - 6]], s.lit ? '#7be6a0' : '#7fc8ff'); poly([[x - 3, y - 8], [x, y - 30], [x + 1, y - 8]], 'rgba(255,255,255,0.55)');
};
SPR.brazier = (x, y, s) => {
  shad(x, y, 13, 4); rrect(x - 6, y - 16, 12, 16, 3, '#9aa1b0', '#5a5f70'); gell(x, y - 18, 11, 5, '#7c8391', '#3a3d4a');
  if (s.lit) { const f = 1 + Math.sin(Date.now() / 110 + x) * 0.25; ctx.save(); ctx.translate(sx(x), sy(y - 26)); const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 30 * Z); gr.addColorStop(0, 'rgba(255,190,80,0.5)'); gr.addColorStop(1, 'rgba(255,190,80,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 30 * Z, 0, 6.2832); ctx.fill(); ctx.restore(); gell(x, y - 26 - 3 * f, 6, 9 * f, '#ffe27a', '#ff8a1c'); }
  else { gell(x, y - 19, 7, 2.5, '#4a4e5c', '#2a2d38'); }
};
SPR.key = (x, y, s) => { const b = Math.sin((s.t || 0) / 250) * 2; shad(x, y, 7, 2.5, 0.25); circ(x - 4, y - 14 + b, 4.4, '#ffd36a'); circ(x - 4, y - 14 + b, 1.8, '#a8782a'); line(x - 1, y - 14 + b, x + 8, y - 14 + b, 2.4, '#ffd36a'); line(x + 6, y - 14 + b, x + 6, y - 10 + b, 2, '#ffd36a'); line(x + 3, y - 14 + b, x + 3, y - 11 + b, 2, '#ffd36a'); };
SPR.torch = (x, y) => { const f = 1 + Math.sin(Date.now() / 120) * 0.25; line(x, y, x, y - 14, 4, '#6b4423'); gell(x, y - 18 - 4 * f, 5, 7 * f, '#ffe27a', '#ff8a1c'); };
// ---------------------------------------------------------------- sprite sheets (web/gfx/, made in tools/studio)
// GFX (web/gfx/gfx.js) says how each sheet is cut. A sprite with a loaded sheet is drawn from it,
// anything else still falls back to the code-drawn SPR.* below, so the art can be swapped one piece at a time.
const GFXI = {};
(function gfxLoad() {
  if (typeof GFX === 'undefined') return;
  for (const k in GFX) {
    const g = GFX[k], im = new Image();
    im.onload = () => { GFXI[k] = { im, white: null }; };
    im.src = (window.GFX_DATA && window.GFX_DATA[g.src]) || (g.src + '?v=' + (g.v || 1));
  }
})();
function gfxWhite(e) {                                   // white silhouette of a sheet, for the hit flash
  if (!e.white) { const c = document.createElement('canvas'); c.width = e.im.width; c.height = e.im.height; const g = c.getContext('2d'); g.drawImage(e.im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); e.white = c; }
  return e.white;
}
const GFX_MIRROR = { l: 'r', dl: 'dr', ul: 'ur' };
function gfxDraw(name, x, y, s) {
  const g = typeof GFX !== 'undefined' && GFX[name], e = GFXI[name];
  if (!g || !e) return false;
  let row = 0, col = 0, flip = false, d = s.dir || ((s.fx || 1) < 0 ? 'l' : 'r');
  if (g.dirs) { if (g.dirs.indexOf(d) < 0 && GFX_MIRROR[d]) { flip = true; d = GFX_MIRROR[d]; } row = Math.max(0, g.dirs.indexOf(d)); }
  else if (g.flip && (s.fx || 1) < 0) flip = true;
  const A = g.anims || {};
  let an = null, t = 0;
  if (s.roll != null && A.roll) { an = A.roll; t = s.roll; }
  else if (s.moving && A.walk) { an = A.walk; t = (((s.walk || 0) / 6.2832) % 1 + 1) % 1; }
  else if (A.idle) { an = A.idle; t = (Date.now() / 1000 * (an.fps || 2) / an.cols.length) % 1; }
  if (an) { col = an.cols[Math.min(an.cols.length - 1, Math.floor(t * an.cols.length))]; if (an.row != null) { row = an.row; flip = false; } }
  else if (g.variants) col = (s.v | 0) % g.variants;
  const sc = g.scale || 1;
  if (g.shadow) shad(x, y, g.shadow[0], g.shadow[1]);
  const x0 = sx(x - g.ax * sc), y0 = sy(y - g.ay * sc), dw = g.fw * sc * Z, dh = g.fh * sc * Z;
  ctx.save();
  if (flip) { ctx.translate(sx(x) * 2, 0); ctx.scale(-1, 1); }
  ctx.drawImage(s.f ? gfxWhite(e) : e.im, col * g.fw, row * g.fh, g.fw, g.fh, x0, y0, dw, dh);
  ctx.restore();
  // a held tool or weapon (still code-drawn) in the hand
  if (g.hand && s.held && s.roll == null) {
    const hp = g.hand[d] || [8, -12], hx = x + (flip ? -hp[0] : hp[0]), hy = y + hp[1], dir = s.dir || d;
    const idle = { d: -1.15, u: Math.PI + 1.15, r: -1.2, l: Math.PI + 1.2, dr: -1.2, dl: Math.PI + 1.2, ur: -1.35, ul: Math.PI + 1.35 }[dir];
    let ang = idle, ox = 0, oy = 0;
    if (s.sm === 'chop') { const sg = Math.cos(s.sa) >= 0 ? 1 : -1, u = Math.min(1, s.su / 0.75), k = u * u, from = s.sa - 1.9 * sg; ang = from + (s.sa - from) * k; ox = Math.cos(s.sa) * 3 * k; oy = Math.sin(s.sa) * 3 * k; }
    else if (s.sm === 'swing') { const sg = Math.cos(s.sa) >= 0 ? 1 : -1; if (s.held === 'bow') ang = s.sa; else ang = s.sa - 1.1 * sg + 2.2 * sg * s.su; }
    const o = OL; OL = 1; try { heldDraw(s.held, hx + ox, hy + oy, ang, s.wl | 0); } finally { OL = o; }
  }
  return true;
}
ART.sprite = function (name, x, y, s) {
  if (gfxDraw(name, x, y, s || {})) return;
  if (sheetDraw(name, x, y, 'spr')) return;
  const f = SPR[name]; if (!f) return;
  const o = OL; OL = 1;
  try { f(x, y, s || {}); } finally { OL = o; }
};

// ---- v8: enemies of the new biomes, the cabin and the guide arrow
SPR.crab = (x, y, s) => {
  const F = s.f, fx = s.fx || 1, w = Math.sin((s.ph || 0) + Date.now() / 90) * (s.moving ? 2 : 0.4), pin = s.sub === 'pinch';
  shad(x, y, 12, 4);
  for (const k of [-1, 1]) for (let i = 0; i < 3; i++) line(x + k * 6, y - 6, x + k * (11 + i * 1.5), y - 1 + (i % 2 ? w : -w) * 0.5, 1.6, F ? '#fff' : '#b23a2a');
  gell(x, y - 8, 11, 7, F ? '#fff' : '#ef6a4a', F ? '#fff' : '#a02a1c');
  const up = pin ? 7 : 0;
  line(x - 8, y - 11, x - 14, y - 16 - up, 2.2, F ? '#fff' : '#d84a34'); circ(x - 15, y - 18 - up, 4, F ? '#fff' : '#ef6a4a', F ? '#fff' : '#a02a1c');
  line(x + 8, y - 11, x + 14, y - 16 - up, 2.2, F ? '#fff' : '#d84a34'); circ(x + 15, y - 18 - up, 4, F ? '#fff' : '#ef6a4a', F ? '#fff' : '#a02a1c');
  if (!F) { line(x - 3, y - 14, x - 3, y - 18, 1.2, '#a02a1c'); line(x + 3, y - 14, x + 3, y - 18, 1.2, '#a02a1c'); circ(x - 3, y - 19, 1.6, '#fff'); circ(x + 3, y - 19, 1.6, '#fff'); circ(x - 3, y - 19, 0.7, '#222'); circ(x + 3, y - 19, 0.7, '#222'); }
};
SPR.golem = (x, y, s) => {
  const F = s.f, up = s.sub === 'wind' ? 16 : 0, sl = s.sub === 'slam' ? 6 : 0, b = Math.sin((s.ph || 0) + Date.now() / 300) * 1;
  shad(x, y, 24, 7);
  rrect(x - 13, y - 12, 10, 12, 4, F ? '#fff' : '#7a7f90', F ? '#fff' : '#454a5c'); rrect(x + 3, y - 12, 10, 12, 4, F ? '#fff' : '#7a7f90', F ? '#fff' : '#454a5c');
  gell(x, y - 28 + b + sl, 19, 16, F ? '#fff' : '#9aa0b4', F ? '#fff' : '#555b70');
  gell(x - 22, y - 26 - up + sl, 8, 11, F ? '#fff' : '#8a90a4', F ? '#fff' : '#4a5066'); gell(x + 22, y - 26 - up + sl, 8, 11, F ? '#fff' : '#8a90a4', F ? '#fff' : '#4a5066');
  gell(x, y - 46 + b + sl, 11, 9, F ? '#fff' : '#aab0c4', F ? '#fff' : '#5a6078');
  if (!F) { rrect(x - 6, y - 48 + b + sl, 4, 3, 1, '#ffb83a'); rrect(x + 2, y - 48 + b + sl, 4, 3, 1, '#ffb83a'); line(x - 8, y - 30, x - 3, y - 22, 1.2, '#454a5c'); line(x + 9, y - 34, x + 4, y - 26, 1.2, '#454a5c'); circ(x + 5, y - 38, 2.5, '#6aa868'); }
};
SPR.bat = (x, y, s) => {
  const F = s.f, fl = Math.sin(Date.now() / 55 + (s.ph || 0)) , wy = fl * 8, hz = 14 + Math.sin(Date.now() / 200 + (s.ph || 0)) * 3;
  shad(x, y, 8, 3, 0.2);
  poly([[x - 3, y - hz], [x - 22, y - hz - 8 - wy], [x - 16, y - hz + 3], [x - 10, y - hz - 2], [x - 6, y - hz + 4]], F ? '#fff' : '#5a4a78');
  poly([[x + 3, y - hz], [x + 22, y - hz - 8 - wy], [x + 16, y - hz + 3], [x + 10, y - hz - 2], [x + 6, y - hz + 4]], F ? '#fff' : '#5a4a78');
  gell(x, y - hz, 6.5, 6.5, F ? '#fff' : '#7a6a9a', F ? '#fff' : '#3a2a58');
  if (!F) { poly([[x - 5, y - hz - 4], [x - 4, y - hz - 11], [x - 1, y - hz - 5]], '#3a2a58'); poly([[x + 5, y - hz - 4], [x + 4, y - hz - 11], [x + 1, y - hz - 5]], '#3a2a58'); circ(x - 2.4, y - hz - 1, 1.5, '#ff5a5a'); circ(x + 2.4, y - hz - 1, 1.5, '#ff5a5a'); line(x - 1.5, y - hz + 3, x - 1, y - hz + 5, 1, '#fff'); line(x + 1.5, y - hz + 3, x + 1, y - hz + 5, 1, '#fff'); }
};
SPR.frog = (x, y, s) => {
  const F = s.f, fx = s.fx || 1, z = s.z || 0, sq = s.sq || 0;
  shad(x, y, 11 - z * 0.1, 4, 0.28 - z * 0.005);
  gell(x, y - 7 - z + sq * 2, 12, 7 - sq * 1.5, F ? '#fff' : '#6cc04a', F ? '#fff' : '#2f7a2a');
  gell(x + fx * 7, y - 11 - z, 6, 5, F ? '#fff' : '#7ad05a', F ? '#fff' : '#2f7a2a');
  ell(x - fx * 9, y - 3 - z, 6, 3, F ? '#fff' : '#58a83c', 0.3 * fx);
  if (!F) { circ(x + fx * 5, y - 15 - z, 2.6, '#fff'); circ(x + fx * 10, y - 15 - z, 2.6, '#fff'); circ(x + fx * 5.6, y - 15 - z, 1.2, '#222'); circ(x + fx * 10.6, y - 15 - z, 1.2, '#222'); ell(x - 2, y - 10 - z, 4, 2, '#b8e8a0', 0); }
};
SPR.snail = (x, y, s) => {
  const F = s.f, fx = s.fx || 1, aim = s.sub === 'aim', b = Math.sin(Date.now() / 260 + (s.ph || 0)) * 0.8;
  shad(x, y, 14, 4, 0.28);
  gell(x - fx * 2, y - 4, 15, 4.5 + b * 0.3, F ? '#fff' : '#c8d68a', F ? '#fff' : '#7f9040');
  gell(x + fx * 11, y - 9 - (aim ? 3 : 0), 5, 6, F ? '#fff' : '#c8d68a', F ? '#fff' : '#7f9040');
  line(x + fx * 10, y - 14, x + fx * 8, y - 22 - b, 1.4, F ? '#fff' : '#7f9040'); line(x + fx * 13, y - 14, x + fx * 15, y - 22 + b, 1.4, F ? '#fff' : '#7f9040');
  circ(x + fx * 8, y - 23 - b, 1.8, '#222'); circ(x + fx * 15, y - 23 + b, 1.8, '#222');
  gell(x - fx * 3, y - 14, 10, 10, F ? '#fff' : '#a56ad8', F ? '#fff' : '#5a2a8a');
  if (!F) { ctx.strokeStyle = '#e0c8ff'; ctx.lineWidth = 1.4 * Z; ctx.beginPath(); ctx.arc(sx(x - fx * 3), sy(y - 14), 5 * Z, 0, 4.6); ctx.stroke(); circ(x - fx * 12, y - 4, 1.8, 'rgba(160,240,100,0.7)'); }
};
SPR.wolf = (x, y, s) => {
  const F = s.f, fx = s.fx || 1, run = s.moving ? Math.sin(Date.now() / 60 + (s.ph || 0)) * 2.5 : 0, lunge = s.sub === 'lunge' ? 3 : 0;
  shad(x, y, 17, 5);
  for (const lx of [-9, -3, 4, 10]) rrect(x + lx - 1.8 + (lx > 0 ? run : -run) * 0.5, y - 9, 3.6, 9, 1.8, F ? '#fff' : '#4a4e58');
  gell(x, y - 15, 15, 8, F ? '#fff' : '#8a909c', F ? '#fff' : '#454a56');
  line(x - fx * 14, y - 16, x - fx * 24, y - 12 - run, 3.4, F ? '#fff' : '#6a707c');
  gell(x + fx * (14 + lunge), y - 19, 7.5, 6.5, F ? '#fff' : '#a0a6b2', F ? '#fff' : '#454a56');
  poly([[x + fx * (11 + lunge), y - 24], [x + fx * (12 + lunge), y - 31], [x + fx * (15 + lunge), y - 25]], F ? '#fff' : '#5a606c');
  if (!F) { gell(x + fx * (20 + lunge), y - 17, 4, 3, '#c8ccd6', '#454a56'); circ(x + fx * (21 + lunge), y - 18, 1, '#111'); circ(x + fx * (15 + lunge), y - 20, 1.3, '#ffd24a'); if (s.sub === 'lunge') line(x + fx * (22 + lunge), y - 15, x + fx * (24 + lunge), y - 13, 1.4, '#fff'); }
};
SPR.archer = (x, y, s) => {
  const F = s.f, fx = s.fx || 1, aim = s.sub === 'aim', b = Math.sin((s.ph || 0) + Date.now() / 140) * (s.moving ? 1.2 : 0.3);
  shad(x, y, 10, 3.6);
  rrect(x - 6, y - 8, 5, 8, 2.5, '#3a3a48'); rrect(x + 1, y - 8, 5, 8, 2.5, '#3a3a48');
  rrect(x - 7.5, y - 23 + b, 15, 16, 6, F ? '#fff' : '#6a4a7a', F ? '#fff' : '#3a2a4a');
  gell(x, y - 28 + b, 7.5, 7, F ? '#fff' : '#d8b890', F ? '#fff' : '#7a5a3a');
  poly([[x - 9, y - 27 + b], [x, y - 40 + b], [x + 9, y - 27 + b], [x, y - 24 + b]], F ? '#fff' : '#4a3560');
  if (!F) { rrect(x - 4, y - 29 + b, 8, 2.4, 1, '#2a1a30'); circ(x - 2, y - 28 + b, 0.9, '#fff'); circ(x + 2, y - 28 + b, 0.9, '#fff'); }
  const bx = x + fx * 11, by = y - 16;
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 2.4 * Z; ctx.beginPath(); ctx.arc(sx(bx - fx * 3), sy(by), 11 * Z, fx > 0 ? -1.2 : Math.PI - 1.2 + 0.0, fx > 0 ? 1.2 : Math.PI + 1.2); ctx.stroke();
  line(bx + fx * (aim ? -9 : -2), by - 10, bx + fx * (aim ? -9 : -2), by + 10, 0.9, '#eee'); if (aim) line(bx - fx * 9, by, bx + fx * 12, by, 1.6, '#d8c090');
};
SPR.cabin = (x, y, s) => {
  const st = s.stage | 0, fl = 1 + Math.sin(Date.now() / 120) * 0.2;      // 0 ruin, 1 repaired, 2 furnished
  shad(x, y, 62, 10, 0.3);
  rrect(x - 52, y - 40, 104, 40, 4, st ? '#a8763c' : '#7a5a3a', st ? '#5b3a1a' : '#4a3a2a');
  for (let i = 0; i < 5; i++) line(x - 52, y - 8 - i * 8, x + 52, y - 8 - i * 8, 1.2, 'rgba(50,25,8,0.35)');
  if (st) { poly([[x - 62, y - 38], [x, y - 82], [x + 62, y - 38]], '#6b3a2a'); poly([[x - 56, y - 40], [x, y - 77], [x + 56, y - 40]], '#b05a40'); for (let i = 0; i < 4; i++) line(x - 46 + i * 6, y - 42 - i * 9, x + 46 - i * 6, y - 42 - i * 9, 1, 'rgba(60,20,10,0.35)'); rrect(x + 22, y - 90, 10, 20, 2, '#8a8f9c'); }
  else { poly([[x - 62, y - 38], [x - 30, y - 70], [x - 8, y - 46], [x - 20, y - 38]], '#6b3a2a'); poly([[x + 62, y - 38], [x + 30, y - 66], [x + 14, y - 40]], '#6b3a2a'); line(x - 8, y - 46, x + 10, y - 62, 4, '#5b3a1a'); for (let i = 0; i < 3; i++) circ(x - 40 + i * 38, y - 4, 5 + i, '#6a7f58'); }
  rrect(x - 11, y - 28, 22, 28, 3, '#3a2410'); circ(x + 6, y - 14, 1.6, '#e0b840');
  rrect(x - 40, y - 30, 16, 14, 2, st ? '#ffe9a8' : '#2a2018', '#4a3a2a'); rrect(x + 24, y - 30, 16, 14, 2, st ? '#ffe9a8' : '#2a2018', '#4a3a2a');
  if (st >= 2) { ctx.globalAlpha = 0.25 * fl; circ(x, y - 14, 30, '#ffd070'); ctx.globalAlpha = 1; }
};
SPR.guide = (x, y, s) => {       // a bouncing arrow above the thing you should go to
  const b = Math.sin(Date.now() / 220) * 4;
  poly([[x - 10, y - 30 + b], [x + 10, y - 30 + b], [x, y - 14 + b]], '#ffd24a'); rrect(x - 4, y - 46 + b, 8, 18, 2, '#ffd24a', '#a8782a');
  poly([[x - 7, y - 29 + b], [x + 7, y - 29 + b], [x, y - 18 + b]], '#ffe98a');
};

// ---- v9: the hedgehog from the Gemini pictures. 5 poses, left is the right pose mirrored. Walking = a little bounce, squash and lean.
ART.hog = {};
if (typeof HOGDATA !== 'undefined') for (const k in HOGDATA) { const im = new Image(); im.src = HOGDATA[k]; ART.hog[k] = im; }
const HOGMAP = { d: ['d', 0], dr: ['dr', 0], dl: ['dr', 1], r: ['r', 0], l: ['r', 1], ur: ['ur', 0], ul: ['ul', 0], u: ['u', 0] };
SPR.player = (x, y, s) => {
  const dir = s.dir || ((s.fx || 1) > 0 ? 'r' : 'l'), m = HOGMAP[dir] || HOGMAP.d, im = ART.hog[m[0]];
  if (!ART.useHogImg || s.roll != null || !im || !im.complete || !im.naturalWidth) { ctx.save(); ctx.translate(sx(x), sy(y)); ctx.scale(1.15, 1.15); ctx.translate(-sx(x), -sy(y)); SPR.playerVec(x, y, s); ctx.restore(); return; }
  const mir = m[1] ? -1 : 1, dh = 58, dw = dh * im.naturalWidth / im.naturalHeight, ph = s.walk || 0;
  const bob = s.moving ? Math.abs(Math.sin(ph)) * 3 : 0, sq = s.moving ? 1 + Math.sin(ph * 2) * 0.035 : 1, lean = s.moving ? Math.sin(ph) * 0.05 : 0;
  let ox = 0, oy = 0;
  if (s.sm === 'swing' && s.su != null) { const k = Math.sin(Math.PI * s.su) * 5; ox = Math.cos(s.sa) * k; oy = Math.sin(s.sa) * k * 0.7; }
  shad(x, y, 13, 4.5);
  ctx.save(); ctx.translate(sx(x + ox), sy(y + 2 - bob + oy)); ctx.rotate(lean); ctx.scale(mir * (2 - sq), sq);
  ctx.drawImage(im, -dw * Z / 2, -dh * Z, dw * Z, dh * Z); ctx.restore();
  const held = s.held;
  if (held === 'axe' || held === 'pick' || held === 'rod' || held === 'bow') {
    const V = { r: [1, 0], dr: [0.71, 0.71], d: [0, 1], dl: [-0.71, 0.71], l: [-1, 0], ul: [-0.71, -0.71], u: [0, -1], ur: [0.71, -0.71] }[dir] || [1, 0];
    const hx = dir === 'd' ? x + 10 : dir === 'u' ? x - 10 : x + (V[0] >= 0 ? 12 : -12), hy = y - 16;
    const idle = { d: -1.15, u: Math.PI + 1.15, r: -1.2, l: Math.PI + 1.2, dr: -1.2, dl: Math.PI + 1.2, ur: -1.35, ul: Math.PI + 1.35 }[dir];
    let ang = idle, hox = 0, hoy = 0;
    if (s.sm === 'chop') { const sg = Math.cos(s.sa) >= 0 ? 1 : -1, u = Math.min(1, s.su / 0.75), e = u * u, from = s.sa - 1.9 * sg; ang = from + (s.sa - from) * e; hox = Math.cos(s.sa) * 3 * e; hoy = Math.sin(s.sa) * 3 * e; }
    else if (s.sm === 'swing') { const sg = Math.cos(s.sa) >= 0 ? 1 : -1; if (held === 'bow') ang = s.sa; else ang = s.sa - 1.1 * sg + 2.2 * sg * s.su; }
    heldDraw(held, hx + hox, hy + hoy, ang, s.wl | 0);
  }
};
