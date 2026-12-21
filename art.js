'use strict';
// =====================================================================
//  ART LAYER – everything that is drawn lives here, separate from game logic.
//  The game only draws through ART.tile(id, tx, ty) and ART.sprite(name, x, y, state).
//
//  Style: cartoon – bold dark outlines, flat colours with one hard shade tone.
//  The art is drawn in tools/studio (http://localhost:8080/tools/studio/) and baked into
//  PNG sprite sheets in web/gfx/. One tile = 32x32 world units, sheets are 4x sharper.
//  Sprites have their feet at the anchor (bottom-centre). Tiles are called tile_<name>.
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

// ---------------------------------------------------------------- the art system
// All the old code-drawn art is gone. The real art comes from the sprite sheets in web/gfx/
// (drawn in tools/studio and baked to PNG). Anything that has no sheet yet is drawn as a plain
// placeholder (flat ground colour, grey labelled box), so the game still works while the art is redone.
const ART = { dtheme: 0 };
const TILE_NAME = { 0: 'meadow', 1: 'forest', 2: 'quarry', 3: 'swamp', 4: 'plateau', 5: 'path', 6: 'water', 7: 'mountain', 8: 'crack', 9: 'gate', 10: 'bridge', 11: 'sand', 20: 'dfloor', 21: 'dwall', 22: 'dexit', 23: 'ddoor' };

// ---- sprite sheets (web/gfx/gfx.js says how each sheet is cut)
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
const HELD_ANG = { d: -1.15, u: Math.PI + 1.15, r: -1.2, l: Math.PI + 1.2, dr: -1.2, dl: Math.PI + 1.2, ur: -1.35, ul: Math.PI + 1.35 };
const ZONEC = new Map();
function zoneOf(x, y) {
  if (typeof zoneAt !== 'function' || typeof M === 'undefined' || !M || (typeof OWD !== 'undefined' && M !== OWD)) return '';
  const tx = Math.floor(x / TS), ty = Math.floor(y / TS), k = tx * 4096 + ty;
  let z = ZONEC.get(k); if (z === undefined) { z = zoneAt(tx, ty) || ''; ZONEC.set(k, z); } return z;
}
function gfxDraw(name, x, y, s) {
  const g = typeof GFX !== 'undefined' && GFX[name], e = GFXI[name];
  if (!g || !e) return false;
  let row = 0, col = 0, flip = false, d = s.dir || ((s.fx || 1) < 0 ? 'l' : 'r');
  if (g.dirs) { if (g.dirs.indexOf(d) < 0 && GFX_MIRROR[d]) { flip = true; d = GFX_MIRROR[d]; } row = Math.max(0, g.dirs.indexOf(d)); }
  else if (g.flip && (s.fx || 1) < 0) flip = true;
  const A = g.anims || {};
  let an = null, t = 0;
  if (s.roll != null && A.roll) { an = A.roll; t = s.roll; }
  else if (s.moving && A.walk) { an = A.walk; t = s.walk != null ? (((s.walk / 6.2832) % 1) + 1) % 1 : (Date.now() / 1000 * (an.fps || 8) / an.cols.length + (s.ph || 0)) % 1; }
  else if (A.idle) { an = A.idle; t = (Date.now() / 1000 * (an.fps || 2) / an.cols.length) % 1; }
  if (an) { col = an.cols[Math.min(an.cols.length - 1, Math.floor(t * an.cols.length))]; if (an.row != null) { row = an.row; flip = false; } }
  else if (g.variants) col = (s.v | 0) % g.variants;
  if (g.subs && s.sub && g.subs[s.sub] != null) { col = g.subs[s.sub]; an = an || 1; }   // attack poses (wind-up, strike, stun)
  if (g.rowBy === 'v') row = s.v | 0;
  if (g.zoneRow && !(g.zoneKeep && g.zoneKeep.includes(row))) { const zr = g.zoneRow[zoneOf(x, y)]; if (zr != null) row = zr; }   // area looks (cacti and red rocks in the highlands)
  if (g.rowBy === 'theme') row = s.theme | 0;                    // the game's variant picks the row (tree kinds, flower colours)
  if (g.pick && !an) col = Math.floor(hash(Math.round(x), Math.round(y)) * g.pick) % g.pick;   // a random look per spot
  if (g.colBy === 'v') col = s.v | 0;
  if (g.tierRow && s.tier != null) row = g.tierRow[s.tier] || 0;   // weapon upgrades
  if (g.rowKey) row = +s[g.rowKey] || 0;                 // a state field picks the row / column (cave theme, open gate, lit brazier)
  if (g.colKey) col = +s[g.colKey] || 0;
  if (g.litAnim && s[g.colKey]) col = g.litAnim[Math.floor(Date.now() / 125) % g.litAnim.length];
  if (g.dim && (s[g.dim[0]] || 0) < g.dim[1]) col = g.dim[2];
  if (g.state) { const k = g.state(s); if (k) { if (k[0] != null) col = k[0]; if (k[1] != null) row = k[1]; } }
  x += s.sh || 0;                                        // shaking when hit
  const sc = g.scale || 1;
  const lift = (s.z || 0) + (s.hop || 0), q = s.sq || 0;   // jumping lifts the body off its shadow; sq squashes it
  if (g.shadow) { const k = 1 / (1 + lift / 30); shad(x, y, g.shadow[0] * k, g.shadow[1] * k); }
  const x0 = sx(x - g.ax * sc), y0 = sy(y - g.ay * sc - lift), dw = g.fw * sc * Z, dh = g.fh * sc * Z;
  ctx.save();
  if (g.rot) {                                          // held items turn around their grip; flipped so they never hang upside down
    const a0 = s.ang || 0; ctx.translate(sx(x), sy(y)); ctx.rotate(a0); if (Math.cos(a0) < 0) ctx.scale(1, -1);
    ctx.drawImage(s.f ? gfxWhite(e) : e.im, col * g.fw, row * g.fh, g.fw, g.fh, -g.ax * sc * Z, -g.ay * sc * Z, dw, dh);
    ctx.restore(); return true;
  }
  if (q) { const fx0 = sx(x), fy0 = sy(y - lift); ctx.translate(fx0, fy0); ctx.scale(1 + 0.22 * q, 1 - 0.22 * q); ctx.translate(-fx0, -fy0); }
  if (flip) { ctx.translate(sx(x) * 2, 0); ctx.scale(-1, 1); }
  ctx.drawImage(s.f ? gfxWhite(e) : e.im, col * g.fw, row * g.fh, g.fw, g.fh, x0, y0, dw, dh);
  ctx.restore();
  if (g.sockets && s.parts) s.parts.forEach((on, i) => on && g.sockets[i] && gfxDraw('gem', x + g.sockets[i][0], y + g.sockets[i][1], { v: i }));
  if (g.sparkle && Math.sin((s.t || Date.now()) / 260 + x) > 0.8) { const k = Math.sin((s.t || Date.now()) / 90 + y) * 0.5 + 0.5; line(x + 5 - 2.5 * k, y - 9, x + 5 + 2.5 * k, y - 9, 1.2, '#ffffff'); line(x + 5, y - 9 - 2.5 * k, x + 5, y - 9 + 2.5 * k, 1.2, '#ffffff'); }
  if (g.hand && !s.held && s.sm === 'swing' && s.roll == null) {   // bare paws: a quick punch towards the target
    const hp = g.hand[d] || [8, -12], k = Math.sin(Math.PI * Math.min(1, s.su * 1.3)), hx = x + (flip ? -hp[0] : hp[0]) * 0.5 + Math.cos(s.sa) * (4 + 12 * k), hy = y + hp[1] + Math.sin(s.sa) * (3 + 9 * k);
    gfxDraw('item_fist', hx, hy, { ang: s.sa });
  }
  if (g.hand && s.held && s.roll == null) {                // what the hero holds – a placeholder until the items get sheets
    const hp = g.hand[d] || [8, -12], hx = x + (flip ? -hp[0] : hp[0]), hy = y + hp[1];
    let ang = HELD_ANG[s.dir || d];
    if (s.sm === 'chop') { const sg = Math.cos(s.sa) >= 0 ? 1 : -1, u = Math.min(1, s.su / 0.75), from = s.sa - 1.9 * sg; ang = from + (s.sa - from) * u * u; }
    else if (s.sm === 'swing') { const sg = Math.cos(s.sa) >= 0 ? 1 : -1; ang = s.held === 'bow' ? s.sa : s.sa - 1.1 * sg + 2.2 * sg * s.su; }
    if (!gfxDraw('item_' + s.held, hx, hy, { ang, tier: s.wl })) line(hx, hy, hx + Math.cos(ang) * 16, hy + Math.sin(ang) * 16, 2.4, '#7a7f8a');
  }
  return true;
}

// ---- placeholders for everything that has no sheet yet: [width, height, colour]
const PH_TILE = { 0: '#a6cf7c', 1: '#6fae5c', 2: '#b9b3a6', 3: '#8a9a5c', 4: '#c4b48a', 5: '#d8c49a', 6: '#5aa8d8', 7: '#6b6560', 8: '#4a4540', 9: '#8a6a40', 10: '#a87a48', 11: '#ecd9a6', 20: '#5a5868', 21: '#2c2b36', 22: '#0c0c10', 23: '#8a6a40' };
const PH = {
  player: [20, 34, '#c98a4b'], tree: [34, 64, '#5f9e4c'], stump: [16, 10, '#9a6a3a'], rock: [26, 20, '#a0a4ae'], iron: [26, 20, '#8a8fa0'], rockdead: [18, 8, '#b0b4bc'],
  crystal: [18, 26, '#9ad8e8'], flower: [8, 10, '#f0a0c0'], mushroom: [10, 10, '#e07a6a'], bush: [26, 18, '#6fbf5c'], tuft: [10, 8, '#6aa04a'], pile: [22, 12, '#c4c8d0'],
  reed: [10, 20, '#8a9a4a'], log: [30, 10, '#a8763c'], lily: [14, 6, '#5aa04a'], stick: [12, 4, '#8a5a2b'], pebble: [8, 6, '#c8ccd4'], shell: [8, 6, '#f6c8c4'], soul: [14, 14, '#bfe8ff'],
  rabbit: [16, 22, '#e8e0d4'], deer: [26, 36, '#c08a52'], slime: [26, 24, '#7fd06a'], goblin: [22, 38, '#7aa84a'], boar: [32, 28, '#8a5a3a'], brute: [36, 56, '#9a6a5a'], boss: [60, 74, '#a05a8a'],
  crab: [26, 22, '#e86a4a'], golem: [44, 60, '#8a90a4'], bat: [30, 16, '#6a5a8a'], frog: [22, 18, '#6cc04a'], snail: [26, 24, '#c89a6a'], wolf: [32, 32, '#8a8a94'], archer: [22, 40, '#a87a4a'],
  campfire: [24, 16, '#e8823a'], tent: [44, 40, '#c8a46a'], banner: [20, 50, '#c0443f'], board: [28, 30, '#a8763c'], crates: [34, 28, '#b07a3c'], bench: [40, 30, '#a8763c'], chest: [28, 22, '#b88a4c'],
  shrine: [30, 40, '#a0a8c0'], wreck: [60, 30, '#8a6a48'], post: [6, 18, '#8a6a38'], cave: [48, 40, '#3a3640'], gate: [64, 72, '#6a6478'], treasure: [26, 20, '#e8c050'], buildspot: [36, 14, 'rgba(255,240,190,0.5)'],
  brazier: [16, 26, '#8a90a0'], key: [14, 10, '#ffd36a'], torch: [6, 20, '#e8a03a'], cabin: [80, 70, '#b08a5a'], guide: [12, 16, '#ffd84a']
};
function placeholder(name, x, y, s) {
  const p = PH[name] || [16, 16, '#c8c8c8'], w = p[0], h = p[1], bob = name === 'guide' ? Math.sin(Date.now() / 200) * 3 - 30 : 0;
  if (name !== 'buildspot' && name !== 'guide') shad(x, y, w * 0.45, Math.max(2, w * 0.14), 0.25);
  ctx.globalAlpha = name === 'soul' ? 0.7 : 1;
  rrect(x - w / 2, y - h + bob, w, h, Math.min(6, w / 3), s.f ? '#ffffff' : p[2]);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = Math.max(1, Z); ctx.beginPath(); rpath(sx(x - w / 2), sy(y - h + bob), w * Z, h * Z, Math.min(6, w / 3) * Z); ctx.stroke();
  ctx.globalAlpha = 1;
  if (Z * h > 18) { ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.font = Math.max(8, Math.round(4 * Z)) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(name, sx(x), sy(y - h / 2 + bob) + 3); }
}

// an icon from a sheet column, in SCREEN pixels (HUD and drops): centred on X,Y and size px wide
ART.icon = function (name, col, X, Y, size) {
  const g = typeof GFX !== 'undefined' && GFX[name], e = GFXI[name]; if (!g || !e || col < 0) return false;
  const k = size / (g.fw * g.scale); ctx.drawImage(e.im, col * g.fw, 0, g.fw, g.fh, X - g.ax * g.scale * k, Y - g.ay * g.scale * k, g.fw * g.scale * k, g.fh * g.scale * k); return true;
};
ART.resIcon = function (k, X, Y, size) { const g = typeof GFX !== 'undefined' && GFX.res; return !!g && ART.icon('res', g.kinds.indexOf(k), X, Y, size * 1.25); };
ART.sprite = function (name, x, y, s) { s = s || {}; if (!gfxDraw(name, x, y, s)) placeholder(name, x, y, s); };
// ---- ground. Each tile: its base picture, then (on water) shore foam, then the borders that higher
// neighbours lay over it, lowest first. Cliffs get a rock face where the ground south of them is open.
const TERR = { 6: ['water', 0], 11: ['sand', 1], 5: ['path', 2], 2: ['quarry', 3], 3: ['swamp', 4], 4: ['plateau', 5], 0: ['meadow', 6], 1: ['forest', 7], 7: ['mountain', 9] };
const EDGE_COL = { N: 0, E: 2, S: 4, W: 6, oNE: 8, oSE: 9, oSW: 10, oNW: 11, iNE: 12, iSE: 13, iSW: 14, iNW: 15 };
const CLIFF_TH = { Forest: 0, Grassland: 0, Beach: 0, Quarry: 1, Highlands: 2, Swamp: 3 };
let ZCACHE = null, ZCACHE_M = null;
function cliffTheme(tx, ty) {
  if (typeof M === 'undefined' || !M || typeof zoneAt !== 'function') return 0;
  if (ZCACHE_M !== M) { ZCACHE = new Map(); ZCACHE_M = M; }
  const k = ty * 4096 + tx; let v = ZCACHE.get(k);
  if (v === undefined) { let y2 = ty; while (y2 < ty + 14 && (tileAt(tx, y2) === 7 || tileAt(tx, y2) === 8)) y2++; v = CLIFF_TH[zoneAt(tx, y2)]; if (v === undefined) v = 1; ZCACHE.set(k, v); }   // a whole cliff column takes the look of the area below it
  return v;
}
function tileImg(name, col, row, x, y) {            // one 32x32 piece from a tile sheet, snapped to whole screen pixels
  const g = typeof GFX !== 'undefined' && GFX[name], e = GFXI[name];
  if (!g || !e) return false;
  const x0 = Math.round(sx(x)), y0 = Math.round(sy(y)), x1 = Math.round(sx(x + TS)), y1 = Math.round(sy(y + TS));
  ctx.drawImage(e.im, col * g.fw, row * g.fh, g.fw, g.fh, x0, y0, x1 - x0, y1 - y0);
  return true;
}
// cliffs: 2 = the last wall tile above open ground (lower face), 1 = the one above it (upper face), 0 = plain top
const isWall = t => t === 7;
function faceKind(tx, ty) { if (!isWall(tAt(tx, ty))) return 0; if (!isWall(tAt(tx, ty + 1))) return 2; if (!isWall(tAt(tx, ty + 2))) return 1; return 0; }
// a closed pass (8) looks like the mountain around it: one rock wall with a crack in it
const crackShut = (tx, ty) => !(typeof gateOpenAt === 'function' && gateOpenAt(tx, ty));
const tAt = (tx, ty) => { const t = typeof tileAt === 'function' ? tileAt(tx, ty) : 0; return t === 8 && crackShut(tx, ty) ? 7 : t; };
const isWet = t => t === 6 || t === 10;
function groundOf(t) { return t === 10 ? 6 : t; }    // a bridge counts as water for its neighbours
function drawEdges(id, tx, ty, x, y) {
  const me = TERR[groundOf(id)], mp = me ? me[1] : -1;
  if (id === 10) return;
  const nb = {}, hi = new Set();
  for (const [k, dx, dy] of [['N', 0, -1], ['S', 0, 1], ['E', 1, 0], ['W', -1, 0], ['NE', 1, -1], ['SE', 1, 1], ['SW', -1, 1], ['NW', -1, -1]]) {
    const t = groundOf(tAt(tx + dx, ty + dy)), d = TERR[t]; nb[k] = t;
    if (d && d[1] > mp) hi.add(t);
  }
  // shore foam on water next to land
  if (id === 6) {
    const land = k => nb[k] !== 6 && nb[k] !== undefined;
    for (const s of ['N', 'E', 'S', 'W']) if (land(s)) tileImg('foam', EDGE_COL[s] + (hash(tx * 3 + s.length, ty) > 0.5 ? 1 : 0), 0, x, y);
    for (const c of ['NE', 'SE', 'SW', 'NW']) { const a = land(c[0]), b = land(c[1]); if (a && b) tileImg('foam', EDGE_COL['i' + c], 0, x, y); else if (!a && !b && land(c)) tileImg('foam', EDGE_COL['o' + c], 0, x, y); }
  }
  const order = [...hi].sort((a, b) => TERR[a][1] - TERR[b][1]);
  for (const t of order) {
    const nm = 'edge_' + TERR[t][0], row = t === 7 ? cliffTheme(tx, ty) : 0, OFF = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0], NE: [1, -1], SE: [1, 1], SW: [-1, 1], NW: [-1, -1] };
    // a cliff only lays its grassy lip over a neighbour from its top, not from beside its rock face
    const is = k => nb[k] === t && (t !== 7 || k === 'S' || k === 'N' || !faceKind(tx + OFF[k][0], ty + OFF[k][1]));
    for (const s of ['N', 'E', 'S', 'W']) if (is(s)) tileImg(nm, EDGE_COL[s] + (hash(tx + s.charCodeAt(0), ty * 3) > 0.5 ? 1 : 0), row, x, y);
    for (const c of ['NE', 'SE', 'SW', 'NW']) { const a = is(c[0]), b = is(c[1]); if (a && b) tileImg(nm, EDGE_COL['i' + c], row, x, y); else if (!a && !b && is(c)) tileImg(nm, EDGE_COL['o' + c], row, x, y); }
  }
}
function drawFace(tx, ty, x, y, th, f) {
  if (!f) return tileImg('tile_mountain', (hash(tx, ty) * 4) | 0, th, x, y);
  const ry = f === 2 ? ty : ty + 1, oL = !isWall(tAt(tx - 1, ry)), oR = !isWall(tAt(tx + 1, ry)), base = f === 2 ? 9 : 4;
  return tileImg('tile_mountain', base + (oL && oR ? 4 : oL ? 2 : oR ? 3 : (hash(tx, ry) > 0.5 ? 1 : 0)), th, x, y);
}
function drawTileGfx(id, tx, ty, x, y) {
  const h = hash(tx, ty), v4 = (h * 4) | 0;
  if (id >= 20) {                                    // dungeon
    const th = ART.dtheme | 0;
    if (id === 20) return tileImg('tile_dungeon', (h * 3) | 0, th, x, y);
    if (id === 21) return tileImg('tile_dungeon', tAt(tx, ty + 1) === 21 ? 3 : 4, th, x, y);
    if (id === 22) return tileImg('tile_dungeon', 5, th, x, y);
    if (id === 23) return tileImg('tile_dungeon', 6, th, x, y);
    return false;
  }
  const shut = id === 7 && typeof tileAt === 'function' && tileAt(tx, ty) === 8;   // ART.tile already turned a closed pass into 7
  if (id === 7) {
    const th = cliffTheme(tx, ty), f = faceKind(tx, ty);
    if (shut && f === 2 && hash(tx * 7, ty) < 0.45) { drawFace(tx, ty, x, y, th, f); return tileImg('tile_crack', 2, th, x, y); }   // the crack in the wall
    return drawFace(tx, ty, x, y, th, f);
  }
  if (id === 8) return tileImg('tile_crack', 1, cliffTheme(tx, ty), x, y);
  if (id === 9) return tileImg('tile_gate', typeof gateOpenAt === 'function' && gateOpenAt(tx, ty) ? 1 : 0, 0, x, y);
  if (id === 6 || id === 10) {
    const fr = Math.floor(Date.now() / 1000 * 1.2 + h * 2) % 2, ok = tileImg('tile_water', h > 0.5 ? 1 : 0, fr, x, y);
    if (id === 10) { const vert = isWet(tAt(tx - 1, ty)) || isWet(tAt(tx + 1, ty)); tileImg('tile_bridge', vert ? 1 : 0, 0, x, y); }
    return ok;
  }
  const d = TERR[id]; if (!d) return false;
  return tileImg('tile_' + d[0], v4, 0, x, y);
}
ART.tile = function (id, tx, ty) {
  const x = tx * TS, y = ty * TS;
  if (id === 8 && crackShut(tx, ty)) id = 7;
  if (!drawTileGfx(id, tx, ty, x, y)) { R(x, y, TS, TS, PH_TILE[id] || '#888'); return; }
  if (id < 20) drawEdges(id, tx, ty, x, y);
};
