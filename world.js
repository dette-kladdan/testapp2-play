'use strict';
// =====================================================================
//  VÄRLDEN – en ö. Kartan byggs av rutor på 32x32. Du börjar på stranden längst
//  ner och tar dig norrut: strand → skog → stenbrott → myr → högland med grottan.
//  Rutornas id:  0 äng, 1 skog, 2 stenbrott, 3 myr, 4 högland, 5 stig,
//  6 vatten, 7 berg, 8 spricka i berget, 9 grind, 10 bro, 11 sand
//  Grotta (egen liten karta): 20 golv, 21 vägg, 22 utgång
// =====================================================================
const MW0 = 168, MH0 = 116;
// The map follows Dette's Paint sketch: the beach with the base in the middle, the forest to the left, the quarry upper left,
// the ritual place on top (always open, the World Gate to the final boss is at its top edge), the highlands upper right, the bog lower right.
const px2t = (px, py) => [Math.round(px / 9.9 + 4), Math.round((py + 100) / 8.1 + 4)];
const BEACH_T = { x: 90, y: 84 }, CABIN_T = { x: 90, y: 84 };
const BEACH_P = { x: 90 * TS + 16, y: 84 * TS + 16 }, CABIN_P = { x: 90 * TS + 16, y: 84 * TS + 16 };
const BASE_T = { x: BEACH_T.x, y: BEACH_T.y }, BASEP = { x: BEACH_P.x, y: BEACH_P.y };
const CAVE_T = { x: 95, y: 29 };
const CAVEP = { x: 95 * TS + 16, y: 29 * TS + 24 };      // the World Gate (needs four boss parts)
const ENTR = [
  { id: 'b0', kind: 'boss', boss: 0, tx: 31, ty: 91, tile: 1, name: "Slime King's Cave" },
  { id: 'b1', kind: 'boss', boss: 1, tx: 34, ty: 35, tile: 2, name: 'Titan Mine' },
  { id: 'b2', kind: 'boss', boss: 2, tx: 150, ty: 100, tile: 3, name: 'Bog Hollow' },
  { id: 'b3', kind: 'boss', boss: 3, tx: 144, ty: 36, tile: 4, name: 'Warlord Keep' },
  { id: 'h0', kind: 'hid', hid: 0, tx: 25, ty: 78, tile: 1, name: 'Hidden Burrow' },
  { id: 'h1', kind: 'hid', hid: 1, tx: 62, ty: 41, tile: 2, name: 'Hidden Mine' },
  { id: 'h2', kind: 'hid', hid: 2, tx: 136, ty: 97, tile: 3, name: 'Hidden Grotto' }
];
for (const e of ENTR) { e.x = e.tx * TS + 16; e.y = e.ty * TS + 24; }
let ZT = null;      // the overworld tiles, used to tell which area a tile is in

// the areas as outlines in the sketch's own pixels. tile = ground type
const REGIONS = [
  { id: 'beach', tile: 11, pts: [[535,440],[560,405],[620,390],[700,400],[850,425],[1030,432],[1110,440],[1150,470],[1160,540],[1165,660],[1150,690],[1100,708],[1000,675],[900,615],[830,590],[760,590],[705,615],[675,675],[655,715],[620,730],[585,725],[555,690],[545,620],[540,500]] },
  { id: 'forest', tile: 1, pts: [[155,470],[165,440],[205,420],[225,360],[205,290],[250,290],[330,310],[400,360],[470,370],[515,380],[535,440],[540,500],[545,620],[555,690],[585,725],[520,722],[470,710],[440,665],[380,645],[240,630],[190,590],[155,520]] },
  { id: 'quarry', tile: 2, pts: [[165,110],[200,65],[270,70],[380,70],[500,75],[580,60],[630,90],[668,150],[670,195],[695,265],[725,320],[728,350],[695,395],[620,395],[560,405],[537,440],[515,380],[470,370],[400,360],[330,310],[250,290],[205,290],[210,235],[190,185],[165,140]] },
  { id: 'ritual', tile: 0, pts: [[580,60],[660,58],[822,78],[990,85],[1035,72],[1190,65],[1195,100],[1230,160],[1228,230],[1190,290],[1100,320],[1065,345],[1040,430],[850,425],[700,400],[728,350],[725,320],[695,265],[670,195],[668,150],[630,90]] },
  { id: 'highland', tile: 4, pts: [[1190,65],[1380,50],[1500,45],[1535,80],[1525,200],[1495,290],[1495,435],[1410,440],[1380,428],[1300,452],[1230,480],[1160,512],[1150,470],[1110,440],[1040,430],[1065,345],[1100,320],[1190,290],[1228,230],[1230,160],[1195,100]] },
  { id: 'bog', tile: 3, pts: [[1160,512],[1230,480],[1300,452],[1380,428],[1410,440],[1495,435],[1520,560],[1550,650],[1520,710],[1440,760],[1300,790],[1210,775],[1175,740],[1170,695],[1150,690],[1160,660],[1165,540]] },
  { id: 'boss', tile: 4, pts: [[735,12],[800,-30],[910,-45],[1010,-30],[1080,15],[1040,72],[990,85],[905,92],[822,78],[740,60]] }
];
// passes between the areas. kind: open | st (needs bench+chest) | pk/ax (tool level)
const PASSES = [
  { px: [857, 425], r: 4.2, k: 'open' },
  { px: [545, 550], r: 3, k: 'st', txt: 'Thick thorns and a fallen trunk block the way into the forest. Something strange is going on up at the ritual place...' },
  { px: [375, 336], r: 3, k: 'pt', n: 0, txt: 'A sealed rock wall. It opens when the Slime King falls.' },
  { px: [598, 398], r: 3, k: 'pt', n: 0, txt: 'A sealed rock wall. It opens when the Slime King falls.' },
  { px: [682, 232], r: 3, k: 'pt', n: 0, txt: 'A sealed rock wall. It opens when the Slime King falls.' },
  { px: [1163, 590], r: 3, k: 'pt', n: 1, txt: 'A barricade of old logs. It falls when the Quarry Titan is beaten.' },
  { px: [1340, 440], r: 3, k: 'pt', n: 2, txt: 'A huge rockfall. It clears when the Bog Mother is beaten.' },
  { px: [1125, 455], r: 3, k: 'pt', n: 2, txt: 'A huge rockfall. It clears when the Bog Mother is beaten.' },
  { px: [1212, 258], r: 3, k: 'pt', n: 2, txt: 'A huge rockfall. It clears when the Bog Mother is beaten.' }
];

function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, s = t => t * t * (3 - 2 * t);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1), u = s(xf), v = s(yf);
  return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
}
const ZN = { 11: 'Beach', 1: 'Forest', 2: 'Quarry', 3: 'Swamp', 4: 'Highlands', 0: 'Grassland' };
function zoneAt(tx, ty) {
  if (!ZT) return 'Beach';
  const at = (x, y) => (x < 0 || y < 0 || x >= MW0 || y >= MH0) ? -1 : ZT[y * MW0 + x];
  for (let r = 0; r <= 4; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const z = ZN[at(tx + dx, ty + dy)]; if (z !== undefined) return z;
  }
  return 'Pass';
}
// what lives where: [comp, name]. They are dropped on random spots inside each area. wild = animals without a camp reward
const ZONE_CAMPS = {
  beach: [[['crab', 'crab'], 'Crab Nest'], [['crab', 'crab', 'crab'], 'Crab Cove'], [['crab', 'crab'], 'Crab Rocks'], [['crab'], '', 1], [['crab'], '', 1]],
  forest: [[['rabbit', 'rabbit'], '', 1], [['rabbit', 'rabbit', 'rabbit'], '', 1], [['slime', 'slime'], 'Slime Den'], [['goblin', 'goblin'], 'Goblin Camp'], [['goblin', 'goblin', 'boar'], 'Forest Camp'], [['boar', 'boar'], 'Boar Hollow'], [['slime', 'slime', 'slime'], 'Slime Pond'], [['boar'], '', 1], [['rabbit', 'rabbit'], '', 1], [['slime'], '', 1, 1], [['goblin'], '', 1, 1], [['boar'], '', 1, 1]],
  quarry: [[['golem', 'golem'], 'Golem Pit'], [['bat', 'bat', 'bat'], 'Bat Cave'], [['golem', 'bat', 'bat'], 'Stone Hollow'], [['golem', 'golem', 'bat'], 'Deep Quarry'], [['bat', 'bat'], 'Bat Roost'], [['bat'], '', 1, 1], [['golem'], '', 1, 1]],
  bog: [[['frog', 'frog', 'frog'], 'Frog Pond'], [['snail', 'snail', 'frog'], 'Snail Bog'], [['snail', 'snail'], 'Poison Pit'], [['frog', 'frog'], 'Lily Pads'], [['frog', 'frog', 'snail'], 'Murky Pool'], [['frog'], '', 1, 1], [['snail'], '', 1, 1]],
  highland: [[['wolf', 'wolf', 'wolf'], 'Wolf Pack'], [['archer', 'archer', 'wolf'], 'Bandit Camp'], [['archer', 'archer'], 'Bandit Lookout'], [['wolf', 'wolf', 'wolf', 'wolf'], 'Wolf Den'], [['archer', 'archer', 'archer', 'wolf'], 'Warlord Guard'], [['wolf'], '', 1, 1]],
  ritual: [[['rabbit', 'rabbit'], '', 1], [['rabbit', 'rabbit', 'rabbit'], '', 1], [['deer', 'deer'], '', 1], [['rabbit', 'rabbit'], '', 1], [['deer'], '', 1], [['deer', 'deer', 'deer'], '', 1], [['rabbit', 'rabbit'], '', 1], [['rabbit'], '', 1, 1], [['deer'], '', 1, 1], [['rabbit', 'rabbit'], '', 1], [['deer', 'deer'], '', 1], [['rabbit'], '', 1]]
};

function buildWorld() {
  const rg = mulberry(20261220), rr2 = (a, b) => a + rg() * (b - a);
  const T = new Uint8Array(MW0 * MH0).fill(6), gates = {}, idx = (x, y) => y * MW0 + x;
  const set = (x, y, v) => { if (x >= 0 && y >= 0 && x < MW0 && y < MH0) T[idx(x, y)] = v; };
  const get = (x, y) => (x < 0 || y < 0 || x >= MW0 || y >= MH0) ? 7 : T[idx(x, y)];
  const rect = (x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, v); };
  const blob = (bx, by, rx, ry, v, seed, wob, only) => {
    for (let y = Math.floor(by - ry - 3); y <= by + ry + 3; y++) for (let x = Math.floor(bx - rx - 3); x <= bx + rx + 3; x++) {
      const nx = (x - bx) / rx, ny = (y - by) / ry, n = (vnoise(x * 0.35 + seed, y * 0.35 + seed) - 0.5) * (wob || 0.6);
      if (nx * nx + ny * ny + n < 1 && (!only || only.includes(get(x, y)))) set(x, y, v);
    }
  };
  const band = (y0, y1) => { for (let y = y0; y <= y1; y++) for (let x = 0; x < MW0; x++) if (get(x, y) !== 6) set(x, y, 7); };
  // ---- the areas from the sketch. Edges are warped with noise so they get bays, points and corners
  const P = REGIONS.map(r => ({ id: r.id, tile: r.tile, pts: r.pts.map(q => px2t(q[0], q[1])) }));
  const inPoly = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b2 = pts[j]; if (((a[1] > y) !== (b2[1] > y)) && (x < (b2[0] - a[0]) * (y - a[1]) / (b2[1] - a[1]) + a[0])) c = !c; } return c; };
  const RG = new Int8Array(MW0 * MH0).fill(-1);
  for (let y = 0; y < MH0; y++) for (let x = 0; x < MW0; x++) {
    const wx = x + (vnoise(x * 0.16 + 3, y * 0.16 + 9) - 0.5) * 5.5 + (vnoise(x * 0.5, y * 0.5) - 0.5) * 1.6, wy = y + (vnoise(x * 0.16 + 40, y * 0.16 + 21) - 0.5) * 5.5 + (vnoise(x * 0.5 + 7, y * 0.5) - 0.5) * 1.6;
    for (let i = 0; i < P.length; i++) if (inPoly(P[i].pts, wx, wy)) { RG[idx(x, y)] = i; break; }
  }
  for (let y = 0; y < MH0; y++) for (let x = 0; x < MW0; x++) { const r = RG[idx(x, y)]; if (r >= 0) T[idx(x, y)] = P[r].tile; }
  // walls (mountain) between two areas, 2-3 tiles thick
  const wall = new Uint8Array(MW0 * MH0);
  for (let y = 1; y < MH0 - 1; y++) for (let x = 1; x < MW0 - 1; x++) {
    const r = RG[idx(x, y)]; if (r < 0) continue;
    for (let dy = -1; dy <= 1 && !wall[idx(x, y)]; dy++) for (let dx = -1; dx <= 1; dx++) { const q = RG[idx(x + dx, y + dy)]; if (q >= 0 && q !== r) { wall[idx(x, y)] = 1; break; } }
  }
  for (let i = 0; i < wall.length; i++) if (wall[i]) T[i] = 7;
  // ponds in the areas
  const pondAt = (id, n, seed, rx, ry) => { const reg = P.findIndex(q => q.id === id); let c = 0; for (let t = 0; t < 400 && c < n; t++) { const x = 3 + Math.floor(rg() * (MW0 - 6)), y = 3 + Math.floor(rg() * (MH0 - 6)); let ok = true; for (let dy = -6; dy <= 6 && ok; dy += 2) for (let dx = -6; dx <= 6; dx += 2) if (RG[idx(Math.min(MW0 - 1, Math.max(0, x + dx)), Math.min(MH0 - 1, Math.max(0, y + dy)))] !== reg) { ok = false; break; } if (ok) { blob(x, y, rx, ry, 6, seed + c * 3, 0.35, [P[reg].tile]); c++; } } };
  pondAt('forest', 4, 7, 3.4, 2.3); pondAt('quarry', 2, 20, 3, 2); pondAt('bog', 5, 30, 3.8, 2.6); pondAt('highland', 2, 40, 2.8, 1.8); pondAt('ritual', 2, 50, 2.6, 1.8); pondAt('beach', 2, 60, 2.8, 1.6);
  // passes: a disc is carved through the wall. open = a path, the others are closed by a gate until you can open it
  const tile9 = { st: 9, ax: 9, pk: 8, pt: 8 };
  for (const ps of PASSES) {
    const [cxp, cyp] = px2t(ps.px[0], ps.px[1]);
    for (let y = cyp - 6; y <= cyp + 6; y++) for (let x = cxp - 6; x <= cxp + 6; x++) {
      const d = Math.hypot(x - cxp, y - cyp); if (d > ps.r || RG[idx(x, y)] < 0 && T[idx(x, y)] === 6) continue;
      if (x < 2 || y < 2 || x >= MW0 - 2 || y >= MH0 - 2) continue;
      if (T[idx(x, y)] === 6) continue;
      if (ps.k === 'open') set(x, y, 5);
      else { set(x, y, tile9[ps.k]); gates[idx(x, y)] = { k: ps.k, n: ps.n || 0, txt: ps.txt }; }
    }
    // a short path leading up to each side of the pass
    if (ps.k !== 'open') for (let y = cyp - 7; y <= cyp + 7; y++) for (let x = cxp - 7; x <= cxp + 7; x++) { const d = Math.hypot(x - cxp, y - cyp); if (d > ps.r && d <= ps.r + 2.2 && T[idx(x, y)] !== 7 && T[idx(x, y)] !== 6 && RG[idx(x, y)] >= 0) set(x, y, 5); }
  }
  // a path from the base to the open pass and on to the World Gate
  const pth = (x0, y0, x1, y1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); for (let a2 = -1; a2 <= 1; a2++) for (let b3 = -1; b3 <= 1; b3++) { const q = T[idx(x + a2, y + b3)]; if (q !== 6 && q !== 7 && q !== 8 && q !== 9 && (a2 === 0 || b3 === 0)) set(x + a2, y + b3, 5); } } };
  { const [ox, oy] = px2t(857, 425); pth(BEACH_T.x, BEACH_T.y - 4, ox, oy + 2); pth(ox, oy - 2, CAVE_T.x, CAVE_T.y + 3); }
  // the World Gate stands in the opening at the top of the ritual place
  { const w0 = T[idx(CAVE_T.x, CAVE_T.y)]; for (let x = CAVE_T.x - 4; x <= CAVE_T.x + 4; x++) { set(x, CAVE_T.y - 2, 7); } }
  // kantskydd
  rect(0, 0, MW0 - 1, 1, 6); rect(0, 0, 1, MH0 - 1, 6); rect(MW0 - 2, 0, MW0 - 1, MH0 - 1, 6); rect(0, MH0 - 2, MW0 - 1, MH0 - 1, 6);
  ZT = T;

  // ---- var får det stå saker?
  const noObj = new Uint8Array(MW0 * MH0), noDeco = new Uint8Array(MW0 * MH0);
  const mark = (arr, x0, y0, r) => { for (let y = Math.floor(y0 - r); y <= y0 + r; y++) for (let x = Math.floor(x0 - r); x <= x0 + r; x++) if (x >= 0 && y >= 0 && x < MW0 && y < MH0 && Math.hypot(x - x0, y - y0) <= r) arr[idx(x, y)] = 1; };
  mark(noObj, BEACH_T.x, BEACH_T.y, 7.5); mark(noObj, CAVE_T.x, CAVE_T.y, 4.5);
  for (const e of ENTR) { rect(e.tx - 2, e.ty - 1, e.tx + 2, e.ty + 3, e.tile); mark(noObj, e.tx, e.ty + 1, 3.6); }
  for (let y = 0; y < MH0; y++) for (let x = 0; x < MW0; x++) {
    const t = T[idx(x, y)];
    if (t === 5) { mark(noObj, x, y, 1.4); noDeco[idx(x, y)] = 1; }
    if (t === 8 || t === 9 || t === 10) { mark(noObj, x, y, 2.6); noDeco[idx(x, y)] = 1; }
  }
  // camps: dropped on random spots inside every area (not near the base, entrances, passes or each other)
  const CD = [];
  { const farFrom = (x, y, r) => { for (const e of ENTR) if (Math.hypot(x - e.tx, y - e.ty) < r) return false; if (Math.hypot(x - BEACH_T.x, y - BEACH_T.y) < r + 4) return false; if (Math.hypot(x - CAVE_T.x, y - CAVE_T.y) < r + 3) return false; for (const c of CD) if (Math.hypot(x - c.tx, y - c.ty) < r) return false; for (const ps of PASSES) { const [gx, gy] = px2t(ps.px[0], ps.px[1]); if (Math.hypot(x - gx, y - gy) < 7) return false; } return true; };
    P.forEach((reg, ri) => { const list = ZONE_CAMPS[reg.id]; if (!list) return; for (const [comp, name, wild, roam] of list) {
      for (let t = 0; t < 500; t++) { const x = 4 + Math.floor(rg() * (MW0 - 8)), y = 4 + Math.floor(rg() * (MH0 - 8)); if (RG[idx(x, y)] !== ri || T[idx(x, y)] !== reg.tile || wall[idx(x, y)]) continue;
        let inner = true; for (let dy = -3; dy <= 3 && inner; dy++) for (let dx = -3; dx <= 3; dx++) if (RG[idx(x + dx, y + dy)] !== ri || T[idx(x + dx, y + dy)] === 6) { inner = false; break; }
        if (!inner || !farFrom(x, y, wild ? 5 : 11)) continue; CD.push({ tx: x, ty: y, comp, name, wild: !!wild, roam: !!roam }); break; } } });
  }
  const camps = CD.map((c, i) => { mark(noObj, c.tx, c.ty, c.wild ? 1.5 : 3.4); return { id: i, tx: c.tx, ty: c.ty, x: c.tx * TS + 16, y: c.ty * TS + 16, comp: c.comp, wild: !!c.wild, name: c.name || 'Animals', roam: !!c.roam, cabin: false, zone: zoneAt(c.tx, c.ty) }; });

  // ---- träd, stenar, järn, pinnar (glest – det ska vara ett jobb att samla)
  const objs = [], decos = [], picks = [];
  const addObj = (type, x, y, v) => { const R0 = CFG.res[type]; objs.push({ i: objs.length, type, x, y, hp: R0.hp, max: R0.hp, cr: R0.cr, v: v | 0, fl: 0, dead: false }); };
  const addDeco = (type, x, y, v) => decos.push({ type, x, y, v: v | 0 });
  const addPick = (type, x, y) => picks.push({ i: picks.length, type, x, y, gone: false });
  for (let ty = 2; ty < MH0 - 2; ty++) for (let tx = 2; tx < MW0 - 2; tx++) {
    const t = T[idx(tx, ty)], k = idx(tx, ty);
    const px = tx * TS + 16 + rr2(-7, 7), py = ty * TS + 22 + rr2(0, 8);
    const nz = vnoise(tx * 0.2 + 11, ty * 0.2 + 7), r1 = rg(), r2 = rg(), r3 = rg(), r4 = rg();
    if (t === 10 || t === 5 || t === 7 || t === 8 || t === 9 || t === 6) {
      if (t === 6 && r1 < 0.1 && ty > 83 && ty < 127) addDeco('lily', tx * TS + 16, ty * TS + 22, 0);
      continue;
    }
    const dx = tx * TS + 4 + rr2(0, 24), dy = ty * TS + 12 + rr2(0, 18);
    // saker att plocka upp från marken
    if (!noDeco[k] && Math.hypot(tx - BEACH_T.x, ty - BEACH_T.y) > 5) {     // pickups, but none right on top of the base
      if (t === 11) { if (r4 < 0.04) addPick('stick', dx, dy); else if (r4 < 0.065) addPick('pebble', dx, dy); }      // the beach is full of sticks: you can build the whole start without walking far
      else if (t === 1) { if (r4 < 0.03) addPick('stick', dx, dy); else if (r4 < 0.045) addPick('pebble', dx, dy); }
      else if (t === 2 || t === 4) { if (r4 < 0.03) addPick('pebble', dx, dy); }
      else if (t === 3) { if (r4 < 0.015) addPick('stick', dx, dy); }
    }
    if (!noObj[k]) {
      if (t === 1) {
        if (nz > 0.45 && r1 < 0.34) addObj('tree', px, py, r3 < 0.35 ? 1 : 0); else if (r1 < 0.09) addObj('tree', px, py, r3 < 0.35 ? 1 : 0);
        else if (r1 < 0.105) addObj('rock', px, py);
      } else if (t === 11) {
        if (r1 < 0.014) addObj('rock', px, py);
      } else if (t === 2) {
        if (nz > 0.5) { if (r1 < 0.22) addObj('rock', px, py); else if (r1 < 0.34) addObj('iron', px, py); } else if (r1 < 0.07) addObj('rock', px, py); else if (r1 < 0.1) addObj('iron', px, py);
        if (r2 < 0.006) addObj('tree', px + 5, py, 2);
      } else if (t === 0) {
        if (r1 < 0.03) addObj('tree', px, py, 1); else if (r1 < 0.07) addObj('rock', px, py); else if (r1 < 0.085) addObj('iron', px, py);
      } else if (t === 3) {
        const tp = nz > 0.5 ? 0.1 : 0.03;
        if (r1 < tp) addObj('tree', px, py, 2); else if (r1 < tp + 0.01) addObj('rock', px, py);
      } else if (t === 4) {
        if (r1 < 0.08) addObj('rock', px, py); else if (r1 < 0.1) addObj('tree', px, py, 2); else if (r1 < 0.14) addObj('iron', px, py);
      }
    }
    if (!noDeco[k]) {
      if (t === 11) { if (r2 < 0.04) addDeco('shell', dx, dy, (r3 * 3) | 0); else if (r2 < 0.06) addDeco('tuft', dx, dy); }
      else if (t === 1) { if (r2 < 0.06) addDeco('flower', dx, dy, (r3 * 4) | 0); else if (r2 < 0.1) addDeco('mushroom', dx, dy); else if (r2 < 0.24) addDeco('tuft', dx, dy); else if (r2 < 0.28) addDeco('bush', dx, dy); else if (r2 < 0.3) addDeco('stump', dx, dy); else if (r2 < 0.305) addDeco('log', dx, dy); }
      else if (t === 2) { if (r2 < 0.035) addDeco('pile', dx, dy); else if (r2 < 0.05) addDeco('tuft', dx, dy); }
      else if (t === 3) { const nearW = get(tx - 1, ty) === 6 || get(tx + 1, ty) === 6 || get(tx, ty - 1) === 6 || get(tx, ty + 1) === 6; if (nearW && r2 < 0.5) addDeco('reed', dx, dy); else if (r2 < 0.06) addDeco('mushroom', dx, dy); else if (r2 < 0.1) addDeco('tuft', dx, dy); }
      else if (t === 0) { if (r2 < 0.04) addDeco('pile', dx, dy); else if (r2 < 0.14) addDeco('tuft', dx, dy); else if (r2 < 0.18) addDeco('flower', dx, dy, (r3 * 4) | 0); }
      else if (t === 4) { if (r2 < 0.03) addDeco('pile', dx, dy); else if (r2 < 0.08) addDeco('tuft', dx, dy); else if (r2 < 0.1) addDeco('flower', dx, dy, (r3 * 4) | 0); }
    }
  }
  // some iron in the forest so you can make the iron pickaxe (otherwise you are stuck on the island)
  for (let n = 0, tries = 0; n < 12 && tries < 600; tries++) { const tx = 20 + Math.floor(rg() * 36), ty = 58 + Math.floor(rg() * 46); if (!noObj[idx(tx, ty)] && T[idx(tx, ty)] === 1) { addObj('iron', tx * TS + 16, ty * TS + 24, 0); n++; } }
  return { T, MW: MW0, MH: MH0, gates, objs, decos, camps, picks };
}

// Boss dungeons are five rooms in a row, from the entrance (bottom) up to the boss (top):
//  1 entrance hall: kill every enemy and the door opens
//  2 moat room: shoot the crystal across the water and a bridge appears
//  3 key room: enemies guard the key for the locked door
//  4 brazier room: hit all three braziers to open the door
//  5 boss room (the portal home appears when the boss is down)
// Hidden dungeons are shorter, have no boss and end in a treasure room.
// Tiles: 20 floor, 21 wall, 22 exit, 23 closed door (solid), 6 water, 10 bridge.
const DUN_SETS = [
  [[['slime', 10, 63], ['slime', 17, 63], ['slime', 14, 61]], [['slime', 9, 52], ['slime', 18, 52]], [['goblin', 8, 40], ['goblin', 19, 40], ['goblin', 14, 38]], [['slime', 10, 29], ['slime', 18, 29], ['boar', 14, 28]]],
  [[['goblin', 10, 63], ['goblin', 17, 63], ['boar', 14, 61]], [['goblin', 9, 52], ['boar', 18, 52]], [['boar', 8, 40], ['goblin', 19, 40], ['goblin', 14, 38]], [['brute', 14, 29], ['goblin', 8, 29], ['goblin', 20, 29]]],
  [[['slime', 9, 63], ['slime', 17, 63], ['slime', 13, 61], ['slime', 11, 64]], [['slime', 9, 52], ['slime', 18, 52], ['goblin', 14, 53]], [['goblin', 8, 40], ['goblin', 19, 40], ['slime', 14, 38], ['slime', 6, 38]], [['brute', 14, 29], ['slime', 9, 29], ['slime', 19, 29]]],
  [[['goblin', 10, 63], ['goblin', 17, 63], ['boar', 14, 61]], [['boar', 9, 52], ['goblin', 18, 52], ['goblin', 14, 53]], [['brute', 8, 40], ['goblin', 19, 40], ['goblin', 14, 38]], [['brute', 10, 29], ['brute', 18, 29], ['boar', 14, 28]]]
];
const HID_SETS = [
  [[['slime', 10, 33], ['slime', 17, 33], ['slime', 14, 31]], [['goblin', 9, 22], ['goblin', 18, 22]]],
  [[['goblin', 10, 33], ['boar', 17, 33]], [['goblin', 9, 22], ['goblin', 18, 22], ['boar', 14, 24]]],
  [[['slime', 10, 33], ['slime', 17, 33], ['slime', 14, 31]], [['brute', 14, 22], ['slime', 9, 22]]]
];
function buildDungeon(def) {
  def = def || ENTR[0];
  if (def.kind === 'hid') return buildHidden(def);
  const w = 28, h = 70, T = new Uint8Array(w * h).fill(21), I = (x, y) => y * w + x;
  const room = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) T[I(x, y)] = 20; };
  room(8, 60, 19, 66); room(13, 55, 14, 59);                 // 1 + corridor up
  room(6, 46, 21, 54); room(13, 44, 14, 45);                 // 2 + corridor
  room(4, 36, 23, 43); room(13, 33, 14, 35);                 // 3 + corridor (with the locked door)
  room(6, 24, 21, 32); room(13, 18, 14, 23);                 // 4 + corridor to the boss
  room(5, 5, 22, 17);                                        // 5 boss room
  T[I(13, 67)] = 22; T[I(14, 67)] = 22;
  for (let x = 6; x <= 21; x++) { T[I(x, 49)] = 6; T[I(x, 50)] = 6; }            // the moat
  const doors = [
    { id: 'd1', kind: 'kill', room: 0, tiles: [[13, 57], [14, 57]] },
    { id: 'd3', kind: 'key', tiles: [[13, 34], [14, 34]] },
    { id: 'd4', kind: 'braz', tiles: [[13, 22], [14, 22]] }
  ];
  for (const d of doors) for (const t of d.tiles) T[I(t[0], t[1])] = 23;
  const c = (tx, ty) => [tx * TS + 16, ty * TS + 20];
  const rooms = DUN_SETS[def.boss | 0].map((en, i) => ({ id: i, enemies: en }));
  const puz = [
    { id: 'c1', type: 'crystal', x: c(14, 47)[0], y: c(14, 47)[1], lit: false },
    ...[8, 14, 20].map((tx, i) => ({ id: 'b' + i, type: 'brazier', x: c(tx, 25)[0], y: c(tx, 25)[1], lit: false }))
  ];
  const picks = [[8, 53], [10, 53], [12, 53], [17, 53], [19, 53]].map(([tx, ty], i) => ({ i, type: 'pebble', x: tx * TS + 16, y: ty * TS + 18, gone: false }));
  picks.push({ i: 90, type: 'key', x: 5 * TS + 16, y: 37 * TS + 18, gone: false });
  const torches = [[9, 61], [18, 61], [7, 47], [20, 47], [5, 37], [22, 37], [7, 25], [20, 25], [6, 6], [21, 6], [13, 19], [14, 19]].map(([tx, ty]) => [tx * TS + 16, ty * TS + 20]);
  return { id: def.id, theme: def.boss | 0, T, MW: w, MH: h, gates: {}, objs: [], decos: [], camps: [], picks, doors, rooms, puz, torches, bridge: [[13, 49], [14, 49], [13, 50], [14, 50]], start: [14 * TS + 16, 64 * TS],
    boss: { x0: 5 * TS, y0: 5 * TS, x1: 23 * TS, y1: 18 * TS, sx: 14 * TS, sy: 9 * TS }, portal: [[13, 12], [14, 12]] };
}
// a short hidden dungeon: hall (kill the enemies) > moat with a crystal > treasure room
function buildHidden(def) {
  const w = 28, h = 42, T = new Uint8Array(w * h).fill(21), I = (x, y) => y * w + x;
  const room = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) T[I(x, y)] = 20; };
  room(8, 30, 19, 37); room(13, 27, 14, 29);                 // hall + corridor
  room(6, 16, 21, 26); room(13, 13, 14, 15);                 // moat room + corridor
  room(8, 4, 19, 12);                                        // treasure room
  T[I(13, 38)] = 22; T[I(14, 38)] = 22;
  for (let x = 6; x <= 21; x++) { T[I(x, 21)] = 6; T[I(x, 22)] = 6; }
  const doors = [{ id: 'd1', kind: 'kill', room: 0, tiles: [[13, 28], [14, 28]] }];
  for (const d of doors) for (const t of d.tiles) T[I(t[0], t[1])] = 23;
  const c = (tx, ty) => [tx * TS + 16, ty * TS + 20];
  const rooms = HID_SETS[def.hid | 0].map((en, i) => ({ id: i, enemies: en }));
  const puz = [{ id: 'c1', type: 'crystal', x: c(14, 18)[0], y: c(14, 18)[1], lit: false }];
  const picks = [[8, 24], [10, 24], [17, 24], [19, 24]].map(([tx, ty], i) => ({ i, type: 'pebble', x: tx * TS + 16, y: ty * TS + 18, gone: false }));
  picks.push({ i: 91, type: 'treasure', x: 14 * TS + 16, y: 7 * TS + 22, gone: false });
  const torches = [[9, 31], [18, 31], [7, 17], [20, 17], [9, 5], [18, 5]].map(([tx, ty]) => [tx * TS + 16, ty * TS + 20]);
  return { id: def.id, theme: 4, hidden: true, T, MW: w, MH: h, gates: {}, objs: [], decos: [], camps: [], picks, doors, rooms, puz, torches, bridge: [[13, 21], [14, 21], [13, 22], [14, 22]], start: [14 * TS + 16, 35 * TS], boss: null, portal: [] };
}
