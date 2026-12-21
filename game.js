'use strict';
// =====================================================================
//  ALL NUMBERS LIVE HERE – tweak them without touching the code below
//  (units: one tile = 32, speeds = units per second)
// =====================================================================
const CFG = {
  viewTiles: 9, dungeonViewTiles: 14,        // how many tiles are visible vertically (landscape)
  baseSafe: 190,                             // radius of the safe zone around the base
  gate: { crack: 2, mid: 2, north: 3 },      // crack: pickaxe level, barricade: axe level, rockfall: pickaxe level
  player: { hp: 6, hpStep: 2, speed: 112, speedStep: 10, atkCd: 0.55, iframes: 0.7, regen: 1, r: 7,
            dmg: [1], reach: [26] },
  dodge: { t: 0.42, inv: 0.32, speed: 250, cd: 0.28, post: 0.28, steer: 2.6, buffer: 0.25 },   // no stamina: only a short cooldown   // i-frames start the instant you press
  tool: { axe: [0, 1, 2, 4], pick: [0, 1, 2, 4], hitCd: 0.55 },     // damage to trees / rocks per tool level
  bagBase: 30, bagStep: 12,                                       // bag space
  ranged: { stone: { dmg: 2, spd: 270, range: 210, cd: 0.8 }, bow: { dmg: 4, spd: 340, range: 250, cd: 0.65 } },
  feel: { hitFreeze: 0.05, killFreeze: 0.1, hitShake: 2.5, killShake: 6, hurtFreeze: 0.07, hurtShake: 7 },
  res: {
    tree: { hp: 10, give: 3, cr: 8 },
    rock: { hp: 14, give: 3, cr: 10 },
    iron: { hp: 20, give: 2, cr: 11 }
  },
  enemies: {
    rabbit: { name: 'Rabbit', hp: 3, r: 7, flee: 98, noticed: 105 },
    deer: { name: 'Deer', hp: 6, r: 10, flee: 120, noticed: 135 },
    slime: { name: 'Slime', hp: 6, r: 10, aggro: 130, wait: [0.5, 0.8], jumpT: 0.45, jumpMax: 125, shock: 34 },
    goblin: { name: 'Goblin', hp: 9, r: 8, aggro: 170, spd: 78, back: 40, near: 80, far: 200, aim: 0.5, cd: [1.7, 2.4], rock: 100 },
    boar: { name: 'Boar', hp: 16, r: 12, aggro: 150, spd: 55, wind: 0.75, charge: 250, chargeT: 0.85, stun: 0.9, dmg: 2 },
    brute: { name: 'Brute', hp: 30, r: 15, aggro: 150, spd: 46, wind: 0.85, slam: 58, rec: 0.9, dmg: 2 },
    crab: { name: 'Crab', hp: 5, r: 9, aggro: 120, spd: 62, dmg: 1 },
    golem: { name: 'Stone Golem', hp: 26, r: 14, aggro: 140, spd: 32, wind: 0.95, slam: 54, rec: 1.2, dmg: 2 },
    bat: { name: 'Bat', hp: 4, r: 8, aggro: 170, spd: 95, dive: 210, dmg: 1 },
    frog: { name: 'Frog', hp: 7, r: 9, aggro: 140, hop: 0.38, hopD: 100, wait: [0.55, 0.95] },
    snail: { name: 'Poison Snail', hp: 11, r: 10, aggro: 180, spd: 20, aim: 0.7, cd: [2.2, 3.0], rock: 78 },
    wolf: { name: 'Wolf', hp: 8, r: 10, aggro: 200, spd: 120, wind: 0.35, lunge: 240, lungeT: 0.28, cd: [1.1, 1.7], dmg: 1 },
    archer: { name: 'Bandit Archer', hp: 9, r: 8, aggro: 210, spd: 72, back: 38, near: 72, far: 240, aim: 0.6, cd: [2.0, 2.8], rock: 175 }
  },
  glass: { deer: 2, rabbit: 1, slime: 2, goblin: 3, boar: 5, brute: 9, crab: 2, golem: 8, bat: 2, frog: 3, snail: 4, wolf: 5, archer: 5 },        // sea glass dropped per kill (currency)
  camp: { glass: 6, perMember: 3 },
  campHours: { wild: 1, small: 2, mid: 12, big: 24 },                 // real-time hours until a cleared camp is back                                  // bonus for clearing a whole camp
  stat: { base: 25, mult: 1.17, dmg: 1, hp: 1, spd: 6 },              // sea glass cost = base * mult^(points bought so far)
  // what enemies drop besides glass: [chance, amount]
  loot: { deer: { hide: [0.8, 1] }, slime: { stone: [0.4, 1], slime: [0.65, 1] }, goblin: { wood: [0.5, 1], stone: [0.4, 1], fang: [0.55, 1] }, boar: { wood: [0.8, 1], tusk: [0.6, 1] }, brute: { iron: [0.6, 1], stone: [1, 2], hide: [0.8, 1], tusk: [0.3, 1] },
    crab: { shell: [0.7, 1], wood: [0.3, 1] }, golem: { core: [0.7, 1], stone: [1, 2], iron: [0.5, 1] }, bat: { fang: [0.4, 1] }, frog: { venom: [0.4, 1], slime: [0.3, 1] }, snail: { venom: [0.7, 1], stone: [0.3, 1] }, wolf: { pelt: [0.65, 1], fang: [0.3, 1] }, archer: { pelt: [0.4, 1], wood: [0.6, 1], iron: [0.25, 1] } },   // materials the enemies drop
  lose: 360, leash: 420,                     // enemies give up / go home
  campLoot: { 'Grassland': [4, 4, 2], 'Beach': [4, 2, 0], 'Forest': [6, 4, 0], 'Quarry': [3, 10, 3], 'Swamp': [8, 8, 5], 'Highlands': [0, 15, 8] },   // wood, stone, iron
  boss: { hp: 160, hpStep: 80, spd: 48, dash: 250, dmg: 2, glass: 150, bullet: 100, loot: 25 },
  // The craft bench. Each row is a chain of steps.
  up: {
    axe: { name: 'Axe', steps: [
      { n: 'Stone Axe', c: { wood: 6, stone: 3 }, d: 'Lets you chop trees' },
      { n: 'Iron Axe', c: { wood: 8, stone: 4, iron: 4 }, d: 'Twice as fast. Breaks barricades' },
      { n: 'Steel Axe', c: { wood: 10, iron: 12 }, d: 'Really fast' }] },
    pick: { name: 'Pickaxe', steps: [
      { n: 'Stone Pickaxe', c: { wood: 5, stone: 5 }, d: 'Lets you mine rock and iron' },
      { n: 'Iron Pickaxe', c: { wood: 6, stone: 6, iron: 6 }, d: 'Opens the cracked cliff' },
      { n: 'Steel Pickaxe', c: { stone: 10, iron: 14 }, d: 'Clears rockfalls' }] },
    bow: { name: 'Bow', steps: [{ n: 'Bow', c: { wood: 12, stone: 4 }, d: 'Comes with 5 arrows' }] },
    rod: { name: 'Fishing Rod', steps: [{ n: 'Fishing Rod', c: { wood: 10, stone: 2 }, d: 'Fish at any water. Fish heal you' }] },
    flask: { name: 'Healing Flask', steps: [
      { n: 'Flask: 2 charges', c: { glass: 40, relic: 1 } },
      { n: 'Flask: 3 charges', c: { glass: 90, relic: 2 } },
      { n: 'Flask: 4 charges', c: { glass: 170, relic: 3 } }] },
    quiver: { name: 'Quiver', steps: [
      { n: 'Bigger Quiver', c: { wood: 10, stone: 4 } },
      { n: 'Large Quiver', c: { wood: 20, stone: 8, iron: 4 } },
      { n: 'Huge Quiver', c: { wood: 30, iron: 10 } }] },
    boots: { name: 'Boots', steps: [
      { n: 'Leather Boots', c: { wood: 10, stone: 4 } },
      { n: 'Iron Boots', c: { wood: 8, iron: 8 } },
      { n: 'Wind Boots', c: { stone: 10, iron: 20, pelt: 6 } }] },
    bag: { name: 'Bag', steps: [
      { n: 'Bigger Bag', c: { wood: 14, stone: 6 } },
      { n: 'Backpack', c: { wood: 20, stone: 12, iron: 6, pelt: 4 } },
      { n: 'Big Backpack', c: { wood: 30, stone: 20, iron: 14 } }] }
  },
  wupg: { max: 3, frac: 0.45, grow: 0.3, dmgFrac: 0.2, reach: 2 },   // every weapon has 3 upgrades (damage + reach) before you can craft the next one
  regrow: { tree: 30, rock: 60, iron: 60, pick: 30 },                             // minutes until trees, rocks and pickups are back
  quiverCap: [10, 20, 40, 70], arrow: { n: 5, wood: 2 },                         // quiver size and the price of 5 arrows
  // the weapon tree: heavy clubs (slow, hard hits) and swift blades. par = what you need first. col/row = place in the tree
  weapons: {
    club0: { n: 'Wooden Club', k: 'club', tier: 1, dmg: 2, reach: 36, cd: 0.55, c: { wood: 8 }, par: null, col: 0, row: 1, d: 'Your first weapon' },
    club1: { n: 'Stone Club', k: 'club', tier: 2, dmg: 5, reach: 42, cd: 0.68, c: { wood: 8, stone: 12, slime: 3 }, par: 'club0', col: 1, row: 0, d: 'Heavy and slow' },
    club2: { n: 'Tusk Mace', k: 'club', tier: 3, dmg: 10, reach: 46, cd: 0.8, c: { stone: 10, iron: 8, tusk: 5 }, par: 'club1', col: 2, row: 0, d: 'Hits hard' },
    club3: { n: 'Brute Maul', k: 'club', tier: 5, dmg: 20, reach: 52, cd: 0.95, c: { iron: 20, hide: 6, tusk: 4, core: 4 }, par: 'club2', col: 3, row: 0, d: 'Crushes everything' },
    blade1: { n: 'Fang Dagger', k: 'sword', tier: 2, dmg: 3, reach: 34, cd: 0.38, c: { wood: 6, stone: 4, fang: 5 }, par: 'club0', col: 1, row: 2, d: 'Fast and light' },
    blade2: { n: 'Iron Sword', k: 'sword', tier: 3, dmg: 6, reach: 42, cd: 0.42, c: { wood: 6, iron: 10, fang: 4 }, par: 'blade1', col: 2, row: 2, d: 'Quick and sharp' },
    blade3: { n: 'Slime Blade', k: 'sword', tier: 4, dmg: 11, reach: 48, cd: 0.45, c: { iron: 20, slime: 8, fang: 6, venom: 4 }, par: 'blade2', col: 3, row: 2, d: 'Fast and deadly' }
  },
  // armor: hp = extra health, spd = speed change, rc = roll cooldown multiplier, al = colour of the armor
  armors: {
    a0: { n: 'Leather Armor', hp: 2, spd: 0, rc: 1, al: 1, c: { wood: 12, stone: 6 }, par: null, col: 0, row: 1, d: 'A good start' },
    a1: { n: 'Tusk Plate', hp: 4, spd: -6, rc: 1, al: 2, c: { stone: 10, iron: 6, tusk: 6, shell: 5 }, par: 'a0', col: 1, row: 0, d: 'Tough, a bit slower' },
    a2: { n: 'Brute Plate', hp: 7, spd: -12, rc: 1, al: 4, c: { iron: 20, hide: 6, tusk: 4, core: 4 }, par: 'a1', col: 2, row: 0, d: 'Takes a beating' },
    a3: { n: 'Goblin Garb', hp: 1, spd: 10, rc: 0.85, al: 3, c: { wood: 10, fang: 6, slime: 2 }, par: 'a0', col: 1, row: 2, d: 'Light: faster, shorter roll cooldown' },
    a4: { n: 'Slime Cloak', hp: 2, spd: 20, rc: 0.7, al: 5, c: { iron: 8, fang: 4, slime: 8, pelt: 4 }, par: 'a3', col: 2, row: 2, d: 'Very quick, rolls often' }
  },
  // building the base. Nothing exists at the start. need = what must be built first
  build: {
    bench: { n: 'Craft Bench', c: { wood: 6 }, need: null, next: 'Now you can craft tools. Build a chest next.' },
    chest: { n: 'Chest', c: { wood: 10 }, need: 'bench', next: 'Walk up to it and everything is stored. Build a tent next.' },
    tent: { n: 'Tent', c: { wood: 14, stone: 6 }, need: 'chest', next: 'Rest here to heal, refill the flask and bring roaming enemies back.' },
    fire: { n: 'Campfire', c: { wood: 8, stone: 4 }, need: 'tent', next: 'Cook your fish here.' },
    board: { n: 'Quest Board', c: { wood: 10, stone: 6 }, need: 'tent', next: 'Take quests here.' },
    shrine: { n: 'Sea Glass Shrine', c: { stone: 20, wood: 6 }, need: 'board', next: 'Spend sea glass on Strength, Vitality and Agility.' }
  },
  flask: { cap: [1, 2, 3, 4], heal: [3, 3, 4, 5], drink: 0.9, slow: 0.35 },     // charges, hearts per sip, drinking time, speed while drinking
  
  ad: { boostSecs: 120, boostMult: 2, fakeSecs: 3 }
};
// the four bosses. Every dungeon boss drops a part; the World Gate needs all four.
const BOSSES = [
  { id: 'b0', name: 'Slime King', part: 'Slime Crown', theme: 0, hp: 160, spd: 48, dash: 250, dmg: 2, bullet: 100, n: 8, extra: null, glass: 150, drop: { slime: 8 } },
  { id: 'b1', name: 'Quarry Titan', part: 'Titan Heart', theme: 1, hp: 260, spd: 38, dash: 210, dmg: 2, bullet: 90, n: 6, extra: 'slam', glass: 220, drop: { hide: 6, tusk: 6 } },
  { id: 'b2', name: 'Bog Mother', part: 'Bog Pearl', theme: 2, hp: 320, spd: 44, dash: 230, dmg: 2, bullet: 95, n: 10, extra: 'summon', glass: 300, drop: { slime: 10, fang: 6 } },
  { id: 'b3', name: 'Mountain Warlord', part: 'Warlord Sigil', theme: 3, hp: 420, spd: 58, dash: 290, dmg: 3, bullet: 120, n: 8, extra: 'aim', glass: 420, drop: { hide: 8, fang: 8 } }
];
// fish. pool = where you find them, r = rarity (0 common, 1 uncommon, 2 rare)
const FISH = [
  { id: 'sardine', n: 'Sardine', pool: 'sea', r: 0, d: 'Silver and plentiful along the beach.' }, { id: 'mackerel', n: 'Mackerel', pool: 'sea', r: 1, d: 'Stripy and fast. Loves open water.' }, { id: 'tuna', n: 'Silver Tuna', pool: 'sea', r: 2, d: 'A big shiny one. Rarely comes close to shore.' },
  { id: 'minnow', n: 'Minnow', pool: 'river', r: 0, d: 'Tiny, but there are loads.' }, { id: 'trout', n: 'River Trout', pool: 'river', r: 1, d: 'Spotted and quick in the current.' }, { id: 'carp', n: 'Golden Carp', pool: 'river', r: 2, d: 'Said to bring luck to whoever catches it.' },
  { id: 'eel', n: 'Mud Eel', pool: 'swamp', r: 0, d: 'Slippery. Hides in the muck.' }, { id: 'catfish', n: 'Bog Catfish', pool: 'swamp', r: 1, d: 'Whiskery and grumpy.' }, { id: 'pike', n: 'Ghost Pike', pool: 'swamp', r: 2, d: 'Pale as mist. Hardly anyone has seen one.' }
];
const P = CFG.player;
const KINDS = ['wood', 'stone', 'iron', 'slime', 'tusk', 'fang', 'hide', 'relic', 'shell', 'core', 'venom', 'pelt'], BASEK = ['wood', 'stone', 'iron'];
const KNAME = { wood: 'wood', stone: 'stone', iron: 'iron', slime: 'slime gel', tusk: 'tusk', fang: 'fang', hide: 'hide', relic: 'relic', shell: 'crab shell', core: 'golem core', venom: 'venom sac', pelt: 'wolf pelt' };
const KCOL = { wood: '#d9a066', stone: '#c8cdd6', iron: '#9ad1ff', slime: '#8ae884', tusk: '#f3ead2', fang: '#cfeab0', hide: '#c98f5e', relic: '#ffd24a', shell: '#ff9a7a', core: '#9aa8d8', venom: '#b78aff', pelt: '#aab0bc' };
const zeroK = () => { const o = {}; for (const k of KINDS) o[k] = 0; return o; };
const GLASS_COL = '#7fe8dc';
const STATS = { str: { n: 'Strength', d: 'Hit harder' }, vit: { n: 'Vitality', d: 'More health' }, agi: { n: 'Agility', d: 'Move faster' } };

// Quests. t = what counts, n = how many.
const QUESTS = [
  { id: 'rabbit', t: 'rabbit', n: 5, txt: 'Catch 5 rabbits', rew: { glass: 8, wood: 10 } },
  { id: 'wood', t: 'wood', n: 30, txt: 'Chop 30 wood', rew: { glass: 10, stone: 10 } },
  { id: 'stone', t: 'stone', n: 20, txt: 'Mine 20 stone', rew: { glass: 12, wood: 20 } },
  { id: 'slime', t: 'slime', n: 8, txt: 'Squash 8 slimes', rew: { glass: 15, iron: 2 } },
  { id: 'camp1', t: 'camp', n: 1, txt: 'Clear a camp', rew: { glass: 25, iron: 3 } },
  { id: 'goblin', t: 'goblin', n: 15, txt: 'Hunt 15 goblins', rew: { glass: 40, iron: 6 } },
  { id: 'boar', t: 'boar', n: 4, txt: 'Take down 4 boars', rew: { glass: 35, iron: 4 } },
  { id: 'iron', t: 'iron', n: 8, txt: 'Mine 8 iron ore', rew: { glass: 30, stone: 30 } },
  { id: 'camp3', t: 'camp', n: 3, txt: 'Clear 3 camps', rew: { glass: 70, iron: 8 } },
  { id: 'boss', t: 'boss', n: 1, txt: 'Defeat a boss', rew: { glass: 120, iron: 10 } },
  { id: 'fish', t: 'fish', n: 5, txt: 'Catch 5 fish', rew: { glass: 20, iron: 2 } },
  { id: 'treasure', t: 'treasure', n: 1, txt: 'Find a hidden treasure', rew: { glass: 60, relic: 1 } },
  { id: 'parts', t: 'part', n: 4, txt: 'Collect all 4 boss parts', rew: { glass: 300, relic: 2 } }
];

// ---------------------------------------------------------------- helpers
function rr(a, b) { return a + Math.random() * (b - a); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }
function angDiff(a, b) { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return Math.abs(d); }

// ---------------------------------------------------------------- saving
const SAVE = 'testapp2_save_v8';
const DEF = () => Object.assign(zeroK(), { glass: 0, chest: zeroK(), st: { str: 0, vit: 0, agi: 0 }, camps: {}, sel: { w: null, a: null, rg: 'bow' }, own: {}, built: {}, parts: {}, duns: {}, fish: {}, fbag: {}, buff: null, moved: 0, cabin: 0, cabinClear: 0, gd: 0, explored: [], fl: 1, gateOpen: false, showMap: false,
  lv: { boots: 0, axe: 0, pick: 0, bag: 0, bow: 0, quiver: 0, rod: 0, flask: 0 }, arrows: 0, wup: {}, dkeys: 0, dead: {}, cleared: 0, boost: 0, quests: {}, seen: 0, day: 1, drop: null, ranged: false });
let S = DEF();
function load() {
  try {
    const j = JSON.parse(localStorage.getItem(SAVE) || 'null'), d = DEF();
    if (j) for (const k in d) if (j[k] !== undefined) { if (k === 'drop') d.drop = j.drop; else if (d[k] && typeof d[k] === 'object') Object.assign(d[k], j[k]); else d[k] = j[k]; }
    S = d;
  } catch (e) { S = DEF(); }
}
function save() { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) {} }

// ---------------------------------------------------------------- derived values
const FISTS = { n: 'Fists', k: null, tier: 0, dmg: 1, reach: 26, cd: 0.55 };
const curW = () => (S.sel.w && S.own[S.sel.w] ? CFG.weapons[S.sel.w] : FISTS), wid = () => (curW() === FISTS ? null : S.sel.w);
const curA = () => (S.sel.a && S.own[S.sel.a] ? CFG.armors[S.sel.a] : null);
const useBow = () => !!S.lv.bow && S.sel.rg !== 'stone';
const wup = id => S.wup[id] || 0, wStep = w => Math.max(1, Math.round(w.dmg * CFG.wupg.dmgFrac));
const dmg = () => { const w = curW(), id = wid(); return w.dmg + (id ? wup(id) * wStep(w) : 0) + S.st.str * CFG.stat.dmg + (buffNow() && buffNow().k === 'dmg' ? buffNow().a : 0); };
const reach = () => { const w = curW(), id = wid(); return w.reach + (id ? wup(id) * CFG.wupg.reach : 0); };
const atkCd = () => curW().cd;
const quiverCap = () => CFG.quiverCap[Math.min(3, S.lv.quiver)];
const flaskCap = () => CFG.flask.cap[Math.min(3, S.lv.flask)], flaskHeal = () => CFG.flask.heal[Math.min(3, S.lv.flask)];
const maxHp = () => P.hp + (curA() ? curA().hp : 0) + S.st.vit * CFG.stat.hp + (buffNow() && buffNow().k === 'hp' ? buffNow().a : 0), speed = () => P.speed + S.lv.boots * P.speedStep + (curA() ? curA().spd : 0) + (S.st.agi * CFG.stat.spd + (buffNow() && buffNow().k === 'spd' ? buffNow().a / 100 * (P.speed + S.lv.boots * P.speedStep) : 0)), safeR = () => CFG.baseSafe;
const plv = () => 1 + S.st.str + S.st.vit + S.st.agi;                   // "level" is just a counter of what you bought
const statCost = k => Math.round(CFG.stat.base * Math.pow(CFG.stat.mult, plv() - 1));
const lootMult = () => (S.boost > 0 ? CFG.ad.boostMult : 1);
const bagCount = () => KINDS.reduce((a, k) => a + S[k], 0), bagCap = () => CFG.bagBase + S.lv.bag * CFG.bagStep, bagFull = () => bagCount() >= bagCap();
const weaponName = () => { const w = curW(), id = wid(); return w.n + (id && wup(id) > 0 ? ' +' + wup(id) : ''); };
const have = k => S[k] + S.chest[k];
const canAfford = c => KINDS.every(k => have(k) >= (c[k] || 0)) && S.glass >= (c.glass || 0);
function pay(c) { for (const k of KINDS) { let n = c[k] || 0; const a = Math.min(n, S[k]); S[k] -= a; n -= a; S.chest[k] -= n; } S.glass -= c.glass || 0; }

// ---------------------------------------------------------------- the world
let gdT = 0, OWD = null, DGD = null, M = null, camps = [], E = [], B = [], PB = [], STASH = null;
let mode = 'over', panel = 'none', time = 0;
let curD = null, fish = null, benchTab = 'tools', benchSel = null, cheatPage = 0, god = false, mapT = 0, miniC = null, gateMsg = false, fishSel = null;
function tileAt(tx, ty) { return (!M || tx < 0 || ty < 0 || tx >= M.MW || ty >= M.MH) ? 7 : M.T[ty * M.MW + tx]; }
function gateOpenAt(tx, ty) {
  const g = M && M.gates[ty * M.MW + tx];
  if (!g) return true;
  if (S.cheatGates) return true;
  if (g.k === 'st') return !!S.forestOpen;
  if (g.k === 'pt') return !!S.parts[BOSSES[g.n].id];
  return g.k === 'pk' ? S.lv.pick >= g.n : S.lv.axe >= g.n;
}
function solidTile(tx, ty) {
  const t = tileAt(tx, ty);
  if (t === 7 || t === 6 || t === 21 || t === 23) return true;
  if (t === 8 || t === 9) return !gateOpenAt(tx, ty);
  return false;
}
function blocksShot(tx, ty) {                   // water does NOT stop arrows and stones, mountains, walls and closed gates do
  const t = tileAt(tx, ty);
  return t === 7 || t === 21 || t === 23 || ((t === 8 || t === 9) && !gateOpenAt(tx, ty));
}
function blockedAt(x, y, r) {
  const rv = r * 0.55;
  return solidTile(Math.floor((x - r) / TS), Math.floor((y - rv) / TS)) || solidTile(Math.floor((x + r) / TS), Math.floor((y - rv) / TS)) ||
    solidTile(Math.floor((x - r) / TS), Math.floor((y + rv) / TS)) || solidTile(Math.floor((x + r) / TS), Math.floor((y + rv) / TS));
}
// moves a figure, sliding along walls. Returns true if it moved
function moveEnt(e, dx, dy, r) {
  let moved = false;
  if (dx && !blockedAt(e.x + dx, e.y, r)) { e.x += dx; moved = true; }
  if (dy && !blockedAt(e.x, e.y + dy, r)) { e.y += dy; moved = true; }
  return moved || (!dx && !dy);
}
function gridPut(grid, mw, o) { const k = Math.floor(o.y / TS) * mw + Math.floor(o.x / TS); (grid[k] || (grid[k] = [])).push(o); }
function forObjsNear(x, y, rad, fn) {
  const g = M.ogrid; if (!g) return;
  const x0 = Math.max(0, Math.floor((x - rad) / TS)), x1 = Math.min(M.MW - 1, Math.floor((x + rad) / TS)), y0 = Math.max(0, Math.floor((y - rad) / TS)), y1 = Math.min(M.MH - 1, Math.floor((y + rad) / TS));
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) { const a = g[ty * M.MW + tx]; if (a) for (const o of a) fn(o); }
}
function collideObjs(e, r) {
  forObjsNear(e.x, e.y, 24, o => {
    if (o.dead) return;
    const dx = e.x - o.x, dy = e.y - o.y, m = Math.hypot(dx, dy), md = o.cr + r * 0.8;
    if (m < md && m > 0.01) { const nx = o.x + dx / m * md, ny = o.y + dy / m * md; if (!blockedAt(nx, e.y, r)) e.x = nx; if (!blockedAt(e.x, ny, r)) e.y = ny; }
  });
}

function initWorld() {
  OWD = buildWorld(); OWD.ogrid = []; OWD.dgrid = []; OWD.dead = [];
  for (const o of OWD.objs) gridPut(OWD.ogrid, OWD.MW, o);
  for (const d of OWD.decos) gridPut(OWD.dgrid, OWD.MW, d);
  DGD = null;
  for (const k of OWD.picks) k.pick = true;
  for (const key in S.dead) {                                       // trees, rocks and pickups that are still gone (real time)
    const o = key[0] === 'o' ? OWD.objs[+key.slice(1)] : OWD.picks[+key.slice(1)]; if (!o) continue;
    o.deadAt = S.dead[key]; if (o.pick) o.gone = true; else { o.dead = true; o.hp = 0; } OWD.dead.push(o);
  }
  M = OWD; camps = OWD.camps; E = []; B = []; PB = [];
  applyBase();
  for (const c of camps) { c.members = []; c.alive = 0; if (!S.camps[c.id] && !(c.cabin && S.cabinClear)) spawnCamp(c); }
  checkCamps(); checkRes();
}
function campHours(c) {
  if (c.wild) return CFG.campHours.wild;
  const n = c.comp.length, brute = c.comp.indexOf('brute') >= 0;
  return brute || n >= 5 ? CFG.campHours.big : n >= 3 ? CFG.campHours.mid : CFG.campHours.small;
}
// cleared camps come back after real time has passed (also while the app was closed)
function checkCamps(now) {
  now = now || Date.now();
  for (const c of camps) {
    const t = S.camps[c.id]; if (!t || c.alive > 0 || c.cabin) continue;
    if (now - t >= campHours(c) * 3600000) { delete S.camps[c.id]; spawnCamp(c); }
  }
}

function markDead(o) { o.deadAt = Date.now(); S.dead[(o.pick ? 'p' : 'o') + o.i] = o.deadAt; OWD.dead.push(o); }
function checkRes(now) {                // trees, rocks and pickups grow back after a real-time wait (also while the app was closed)
  now = now || Date.now();
  for (let i = OWD.dead.length - 1; i >= 0; i--) {
    const o = OWD.dead[i], mins = o.pick ? CFG.regrow.pick : CFG.regrow[o.type];
    if (now - o.deadAt >= mins * 60000) { if (o.pick) o.gone = false; else { o.dead = false; o.hp = o.max; } delete S.dead[(o.pick ? 'p' : 'o') + o.i]; OWD.dead.splice(i, 1); }
  }
}
function fmtTime(ms) { const m = Math.max(1, Math.ceil(ms / 60000)), h = Math.floor(m / 60); return h > 0 ? h + ' h ' + (m % 60) + ' min' : m + ' min'; }

// ---------------------------------------------------------------- state
let p = { atChest: false, face: 'd', faceT: 0, toolT: 0, toolK: null, hv: 0, hvA: 0, pend: null, x: BASEP.x, y: BASEP.y + 56, hp: 6, fx: 1, cd: 0, hcd: 0, inv: 0, sw: 0, swA: 0, walk: 0, moving: false, kx: 0, ky: 0, vx: 0, vy: 0, exitCd: 0,
  dodge: 0, dodgeCd: 0, dx: 1, dy: 0, dBuf: 0, post: 0, da: 0, drink: 0, drinkK: null };
let parts = [], texts = [], msg = '', msgT = 0, saveT = 5, adT = 0, adReward = null, hintT = 0, hint2 = 0, EID = 0, shake = 0, freeze = 0, lostDrop = false;
let stick = null, btns = [], fd = null;
const keys = {};

function say(t, s) { msg = t; msgT = s || 2.5; }
function float(x, y, t, c) { texts.push({ x, y, t, c, l: 1 }); }
function burst(x, y, c, n, sp) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.2832, s = rr(0.3, 1) * (sp || 60); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 25, l: rr(0.3, 0.7), c, s: Math.random() < 0.5 ? 1.6 : 2.6 }); } }
function bump(fr, sh) { freeze = Math.max(freeze, fr); shake = Math.max(shake, sh); }

// ---------------------------------------------------------------- sea glass, stats and quests
function addGlass(n, x, y) { if (n <= 0) return; S.glass += n; float(x, y - 44, '+' + n + ' glass', GLASS_COL); }
function buyStat(k) {
  const c = statCost(k); if (S.glass < c) return;
  S.glass -= c; S.st[k]++; if (k === 'vit') p.hp = Math.min(maxHp(), p.hp + CFG.stat.hp);
  sfxPlay('level'); say(STATS[k].n + ' up! (Level ' + plv() + ')', 2.5); save();
}
function qEvent(t, n) {
  n = n || 1;
  for (const q of QUESTS) {
    const s = S.quests[q.id];
    if (s && s.st === 'active' && q.t === t) {
      s.p = Math.min(q.n, s.p + n);
      if (s.p >= q.n) { s.st = 'done'; say('Quest done: ' + q.txt + '. Collect your reward at the notice board!', 5); }
    }
  }
}
function rewStr(r) { const a = []; if (r.glass) a.push(r.glass + ' glass'); for (const k of KINDS) if (r[k]) a.push(r[k] + ' ' + k); return a.join(', '); }
function activeQuests() { return QUESTS.filter(q => S.quests[q.id] && S.quests[q.id].st === 'active'); }
function takeQuest(q) { if (S.quests[q.id] || activeQuests().length >= 3) return; S.quests[q.id] = { st: 'active', p: 0 }; save(); }
function claimQuest(q) {
  const s = S.quests[q.id]; if (!s || s.st !== 'done') return;
  s.st = 'claimed'; const r = q.rew;
  for (const k of KINDS) S.chest[k] += r[k] || 0;      // materials go into the chest
  S.glass += r.glass || 0;
  say('Reward: ' + rewStr(r), 4); save();
}

// ---------------------------------------------------------------- damage, death, resting
const invuln = () => p.inv > 0 || p.dodge > CFG.dodge.t - CFG.dodge.inv;
function damagePlayer(n, fromX, fromY) {
  if (invuln() || panel !== 'none' || p.hp <= 0 || god) return;
  fish = null; p.hp -= n; p.inv = P.iframes; sfxPlay('hurt');
  const a = Math.atan2(p.y - fromY, p.x - fromX); p.kx = Math.cos(a) * 170; p.ky = Math.sin(a) * 170;
  float(p.x, p.y - 36, '-' + n, '#ff5a5a'); burst(p.x, p.y - 16, '#ff5a5a', 6, 70); bump(CFG.feel.hurtFreeze, CFG.feel.hurtShake);
  if (p.hp <= 0) { p.hp = 0; onDeath(); }
}
function onDeath() {
  lostDrop = !!S.drop;                      // an old unrecovered bag is gone for good
  const has = bagCount() > 0 || S.glass > 0;
  const x = mode === 'dun' ? curD.x : p.x, y = mode === 'dun' ? curD.y + 46 : p.y;
  S.drop = has ? Object.assign(zeroK(), { x, y, glass: S.glass }) : null;
  if (has) for (const k of KINDS) S.drop[k] = S[k];
  for (const k of KINDS) S[k] = 0;
  S.glass = 0; S.buff = null; fish = null; p.drink = 0; panel = 'dead'; stick = null; save();
}
function restWorld() {
  // resting at base: every enemy, tree, rock and pickup comes back
  S.day++; S.buff = null; p.hp = maxHp(); S.fl = flaskCap(); B = []; PB = [];      // camps, trees and rocks come back on real-time timers; roaming enemies come back when you rest
  for (const c of camps) if (c.roam && c.alive <= 0) spawnCamp(c);
  save();
}
function respawnBase() {
  if (mode === 'dun') leaveDungeon();
  p.x = BASEP.x; p.y = BASEP.y + 56; p.inv = 2; p.dodge = 0; p.vx = p.vy = 0; panel = 'none'; restWorld();
  say(S.drop ? 'You woke up at base. Your bag is still where you fell - go get it!' : 'You woke up at base.', 5);
}
function sleep() { if (fd) return; fd = { t: 0, done: false }; stick = null; }       // fades out, rests, fades back in
function sleepNow() { restWorld(); say('You rested. Roaming enemies are back. Day ' + S.day, 4); }
const LOOT = [];
function spawnLoot(k, n, x, y) {
  const a = Math.random() * 6.2832, v = 60 + Math.random() * 70;
  LOOT.push({ k, n, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, z: 14, vz: 150 + Math.random() * 60, age: 0 });
}
function collectLoot(l) { sfxPlay('pick'); S[l.k] += l.n; float(l.x, l.y - 40, '+' + l.n + ' ' + KNAME[l.k], KCOL[l.k]); }
function flushLoot() { for (const l of LOOT) collectLoot(l); LOOT.length = 0; }
function updateLoot(dt) {
  for (let i = LOOT.length - 1; i >= 0; i--) {
    const l = LOOT[i]; l.age += dt;
    if (l.z > 0 || l.vz > 0) { l.x += l.vx * dt; l.y += l.vy * dt; l.vz -= 520 * dt; l.z += l.vz * dt; l.vx *= 0.985; l.vy *= 0.985; if (l.z <= 0) { l.z = 0; if (Math.abs(l.vz) > 60) l.vz = -l.vz * 0.4; else { l.vz = 0; l.vx = l.vy = 0; } } if (blockedAt(l.x, l.y, 2)) { l.x -= l.vx * dt * 2; l.y -= l.vy * dt * 2; l.vx = l.vy = 0; } }
    const d = dist(l.x, l.y, p.x, p.y);
    if (l.age > 0.45 && d < 78) { const s = 260 * dt / Math.max(d, 1); l.x += (p.x - l.x) * Math.min(1, s * 1.3); l.y += (p.y - l.y) * Math.min(1, s * 1.3); l.z = Math.max(0, l.z - 40 * dt); }
    if (l.age > 0.35 && d < 16) { collectLoot(l); LOOT.splice(i, 1); continue; }
    if (l.age > 180) LOOT.splice(i, 1);
  }
}
function drawLoot(l) {
  const bob = l.z > 0 ? 0 : Math.sin(Date.now() / 260 + l.x) * 1.8, X = sx(l.x), Y = sy(l.y - l.z - 9 + bob);
  shadowSpot(l.x, l.y);
  resIcon(l.k, X, Y, 19 * Z);
  if (l.n > 1) { ctx.font = 'bold ' + Math.max(9, 10 * Z) + 'px ' + FONT; ctx.textAlign = 'left'; ctx.lineWidth = 3; ctx.strokeStyle = '#2b1b12'; ctx.fillStyle = '#fff'; ctx.strokeText('x' + l.n, X + 8 * Z, Y + 9 * Z); ctx.fillText('x' + l.n, X + 8 * Z, Y + 9 * Z); }
}
function shadowSpot(x, y) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(sx(x), sy(y), 7 * Z, 2.6 * Z, 0, 0, 6.2832); ctx.fill(); }
function give(kind, base, x, y, nomult, nocap) {
  if (nocap && nomult && typeof x === 'number' && mode !== 'none') { const n0 = Math.max(1, Math.round(base)); spawnLoot(kind, n0, x, y); return n0; }
  let n = Math.max(1, Math.round(base * (nomult ? 1 : lootMult())));
  if (!nocap) n = Math.min(n, bagCap() - bagCount());
  if (n <= 0) return 0;
  S[kind] += n;
  float(x, y - 40, '+' + n + ' ' + KNAME[kind], KCOL[kind]);
  if (!nomult) qEvent(kind, n);   // only what you chop/mine yourself counts for quests
  return n;
}

// ---------------------------------------------------------------- chopping and mining
// chopped/mined things pop out as loot that you pick up, like enemy drops (counted for quests at once)
function dropRes(kind, base, x, y) {
  let n = Math.max(1, Math.round(base * lootMult())); n = Math.min(n, bagCap() - bagCount() - LOOT.reduce((t, l) => t + l.n, 0));
  if (n <= 0) return 0;
  qEvent(kind, n);
  const parts_ = Math.min(n, 4); for (let i = 0; i < parts_; i++) spawnLoot(kind, Math.floor(n / parts_) + (i < n % parts_ ? 1 : 0), x, y - 6);
  return n;
}
const hasTool = o => (o.type === 'tree' ? S.lv.axe : S.lv.pick) >= 1;
const toolDmg = o => (o.type === 'tree' ? CFG.tool.axe[S.lv.axe] : CFG.tool.pick[S.lv.pick]);
function hitObj(o, d) {
  sfxPlay(o.type === 'tree' ? 'chop' : 'mine');
  o.flu = Date.now() + 170; o.hbT = Date.now() + 1800;
  for (let i = 0; i < 6; i++) { const a = rr(-2.6, -0.5); parts.push({ x: o.x + rr(-6, 6), y: o.y - 16, vx: Math.cos(a) * rr(40, 95), vy: Math.sin(a) * rr(40, 95), l: rr(0.35, 0.7), c: o.type === 'tree' ? (Math.random() < 0.5 ? '#d9a066' : '#8a5a2b') : (Math.random() < 0.5 ? '#d0d5de' : '#8a909c'), s: rr(2.2, 4) }); }
  bump(0.03, 1.6);
  o.hp -= d;
  if (o.hp <= 0) {
    o.dead = true; markDead(o);
    dropRes(o.type === 'tree' ? 'wood' : o.type === 'rock' ? 'stone' : 'iron', CFG.res[o.type].give, o.x, o.y);
    burst(o.x, o.y - 18, o.type === 'tree' ? '#3a8a3a' : '#8a8f98', 12, 90);
  }
}
function harvest() {
  const hr = Math.max(reach(), 38);
  let tgt = null, best = 1e9, lacking = null;
  forObjsNear(p.x, p.y, hr + 14, o => {
    if (o.dead) return;
    const d = dist(p.x, p.y, o.x, o.y); if (d >= hr + o.cr + 3) return;
    if (!hasTool(o)) { lacking = o; return; }
    if (d < best) { best = d; tgt = o; }
  });
  if (!tgt) {
    if (lacking && hint2 <= 0) { say(lacking.type === 'tree' ? 'You need an axe to chop trees. Build one at the craft bench!' : 'You need a pickaxe to mine. Build one at the craft bench!', 3.5); hint2 = 5; }
    return;
  }
  if (bagFull()) { if (hint2 <= 0) { say('Your bag is full! Go home and empty it into the chest.', 3); hint2 = 4; } return; }
  const a = Math.atan2(tgt.y - p.y, tgt.x - p.x);
  p.hvA = a; p.hv = 0.24; p.pend = tgt; p.hcd = CFG.tool.hitCd; p.fx = Math.cos(a) > 0 ? 1 : -1; p.toolT = time + 0.8; p.toolK = tgt.type === 'tree' ? 'axe' : 'pick'; faceTo(a);
}
function hitEnemy(e, d) {
  sfxPlay('hit');
  e.hp -= d; e.fl = 0.12;
  const a = Math.atan2(e.y - p.y, e.x - p.x), kb = e.boss ? 0 : (e.kind === 'brute' || e.kind === 'boar' || e.kind === 'golem' ? 60 : 150);
  e.kx = Math.cos(a) * kb; e.ky = Math.sin(a) * kb;
  float(e.x, e.y - (e.boss ? 70 : 34), String(d), '#fff'); burst(e.x, e.y - 12, e.boss ? '#a65ee0' : '#e9e9e9', 3, 50);
  bump(CFG.feel.hitFreeze, CFG.feel.hitShake);
  if (e.hp <= 0) killEnemy(e);
  else if (!e.boss && e.st === 'idle' && !PASSIVE[e.kind]) alertPack(e);
}
function clearCamp(c) {
  const g = CFG.camp.glass + CFG.camp.perMember * c.comp.length; addGlass(g, c.x, c.y);
  const L = CFG.campLoot[c.zone] || [4, 4, 0];
  if (L[0]) give('wood', L[0], c.x, c.y - 10, true, true); if (L[1]) give('stone', L[1], c.x + 12, c.y, true, true); if (L[2]) give('iron', L[2], c.x - 12, c.y, true, true);
  if (c.cabin) { S.cabinClear = 1; say('The cabin is free! Walk up to it and repair it.', 6); save(); return; }
  qEvent('camp', 1);
  say('Camp cleared: ' + c.name + '! +' + g + ' glass', 4);
}
function killEnemy(e) {
  sfxPlay('kill');
  const i = E.indexOf(e); if (i >= 0) E.splice(i, 1);
  burst(e.x, e.y - 14, e.boss ? '#a65ee0' : (e.kind === 'slime' ? '#5fd35f' : PASSIVE[e.kind] ? '#eee6d6' : '#c0392b'), e.boss ? 40 : 18, e.boss ? 140 : 110);
  bump(CFG.feel.killFreeze, CFG.feel.killShake);
  if (e.boss) {
    const bd = BOSSES[e.bi], first = !S.parts[bd.id]; S.cleared++; qEvent('boss', 1);
    addGlass(first ? bd.glass : Math.round(bd.glass * 0.4), e.x, e.y);
    for (const k in bd.drop) give(k, first ? bd.drop[k] : Math.ceil(bd.drop[k] / 2), e.x + rr(-24, 24), e.y + 10, true, true);
    give('iron', 8, e.x, e.y, true, true); give('wood', 15, e.x + 20, e.y + 10, true, true); give('stone', 15, e.x - 20, e.y + 10, true, true);
    if (first) { sfxPlay('fanfare'); S.parts[bd.id] = 1; give('relic', 2, e.x, e.y - 10, true, true); qEvent('part', 1); say(bd.name + ' defeated! You got the ' + bd.part + '! (' + partCount() + '/4 for the World Gate)', 6); }
    else say(bd.name + ' defeated again. Step into the glowing portal to go home.', 5);
    for (const t of M.portal) M.T[t[1] * M.MW + t[0]] = 22;
    save(); return;
  }
  addGlass(CFG.glass[e.kind] || 1, e.x, e.y); qEvent(e.kind, 1);
  const L = CFG.loot[e.kind]; if (L) for (const k in L) if (Math.random() < L[k][0]) give(k, L[k][1], e.x + rr(-10, 10), e.y, true, true);
  const c = e.camp;
  if (c) { c.alive--; if (c.alive <= 0) { if (c.dun) dunRoomClear(c); else if (!c.roam) { S.camps[c.id] = Date.now(); save(); if (!c.wild) clearCamp(c); } } }
}

// ---------------------------------------------------------------- enemies
function mkEnemy(kind, x, y, camp) {
  const T = CFG.enemies[kind];
  return { id: ++EID, kind, x, y, hx: x, hy: y, camp, hp: T.hp, max: T.hp, r: T.r, st: 'idle', sub: '', t: rr(0.5, 2.5), wk: 0, tx: x, ty: y, al: 0, fl: 0, kx: 0, ky: 0, fx: Math.random() < 0.5 ? 1 : -1, ph: Math.random() * 6, z: 0, sq: 0, cd: rr(0.5, 1.5), ring: 0, ringR: 0, moving: false };
}
function spawnCamp(c) {
  c.members = []; c.alive = 0;
  c.comp.forEach(k => {
    let x, y, tries = 0;
    do { const a = Math.random() * 6.2832, r = c.wild ? rr(0, 50) : rr(48, 85); x = c.x + Math.cos(a) * r; y = c.y + Math.sin(a) * r; tries++; } while (blockedAt(x, y, 12) && tries < 30);
    const e = mkEnemy(k, x, y, c); E.push(e); c.members.push(e); c.alive++;
  });
}
function alertPack(e) {
  const list = e.camp ? e.camp.members : [e];
  for (const m of list) if (m.hp > 0 && m.st === 'idle' && !PASSIVE[m.kind] && E.indexOf(m) >= 0) { m.st = 'fight'; m.sub = ''; m.al = 0.45 + Math.random() * 0.3; m.t = 0.3; }
}
function resetAtk(e) { e.sub = ''; e.z = 0; e.sq = 0; e.t = 0.4; e.tele = 0; }
function wander(e, dt, spd) {
  e.t -= dt;
  if (e.t <= 0) { const wr = e.camp && e.camp.roam ? 110 : 40; e.tx = e.hx + rr(-wr, wr); e.ty = e.hy + rr(-wr, wr); e.t = rr(1.8, 4); e.wk = rr(0.5, 1.1); }
  e.moving = false;
  if (e.wk > 0) {
    e.wk -= dt; const a = Math.atan2(e.ty - e.y, e.tx - e.x), d = dist(e.x, e.y, e.tx, e.ty);
    if (d > 4) { moveEnt(e, Math.cos(a) * spd * dt, Math.sin(a) * spd * dt, e.r); e.moving = true; e.fx = Math.cos(a) > 0 ? 1 : -1; }
  }
}
const PASSIVE = { rabbit: 1, deer: 1 };
function aiRabbit(e, dt, d, ang) {
  const T = CFG.enemies[e.kind] || CFG.enemies.rabbit;
  e.hop = e.moving ? Math.abs(Math.sin(time * 14 + e.ph)) * 6 : 0;
  if (e.st === 'flee' || (d < T.noticed && p.hp > 0)) {
    e.st = 'flee'; e.rest = (e.rest || 0) - dt;
    if (e.rest > 0) { e.moving = false; return; }
    e.fleeT = (e.fleeT || 0) + dt; if (e.fleeT > 1.1) { e.fleeT = 0; e.rest = 0.35; }
    const a = ang + Math.PI + Math.sin(e.ph + time * 5.5) * 0.9;
    let ok = moveEnt(e, Math.cos(a) * T.flee * dt, Math.sin(a) * T.flee * dt, e.r);
    if (!ok) { const a2 = ang + Math.PI / 2 * (e.side || 1); ok = moveEnt(e, Math.cos(a2) * T.flee * dt, Math.sin(a2) * T.flee * dt, e.r); if (!ok) e.side = -(e.side || 1); }
    e.moving = true; e.fx = Math.cos(a) > 0 ? 1 : -1;
    if (d > 210) e.st = 'idle';
  } else wander(e, dt, 24);
}
function aiEnemy(e, dt) {
  const T = CFG.enemies[e.kind], d = dist(e.x, e.y, p.x, p.y), ang = Math.atan2(p.y - e.y, p.x - e.x);
  e.fl = Math.max(0, e.fl - dt); e.al = Math.max(0, e.al - dt); e.sq = Math.max(0, e.sq - dt * 2.5); e.ring = Math.max(0, e.ring - dt);
  if (e.kx || e.ky) { moveEnt(e, e.kx * dt, e.ky * dt, e.r * 0.8); e.kx *= Math.pow(0.001, dt); e.ky *= Math.pow(0.001, dt); if (Math.abs(e.kx) < 2) e.kx = 0; if (Math.abs(e.ky) < 2) e.ky = 0; }
  if (PASSIVE[e.kind]) return aiRabbit(e, dt, d, ang);
  const inSafe = mode === 'over' && dist(p.x, p.y, BASEP.x, BASEP.y) < safeR();
  if (e.st === 'idle') {
    wander(e, dt, 18);
    if (!inSafe && p.hp > 0 && d < T.aggro) alertPack(e);
    return;
  }
  if (e.st === 'return') {
    const a = Math.atan2(e.hy - e.y, e.hx - e.x), spd = (T.spd || 70) * 1.5;
    moveEnt(e, Math.cos(a) * spd * dt, Math.sin(a) * spd * dt, e.r); e.moving = true; e.fx = Math.cos(a) > 0 ? 1 : -1;
    if (dist(e.x, e.y, e.hx, e.hy) < 12) { e.st = 'idle'; e.hp = e.max; e.moving = false; e.t = 1; }
    else if (!inSafe && p.hp > 0 && d < T.aggro * 0.8) { e.st = 'fight'; e.al = 0.3; }
    return;
  }
  // ---- fight
  if (inSafe || p.hp <= 0 || d > CFG.lose || dist(e.x, e.y, e.hx, e.hy) > CFG.leash) { e.st = 'return'; resetAtk(e); return; }
  e.fx = Math.cos(ang) > 0 ? 1 : -1; e.moving = false;
  if (e.al > 0) return;
  if (e.kind === 'slime') {
    if (e.sub === '' || e.sub === 'wait') {
      e.sub = 'wait'; e.t -= dt; e.sq = Math.max(e.sq, 0.5 + 0.5 * (1 - Math.max(0, e.t) / 0.6));
      if (e.t <= 0) { e.sub = 'jump'; e.t = T.jumpT; e.jd = ang; e.jv = clamp(d - 6, 24, T.jumpMax) / T.jumpT; }
    } else if (e.sub === 'jump') {
      e.t -= dt; moveEnt(e, Math.cos(e.jd) * e.jv * dt, Math.sin(e.jd) * e.jv * dt, e.r * 0.8);
      e.z = Math.sin(Math.PI * (1 - Math.max(0, e.t) / T.jumpT)) * 24;
      if (e.t <= 0) {
        e.z = 0; e.sub = 'wait'; e.t = rr(T.wait[0], T.wait[1]); e.ring = 0.3; e.ringR = T.shock;
        burst(e.x, e.y - 3, '#86e886', 6, 70);
        if (dist(e.x, e.y, p.x, p.y) < T.shock + 6) damagePlayer(1, e.x, e.y);
      }
    }
    return;
  }
  if (e.kind === 'crab') {
    e.cd -= dt;
    if (e.sub === 'pinch') { e.t -= dt; if (e.t <= 0) { if (d < e.r + 32) damagePlayer(1, e.x, e.y); e.sub = ''; e.cd = 1.1; } return; }
    if (d < 32 && e.cd <= 0) { e.sub = 'pinch'; e.t = 0.35; return; }
    const sd = e.side || (e.side = Math.random() < 0.5 ? 1 : -1), a = ang + sd * (d > 60 ? 0.9 : 0.5);
    if (!moveEnt(e, Math.cos(a) * T.spd * dt, Math.sin(a) * T.spd * dt, e.r)) e.side = -sd;
    e.moving = true; return;
  }
  if (e.kind === 'golem') {
    if (e.sub === '') { if (d > 58) { moveEnt(e, Math.cos(ang) * T.spd * dt, Math.sin(ang) * T.spd * dt, e.r); e.moving = true; } else { e.sub = 'wind'; e.t = T.wind; } }
    else if (e.sub === 'wind') { e.t -= dt; e.tele = 1 - e.t / T.wind; if (e.t <= 0) { e.sub = 'slam'; e.t = T.rec; e.tele = 0; e.ring = 0.3; e.ringR = T.slam; burst(e.x, e.y - 4, '#c8cdd6', 12, 90); bump(0.05, 4); if (dist(e.x, e.y, p.x, p.y) < T.slam + 8) damagePlayer(T.dmg, e.x, e.y); } }
    else if (e.sub === 'slam') { e.t -= dt; if (e.t <= 0) e.sub = ''; }
    return;
  }
  if (e.kind === 'bat') {
    e.cd -= dt; e.moving = true;
    if (e.sub === 'dive') {
      e.t -= dt; moveEnt(e, Math.cos(e.dir) * T.dive * dt, Math.sin(e.dir) * T.dive * dt, e.r * 0.7); e.fx = Math.cos(e.dir) > 0 ? 1 : -1;
      if (!e.hit && d < e.r + 12) { e.hit = true; damagePlayer(T.dmg, e.x, e.y); }
      if (e.t <= 0) { e.sub = ''; e.cd = rr(1.4, 2.1); }
      return;
    }
    const sd = e.side || (e.side = Math.random() < 0.5 ? 1 : -1), a = d > 120 ? ang + sd * 0.4 : d < 70 ? ang + Math.PI - sd * 0.5 : ang + sd * 1.45;
    moveEnt(e, Math.cos(a) * T.spd * dt, Math.sin(a) * T.spd * dt, e.r * 0.7);
    if (e.cd <= 0 && d < 150) { e.sub = 'dive'; e.t = 0.5; e.dir = ang; e.hit = false; e.al = 0.25; }
    return;
  }
  if (e.kind === 'frog') {
    if (e.sub === '' || e.sub === 'wait') {
      e.sub = 'wait'; e.t -= dt; e.sq = Math.max(e.sq, 0.4 + 0.5 * (1 - Math.max(0, e.t) / 0.6));
      if (e.t <= 0) { e.sub = 'hop'; e.t = T.hop; e.jd = ang; e.jv = clamp(d - 6, 30, T.hopD) / T.hop; }
    } else if (e.sub === 'hop') {
      e.t -= dt; moveEnt(e, Math.cos(e.jd) * e.jv * dt, Math.sin(e.jd) * e.jv * dt, e.r * 0.8);
      e.z = Math.sin(Math.PI * (1 - Math.max(0, e.t) / T.hop)) * 18;
      if (e.t <= 0) { e.z = 0; e.sub = 'wait'; e.t = rr(T.wait[0], T.wait[1]); burst(e.x, e.y - 2, '#8ae884', 5, 60); if (dist(e.x, e.y, p.x, p.y) < e.r + 14) damagePlayer(1, e.x, e.y); }
    }
    return;
  }
  if (e.kind === 'snail') {
    e.cd -= dt;
    if (e.sub === 'aim') { e.t -= dt; if (e.t <= 0) { B.push({ x: e.x, y: e.y - 14, vx: Math.cos(ang) * T.rock, vy: Math.sin(ang) * T.rock, l: 3.4, dmg: 1, rock: 1, pz: 1 }); e.sub = ''; e.cd = rr(T.cd[0], T.cd[1]); } return; }
    if (e.cd <= 0 && d < 280) { e.sub = 'aim'; e.t = T.aim; return; }
    if (d > 130) { moveEnt(e, Math.cos(ang) * T.spd * dt, Math.sin(ang) * T.spd * dt, e.r); e.moving = true; }
    return;
  }
  if (e.kind === 'wolf') {
    e.cd -= dt;
    if (e.sub === 'wind') { e.t -= dt; e.tele = 1 - e.t / T.wind; if (e.t <= 0) { e.sub = 'lunge'; e.t = T.lungeT; e.dir = ang; e.hit = false; e.tele = 0; } return; }
    if (e.sub === 'lunge') {
      e.t -= dt; moveEnt(e, Math.cos(e.dir) * T.lunge * dt, Math.sin(e.dir) * T.lunge * dt, e.r); e.moving = true; e.fx = Math.cos(e.dir) > 0 ? 1 : -1;
      if (!e.hit && d < e.r + 12) { e.hit = true; damagePlayer(T.dmg, e.x, e.y); }
      if (e.t <= 0) { e.sub = ''; e.cd = rr(T.cd[0], T.cd[1]); }
      return;
    }
    if (e.cd <= 0 && d < 105) { e.sub = 'wind'; e.t = T.wind; return; }
    const sd = e.side || (e.side = Math.random() < 0.5 ? 1 : -1), a = ang + sd * (d > 130 ? 0.35 : d > 90 ? 0.9 : 1.4);
    if (!moveEnt(e, Math.cos(a) * T.spd * 0.85 * dt, Math.sin(a) * T.spd * 0.85 * dt, e.r)) e.side = -sd;
    e.moving = true; return;
  }
  if (e.kind === 'goblin' || e.kind === 'archer') {
    e.cd -= dt;
    if (e.sub === 'aim') {
      e.t -= dt;
      if (e.t <= 0) { B.push({ x: e.x, y: e.y - 18, vx: Math.cos(ang) * T.rock, vy: Math.sin(ang) * T.rock, l: 2.8, dmg: 1, rock: e.kind === 'goblin' ? 1 : 0, arr: e.kind === 'archer' ? Math.atan2(p.y - e.y, p.x - e.x) : 0 }); e.sub = ''; e.cd = rr(T.cd[0], T.cd[1]); e.backT = 0.8; }
      return;
    }
    if (e.sub === 'stab') {
      e.t -= dt;
      if (e.t <= 0.1 && !e.hitDone) { e.hitDone = 1; if (d < e.r + 40) damagePlayer(1, e.x, e.y); }
      if (e.t <= 0) { e.sub = ''; e.cd = 1.2; e.hitDone = 0; }
      return;
    }
    e.backT = Math.max(0, (e.backT || 0) - dt);
    if (d < 56 && e.cd <= 0) { e.sub = 'stab'; e.t = 0.62; e.hitDone = 0; return; }
    if (d < T.near && e.backT > 0) {          // a short step back after a throw, slower than you, and never into a wall
      const a = ang + Math.PI;
      if (moveEnt(e, Math.cos(a) * T.back * dt, Math.sin(a) * T.back * dt, e.r)) e.moving = true;
      else { e.backT = 0; e.cd = Math.min(e.cd, 0.3); }
    } else if (d < T.near) {                    // close: fight it out
      if (d > 44) { moveEnt(e, Math.cos(ang) * T.spd * dt, Math.sin(ang) * T.spd * dt, e.r); e.moving = true; }
      if (e.cd <= 0) { e.sub = 'stab'; e.t = 0.62; e.hitDone = 0; }
    } else if (d < T.far) {
      const a2 = ang + Math.PI / 2 * (Math.sin(e.ph + time * 0.6) > 0 ? 1 : -1);
      moveEnt(e, Math.cos(a2) * 22 * dt, Math.sin(a2) * 22 * dt, e.r); e.moving = true;
      if (e.cd <= 0) { e.sub = 'aim'; e.t = T.aim; }
    } else { moveEnt(e, Math.cos(ang) * T.spd * dt, Math.sin(ang) * T.spd * dt, e.r); e.moving = true; }
    return;
  }
  if (e.kind === 'boar') {
    if (e.sub === '' || e.sub === 'stalk') {
      e.sub = 'stalk'; e.t -= dt;
      if (d > 175) { moveEnt(e, Math.cos(ang) * T.spd * dt, Math.sin(ang) * T.spd * dt, e.r); e.moving = true; }
      else { const a2 = ang + Math.PI / 2 * (e.side || 1); moveEnt(e, Math.cos(a2) * 30 * dt, Math.sin(a2) * 30 * dt, e.r); e.moving = true; }
      if (d < 215 && e.t <= 0) { e.sub = 'wind'; e.t = T.wind; e.dir = ang; e.side = -(e.side || 1); }
    } else if (e.sub === 'wind') {
      e.t -= dt; if (e.t > 0.25) e.dir = ang;
      e.tele = 1 - e.t / T.wind;
      if (e.t <= 0) { e.sub = 'charge'; e.t = T.chargeT; e.hit = false; e.tele = 0; }
    } else if (e.sub === 'charge') {
      e.t -= dt; const step = T.charge * dt, bx = e.x, by = e.y;
      moveEnt(e, Math.cos(e.dir) * step, Math.sin(e.dir) * step, e.r); e.moving = true; e.fx = Math.cos(e.dir) > 0 ? 1 : -1;
      if (!e.hit && dist(e.x, e.y, p.x, p.y) < e.r + 10) { e.hit = true; damagePlayer(T.dmg, e.x, e.y); }
      if (dist(e.x, e.y, bx, by) < step * 0.35) { e.sub = 'stun'; e.t = T.stun * 1.8; burst(e.x, e.y - 10, '#c8cdd6', 10, 90); e.kx = -Math.cos(e.dir) * 60; e.ky = -Math.sin(e.dir) * 60; }
      else if (e.t <= 0) { e.sub = 'stun'; e.t = T.stun; }
    } else if (e.sub === 'stun') {
      e.t -= dt; if (e.t <= 0) { e.sub = 'stalk'; e.t = rr(0.8, 1.5); }
    }
    return;
  }
  if (e.kind === 'brute') {
    if (e.sub === '') {
      if (d > 64) { moveEnt(e, Math.cos(ang) * T.spd * dt, Math.sin(ang) * T.spd * dt, e.r); e.moving = true; }
      else { e.sub = 'wind'; e.t = T.wind; }
    } else if (e.sub === 'wind') {
      e.t -= dt; e.tele = 1 - e.t / T.wind;
      if (e.t <= 0) { e.sub = 'rec'; e.t = T.rec; e.tele = 0; e.ring = 0.35; e.ringR = T.slam; burst(e.x, e.y - 4, '#c8cdd6', 14, 110); if (dist(e.x, e.y, p.x, p.y) < T.slam + 6) damagePlayer(T.dmg, e.x, e.y); }
    } else if (e.sub === 'rec') { e.t -= dt; if (e.t <= 0) e.sub = ''; }
  }
}
function aiBoss(e, dt) {
  const bd = BOSSES[e.bi], d = dist(e.x, e.y, p.x, p.y), ang = Math.atan2(p.y - e.y, p.x - e.x), ph2 = e.hp < e.max * 0.5;
  e.fl = Math.max(0, e.fl - dt); e.burst -= dt; e.ring = Math.max(0, (e.ring || 0) - dt); e.fx = Math.cos(ang) > 0 ? 1 : -1;
  if (e.sub === 'chase') {
    const sp = bd.spd * (ph2 ? 1.4 : 1); e.x += Math.cos(ang) * sp * dt; e.y += Math.sin(ang) * sp * dt;
    e.tm -= dt; if (e.tm <= 0) { e.sub = 'wind'; e.tw = 0.7; e.dir = ang; }
  } else if (e.sub === 'wind') { e.tw -= dt; if (e.tw <= 0) { e.sub = 'dash'; e.td = 0.45; } }
  else {
    e.x += Math.cos(e.dir) * bd.dash * dt; e.y += Math.sin(e.dir) * bd.dash * dt; e.td -= dt;
    if (e.td <= 0) {
      e.sub = 'chase'; e.tm = ph2 ? 2.2 : 3.2;
      if (bd.extra === 'slam') { e.ring = 0.4; e.ringR = 95; burst(e.x, e.y - 4, '#c8cdd6', 18, 130); bump(0.05, 6); if (dist(e.x, e.y, p.x, p.y) < 101) damagePlayer(bd.dmg, e.x, e.y); }
    }
  }
  if (e.burst <= 0) {
    e.burst = ph2 ? 2.2 : 3.5; const n = ph2 ? bd.n + 4 : bd.n, o = Math.random() * 6.2832;
    for (let i = 0; i < n; i++) { const a = o + i * 6.2832 / n; B.push({ x: e.x, y: e.y - 20, vx: Math.cos(a) * bd.bullet, vy: Math.sin(a) * bd.bullet, l: 4, dmg: 1 }); }
  }
  if (bd.extra === 'aim') {
    e.aimT = (e.aimT == null ? 2 : e.aimT) - dt;
    if (e.aimT <= 0) { e.aimT = ph2 ? 1.5 : 2.4; for (let k = -1; k <= 1; k++) { const a = ang + k * 0.24; B.push({ x: e.x, y: e.y - 20, vx: Math.cos(a) * bd.bullet * 1.25, vy: Math.sin(a) * bd.bullet * 1.25, l: 3, dmg: 1 }); } }
  }
  if (bd.extra === 'summon') {
    e.sumT = (e.sumT == null ? 5 : e.sumT) - dt;
    if (e.sumT <= 0) {
      e.sumT = ph2 ? 6 : 9;
      if (E.filter(q => q.kind === 'slime').length < 5) for (let k = 0; k < 2; k++) { const q = mkEnemy('slime', e.x + rr(-50, 50), e.y + rr(20, 60), null); q.st = 'fight'; q.al = 0.4; E.push(q); burst(q.x, q.y - 8, '#8ae884', 8, 60); }
    }
  }
  const bb = M.boss; e.x = clamp(e.x, bb.x0 + e.r, bb.x1 - e.r); e.y = clamp(e.y, bb.y0 + e.r + 10, bb.y1 - e.r);
  if (d < e.r + 10) damagePlayer(bd.dmg, e.x, e.y);
}
function spawnBoss() {
  const bd = BOSSES[curD.boss | 0];
  E.push({ boss: true, awake: false, kind: 'boss', bi: curD.boss | 0, theme: bd.theme, name: bd.name, x: M.boss.sx, y: M.boss.sy, hp: bd.hp, max: bd.hp, r: 26, fl: 0, kx: 0, ky: 0, fx: 1, ph: 0, sub: 'chase', tm: 3, tw: 0, td: 0, dir: 0, burst: 3.5, al: 0 });
}
const inBossRoom = () => mode === 'dun' && M.boss && p.x > M.boss.x0 && p.x < M.boss.x1 && p.y > M.boss.y0 && p.y < M.boss.y1 + 24;
const DS = () => (S.duns[curD.id] || (S.duns[curD.id] = { open: {}, rooms: {}, tr: 0 }));
const partCount = () => BOSSES.reduce((a, b) => a + (S.parts[b.id] ? 1 : 0), 0);
function openDoor(d, quiet) {
  for (const t of d.tiles) M.T[t[1] * M.MW + t[0]] = 20;
  DS().open[d.id] = 1;
  if (!quiet) { for (const t of d.tiles) burst(t[0] * TS + 16, t[1] * TS + 16, '#d9a066', 10, 80); bump(0.05, 3); say('A door opens!', 3); save(); }
}
function buildBridge(quiet) {
  for (const t of M.bridge) M.T[t[1] * M.MW + t[0]] = 10;
  const c = M.puz.find(q => q.id === 'c1'); if (c) c.lit = true;
  DS().open.c1 = 1; if (!quiet) { say('A bridge slides out over the water!', 3); save(); }
}
function dunRoomClear(c) {
  DS().rooms[c.room] = 1;
  const d = M.doors.find(q => q.kind === 'kill' && q.room === c.room);
  if (d && !DS().open[d.id]) openDoor(d); else say('Room cleared!', 2);
  save();
}
function puzHit(pz) {
  if (pz.lit) return;
  pz.lit = true; burst(pz.x, pz.y - 20, pz.type === 'crystal' ? '#7fc8ff' : '#ffd36a', 14, 90); bump(0.05, 3);
  if (pz.type === 'crystal') buildBridge();
  else {
    const left = M.puz.filter(q => q.type === 'brazier' && !q.lit).length;
    if (left === 0) openDoor(M.doors.find(d => d.kind === 'braz')); else say('Brazier lit! ' + left + ' left.', 2);
  }
}
function nearPuz(rc, types) {
  let best = null, bd = 1e9;
  if (M.puz) for (const pz of M.puz) if (!pz.lit && types.indexOf(pz.type) >= 0) { const d = dist(p.x, p.y, pz.x, pz.y - 12); if (d < rc && d < bd) { bd = d; best = pz; } }
  return best;
}
function enterDungeon(def) {
  if (mode === 'dun') return;
  flushLoot();
  def = def || ENTR[0]; curD = def; fish = null; p.drink = 0;
  STASH = { E, B }; mode = 'dun'; DGD = buildDungeon(def); ART.dtheme = DGD.theme; DGD.ogrid = []; DGD.dgrid = []; DGD.dead = []; M = DGD; E = []; B = []; PB = [];
  for (const d of M.doors) if (DS().open[d.id]) openDoor(d, true);
  if (DS().open.c1) buildBridge(true);
  if (DS().open.d4) for (const q of M.puz) if (q.type === 'brazier') q.lit = true;
  if (DS().open.d3) { const k = M.picks.find(q => q.type === 'key'); if (k) k.gone = true; }
  if (DS().tr) { const k = M.picks.find(q => q.type === 'treasure'); if (k) k.gone = true; }
  for (const r of M.rooms) {
    if (DS().rooms[r.id]) continue;
    const pc = { room: r.id, dun: true, wild: true, members: [], alive: 0, comp: [], x: 0, y: 0, id: -1 - r.id };
    for (const [kind, tx, ty] of r.enemies) { const e = mkEnemy(kind, tx * TS + 16, ty * TS + 16, pc); E.push(e); pc.members.push(e); pc.alive++; }
  }
  p.x = M.start[0]; p.y = M.start[1]; p.inv = 1; p.vx = p.vy = 0; stick = null; setView(CFG.viewTiles);
  if (M.boss) spawnBoss();
  say(def.kind === 'hid' ? 'A hidden dungeon! There is a treasure at the end.' : 'You enter ' + def.name + '...', 3.5);
}
function leaveDungeon() {
  if (mode !== 'dun') return;
  flushLoot();
  mode = 'over'; M = OWD; DGD = null; ART.dtheme = 0; E = STASH ? STASH.E : []; B = []; PB = []; STASH = null; setView(CFG.viewTiles);
  p.x = curD.x; p.y = curD.y + 46; p.inv = 1; p.exitCd = 1.5; save();
}


// ---------------------------------------------------------------- sound (all synthesised, no files)
let AC_ = null, MUTED = false, mus = { next: 0, step: 0, theme: '' };
try { MUTED = localStorage.getItem('testapp2_mute') === '1'; } catch (e) {}
function audio() { if (!AC_) { try { AC_ = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (AC_.state === 'suspended') AC_.resume(); return AC_; }
function tone(f0, f1, dur, type, vol, delay) {
  const a = AC_; if (!a || MUTED) return; const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, f0, f1, vol, delay) {
  const a = AC_; if (!a || MUTED) return; const t = a.currentTime + (delay || 0), n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(); s.buffer = buf; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1 || f0), t + dur);
  const g = a.createGain(); g.gain.setValueAtTime(vol || 0.2, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(a.destination); s.start(t);
}
let sfxT = {};
function sfxPlay(k) {
  if (MUTED || !audio()) return; const now = performance.now(); if (sfxT[k] && now - sfxT[k] < 60) return; sfxT[k] = now;
  switch (k) {
    case 'swing': noise(0.14, 900, 2400, 0.12); break;
    case 'hit': tone(190, 70, 0.12, 'square', 0.12); noise(0.08, 1800, 600, 0.12); break;
    case 'kill': tone(300, 90, 0.25, 'triangle', 0.16); noise(0.2, 1400, 300, 0.12); break;
    case 'hurt': tone(220, 110, 0.22, 'sawtooth', 0.14); break;
    case 'pick': tone(880, 1320, 0.09, 'sine', 0.12); tone(1320, 1760, 0.09, 'sine', 0.1, 0.07); break;
    case 'chop': noise(0.07, 500, 250, 0.2); tone(150, 80, 0.08, 'square', 0.08); break;
    case 'mine': tone(1500, 900, 0.07, 'square', 0.07); noise(0.05, 3000, 1500, 0.1); break;
    case 'roll': noise(0.25, 300, 1200, 0.14); break;
    case 'shoot': tone(700, 300, 0.1, 'triangle', 0.1); noise(0.08, 2500, 1200, 0.08); break;
    case 'build': tone(200, 120, 0.08, 'square', 0.12); tone(260, 150, 0.08, 'square', 0.12, 0.12); tone(523, 784, 0.25, 'triangle', 0.12, 0.26); break;
    case 'heal': tone(440, 880, 0.35, 'sine', 0.14); tone(660, 1320, 0.35, 'sine', 0.1, 0.1); break;
    case 'level': [523, 659, 784, 1047].forEach((f, i) => tone(f, 0, 0.22, 'triangle', 0.14, i * 0.09)); break;
    case 'rumble': noise(1.6, 120, 50, 0.4); tone(55, 38, 1.8, 'sine', 0.25); break;
    case 'door': noise(0.5, 200, 90, 0.25); tone(90, 60, 0.5, 'sawtooth', 0.08); break;
    case 'fanfare': [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0, 0.3, 'triangle', 0.15, i * 0.12)); break;
    case 'click': tone(660, 0, 0.04, 'square', 0.05); break;
    case 'splash': noise(0.25, 1200, 500, 0.12); break;
  }
}
const SCALE = [0, 2, 4, 7, 9];
function musicTick() {
  if (MUTED || !AC_ || AC_.state !== 'running' || document.hidden) return;
  const th = mode === 'dun' ? 'dun' : (typeof zoneName === 'function' && /Forest|Quarry|Swamp|Highlands/.test(zoneName()) ? 'wild' : 'calm');
  if (th !== mus.theme) { mus.theme = th; mus.step = 0; }
  const t = AC_.currentTime; if (mus.next < t - 0.5) mus.next = t + 0.1;
  while (mus.next < t + 0.4) {
    const st = mus.step++, dl = mus.next - t, root = th === 'dun' ? 110 : th === 'wild' ? 146.8 : 196;
    if (th === 'calm') {
      if (st % 8 === 0) { const c = [0, 5, 3, 7][(st >> 3) % 4]; [0, 4, 7].forEach(o => tone(root * Math.pow(2, (c + o) / 12) / 2, 0, 3.6, 'sine', 0.035, dl)); }
      if (Math.random() < 0.55) tone(root * 2 * Math.pow(2, SCALE[Math.floor(Math.random() * 5)] / 12), 0, 0.9, 'triangle', 0.045, dl);
      mus.next += 0.46;
    } else if (th === 'wild') {
      if (st % 8 === 0) { const c = [0, 3, 5, 3][(st >> 3) % 4]; [0, 3, 7].forEach(o => tone(root * Math.pow(2, (c + o) / 12) / 2, 0, 3.4, 'sine', 0.04, dl)); }
      if (st % 2 === 0 && Math.random() < 0.7) tone(root * 2 * Math.pow(2, [0, 3, 5, 7, 10][Math.floor(Math.random() * 5)] / 12), 0, 0.5, 'triangle', 0.045, dl);
      mus.next += 0.4;
    } else {
      if (st % 8 === 0) tone(root, 0, 3.8, 'sawtooth', 0.025, dl), tone(root * 1.498, 0, 3.8, 'sine', 0.03, dl);
      if (st % 4 === 2 && Math.random() < 0.5) tone(root * 4 * Math.pow(2, [0, 1, 3, 7][Math.floor(Math.random() * 4)] / 12), 0, 1.2, 'sine', 0.03, dl);
      mus.next += 0.55;
    }
  }
}
setInterval(musicTick, 200);
function toggleMute() { MUTED = !MUTED; try { localStorage.setItem('testapp2_mute', MUTED ? '1' : '0'); } catch (e) {} if (!MUTED) { audio(); sfxPlay('pick'); } }
window.addEventListener('pointerdown', audio, { passive: true }); window.addEventListener('keydown', audio);

// ---------------------------------------------------------------- update
function inputVec() {
  if (cine) return [0, 0];
  let ix = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), iy = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
  if (stick) { const dx = stick.x - stick.ox, dy = stick.y - stick.oy, m = Math.hypot(dx, dy); if (m > 3) { ix += dx / m; iy += dy / m; } }
  const m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; }
  return [ix, iy];
}
function gateHint(ix, iy) {
  if (hintT > 0) return;
  for (const k of [[ix * 18, iy * 14], [ix * 18, 0], [0, iy * 14]]) {
    const tx = Math.floor((p.x + k[0]) / TS), ty = Math.floor((p.y + k[1]) / TS), t = tileAt(tx, ty);
    if ((t === 8 || t === 9) && !gateOpenAt(tx, ty)) { say(M.gates[ty * M.MW + tx].txt, 3); hintT = 3; return; }
  }
}
function startDodge() {
  if (panel !== 'none' || p.hp <= 0) return;
  const D = CFG.dodge; fish = null; if (p.dodgeCd <= 0) sfxPlay('roll');
  if (p.dodge > 0 || p.dodgeCd > 0) { p.dBuf = D.buffer; return; }
  p.drink = 0;     // pressed a bit early: it fires as soon as the roll is over
  let [ix, iy] = inputVec(); const m = Math.hypot(ix, iy);
  if (m < 0.2) { ix = p.fx; iy = 0; } else { ix /= m; iy /= m; }
  p.dx = ix; p.dy = iy; p.da = Math.atan2(iy, ix); if (Math.abs(ix) > 0.2) p.fx = ix > 0 ? 1 : -1;
  p.dodge = D.t; p.dodgeCd = D.t + D.cd * (curA() ? curA().rc : 1); p.dBuf = 0;                  // i-frames are on from this very moment
  burst(p.x, p.y - 4, '#e8dcb0', 5, 50);
}
function toggleRanged() { S.ranged = !S.ranged; p.toolT = 0; say(S.ranged ? (useBow() ? 'Bow: shoots the nearest enemy (arrows from your quiver)' : 'Throwing stones (1 stone per throw)') : 'Melee: ' + weaponName(), 2); }
function stations() {
  const bx = BASEP.x, by = BASEP.y;
  return [{ id: 'bench', x: bx + 78, y: by + 10, label: 'CRAFT' }, { id: 'chest', x: bx - 78, y: by + 10, label: 'CHEST' },
    { id: 'board', x: bx + 130, y: by - 44, label: 'QUESTS' }, { id: 'tent', x: bx - 130, y: by - 44, label: 'REST' },
    { id: 'shrine', x: bx, y: by - 86, label: 'STATS' }, { id: 'fire', x: bx, y: by - 20, label: 'COOK' }];
}
const built = id => !!S.built[id];
const canBuild = id => { const b = CFG.build[id]; return !!b && !built(id) && (!b.need || built(b.need)); };
function buildStation(id) {
  const b = CFG.build[id]; if (!canBuild(id)) return false; if (canAfford(b.c)) sfxPlay('build');
  if (!canAfford(b.c)) { say('To build the ' + b.n + ' you need ' + costStr(b.c) + '.', 3.5); return false; }
  pay(b.c); S.built[id] = 1; const st = stations().find(q => q.id === id);
  if (st) { burst(st.x, st.y - 14, '#ffe9a8', 22, 110); bump(0.04, 3); }
  say(b.n + ' built! ' + (b.next || ''), 5); save(); return true;
}
// ---- the cabin in the middle of the forest: repair it, furnish it, then move the whole base in
const CABIN_C = { repair: { wood: 14, stone: 8 }, furnish: { wood: 10, stone: 6 } };
function applyBase(first) {
  const t = S.moved ? CABIN_T : BEACH_T, pp = S.moved ? CABIN_P : BEACH_P;
  BASE_T.x = t.x; BASE_T.y = t.y; BASEP.x = pp.x; BASEP.y = pp.y;
  if (first !== false && S.moved && mode === 'over') { p.x = BASEP.x; p.y = BASEP.y + 56; }
}
function cabinSpot() {
  return null;
}
function cabinSpotOld() {
  const x = CABIN_P.x, y = CABIN_P.y - 106;
  if (!S.cabinClear) return { id: 'cabin', x, y, label: 'CABIN', off: true, title: 'A ruined cabin. Squatters live here - clear them out first!' };
  if (S.cabin < 1) return { id: 'cabin', x, y, label: 'REPAIR', cost: CABIN_C.repair, title: 'Repair the cabin roof and floor' };
  if (S.cabin < 2) return { id: 'cabin', x, y, label: 'FURNISH', cost: CABIN_C.furnish, title: 'Set up a new tent and chest inside' };
  return null;
}
function moveSpot() { return null; }
function moveSpotOld() { return { id: 'move', x: BEACH_P.x, y: BEACH_P.y + 62, label: 'MOVE IN' }; }
function moveIn() {
  S.moved = 1; applyBase(false); p.x = BASEP.x; p.y = BASEP.y + 56; p.vx = p.vy = 0; stick = null; panel = 'none';
  burst(p.x, p.y - 30, '#ffe9a8', 30, 140); bump(0.06, 4); say('You moved in! Your chest and everything you built came along. The beach camp is just an old camp now.', 7); save();
}
function useCabin() {
  const c = cabinSpot(); if (!c || c.off) { say(c ? c.title : '', 4); return; }
  if (!canAfford(c.cost)) { say('You need ' + costStr(c.cost) + ' (bag and chest count).', 4); return; }
  pay(c.cost); S.cabin++; burst(c.x, c.y + 20, '#ffe9a8', 26, 120); bump(0.05, 3);
  say(S.cabin === 1 ? 'The cabin is repaired! Now furnish it.' : 'The cabin is ready! Go back to the beach camp and press MOVE IN.', 6); save();
}
// ---- the guided start: a chain of small goals with an arrow
const nearestPick = type => { let b = null, bd = 1e9; if (M && M.picks) for (const k of M.picks) { if (k.gone || k.type !== type) continue; const d = dist(k.x, k.y, p.x, p.y); if (d < bd) { bd = d; b = k; } } return b ? { x: b.x, y: b.y } : null; };
const stPos = id => { const st = stations().find(q => q.id === id); return st ? { x: st.x, y: st.y } : null; };
const cabinPos = () => ({ x: CABIN_P.x, y: CABIN_P.y - 106 });
const GUIDE = [
  { txt: () => 'Collect 6 sticks on the beach (' + Math.min(6, have('wood')) + '/6)', done: () => built('bench') || have('wood') >= 6, tgt: () => nearestPick('stick'), rew: {} },
  { txt: () => 'Build the craft bench at the glowing spot', done: () => built('bench'), tgt: () => stPos('bench'), rew: { glass: 5 } },
  { txt: () => 'Collect 10 sticks for a chest (' + Math.min(10, have('wood')) + '/10)', done: () => built('chest') || have('wood') >= 10, tgt: () => nearestPick('stick'), rew: {} },
  { txt: () => 'Build the chest to store your things safely', done: () => built('chest'), tgt: () => stPos('chest'), rew: { glass: 5, stone: 3 } },
  { txt: () => 'Craft a stone axe and pickaxe at the bench (wood ' + Math.min(11, have('wood')) + '/11, stone ' + Math.min(8, have('stone')) + '/8)', done: () => S.lv.axe >= 1 && S.lv.pick >= 1, tgt: () => (have('wood') < 11 ? nearestPick('stick') : have('stone') < 8 ? nearestPick('pebble') : stPos('bench')), rew: { glass: 10 } },
  { txt: () => 'Follow the path north over the grassland to the ritual place', done: () => !!S.ritualSeen, tgt: () => ({ x: CAVEP.x, y: CAVEP.y + 150 }), rew: { glass: 10 } },
  { txt: () => 'The forest is open now! Go west and look for the Slime King', done: () => zoneAt(Math.floor(p.x / TS), Math.floor(p.y / TS)) === 'Forest', tgt: () => forestGate(), rew: { glass: 10 } }
];
let cine = null;
function forestGate() {
  if (!OWD) return null; let sx_ = 0, sy_ = 0, n = 0;
  for (const k in OWD.gates) if (OWD.gates[k].k === 'st') { sx_ += (k % OWD.MW) * TS + 16; sy_ += Math.floor(k / OWD.MW) * TS + 16; n++; }
  return n ? { x: sx_ / n, y: sy_ / n } : null;
}
// the opening cutscene: the camera rises to the great gate, a sigil flashes above it, then it pans to the forest pass and that opens
const CT = { up: 1.6, sig0: 1.6, sig1: 4.2, toF: 4.2, open: 6.2, back: 8.0, end: 10.2 };
function updateCine(dt) {
  const c = cine, gp = forestGate() || { x: p.x, y: p.y }; c.t += dt;
  if (c.t > CT.sig0 && c.t < CT.sig1) { shake = Math.max(shake, 1.2); if (!c.hum) { c.hum = 1; sfxPlay('rumble'); } }
  if (c.t >= CT.open - 1.2 && c.t < CT.open) shake = Math.max(shake, 2.5 + (c.t - CT.open + 1.2) * 2);
  if (c.t >= CT.open && !c.open) { c.open = 1; S.forestOpen = 1; shake = 7; burst(gp.x, gp.y, '#b9a98a', 60, 160); burst(gp.x + 40, gp.y + 30, '#8a7a5a', 30, 120); burst(gp.x - 40, gp.y - 30, '#8a7a5a', 30, 120); sfxPlay('rumble'); }
  if (c.open && c.t < CT.open + 1.4) shake = Math.max(shake, 3);
  if (c.t >= CT.end) { cine = null; S.ritualSeen = 1; say('Four altars before the great gate... "Bring four relics from the guardians of the land." The forest is open now.', 9); save(); }
}
function cineCam() {
  const gp = forestGate() || { x: p.x, y: p.y }, G0 = { x: CAVEP.x, y: CAVEP.y - 40 }, t = cine.t, e = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const mix = (a, b, u) => [a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u];
  if (t < CT.up) return mix(p, G0, e(t / CT.up));
  if (t < CT.toF) return mix(G0, G0, 0);
  if (t < CT.open) return mix(G0, gp, e((t - CT.toF) / (CT.open - CT.toF - 0.3)));
  if (t < CT.back) return [gp.x, gp.y];
  return mix(gp, p, e((t - CT.back) / (CT.end - CT.back - 0.2)));
}
// the sigil over the gate during the cutscene: fades in, blinks, fades out
function drawSigil() {
  if (!cine || cine.t < CT.sig0 || cine.t > CT.sig1 + 0.4) return;
  const t = cine.t - CT.sig0, a = Math.min(1, t / 0.5) * Math.min(1, (CT.sig1 + 0.4 - cine.t) / 0.6), bl = 0.55 + 0.45 * Math.abs(Math.sin(t * 5.5));
  ctx.globalAlpha = Math.max(0, a * bl); ART.sprite('sigil', CAVEP.x, CAVEP.y - 104 - Math.sin(t * 2) * 2, {}); ctx.globalAlpha = 1;
  if (Math.random() < 0.3) parts.push({ x: CAVEP.x + rr(-18, 18), y: CAVEP.y - 104 + rr(-18, 18), vx: rr(-20, 20), vy: rr(-40, -10), l: rr(0.4, 0.8), c: '#ffe08a', s: rr(1.6, 2.8) });
}
function guideStep() { return S.gd >= GUIDE.length ? null : GUIDE[S.gd]; }
function runGuide() {
  if (mode !== 'over') return;
  let n = 0;
  while (S.gd < GUIDE.length && GUIDE[S.gd].done() && n++ < 6) {
    const g = GUIDE[S.gd], r = g.rew || {}; S.gd++;
    if (r.glass) addGlass(r.glass, p.x, p.y); if (r.stone) S.chest.stone += r.stone;
    say('Goal done!' + (r.glass ? ' +' + r.glass + ' glass' : '') + (S.gd < GUIDE.length ? ' Next: ' + GUIDE[S.gd].txt() : ''), 5); save();
  }
}
function drawGuide() {
  const g = guideStep(); if (!g || mode !== 'over' || panel !== 'none') return;
  const t = g.tgt(); if (!t) return;
  ART.sprite('guide', t.x, t.y - 40, {});
  const d = dist(p.x, p.y, t.x, t.y);
  if (d > 130) { const a = Math.atan2(t.y - p.y, t.x - p.x), bx = p.x + Math.cos(a) * 62, by = p.y - 14 + Math.sin(a) * 40; const pu = Math.sin(Date.now() / 160) * 2.5; ART.sprite('pointer', bx - Math.cos(a) * 8 + Math.cos(a) * pu, by - Math.sin(a) * 8 + Math.sin(a) * pu, { ang: a }); }
}
// four altars in front of the great gate, one per guardian relic (offsets from CAVEP)
const ALTARS = [[-112, 22], [-62, 40], [62, 40], [112, 22]];
function gateSpot() { return { id: 'gate', x: CAVEP.x, y: CAVEP.y + 14, label: 'GATE' }; }
function nearStation() {
  if (mode !== 'over' || panel !== 'none' || fish) return null;
  if (!S.moved) { const c = cabinSpot(); if (c && dist(p.x, p.y, c.x, c.y) < 86) return c; }
  let best = null, bd = 64;
  for (const s of stations()) { if (!built(s.id) && !canBuild(s.id)) continue; const d = dist(p.x, p.y, s.x, s.y); if (d < bd) { bd = d; best = s; } }
  if (!best && dist(p.x, p.y, CAVEP.x, CAVEP.y + 14) < 80) return gateSpot();
  return best;
}
function useStation(s) {
  stick = null;
  if (s.id === 'gate') { panel = 'gate'; gateMsg = false; return; }
  if (s.id === 'cabin') { useCabin(); return; }
  if (s.id === 'move') { moveIn(); return; }
  if (!built(s.id)) { buildStation(s.id); return; }
  if (s.id === 'bench') panel = 'bench'; else if (s.id === 'chest') panel = 'chest'; else if (s.id === 'board') panel = 'quests'; else if (s.id === 'shrine') panel = 'stats';
  else if (s.id === 'fire') cookFish(); else sleep();
}
const BUFF_KIND = { sea: 'spd', river: 'dmg', swamp: 'hp' }, BUFF_AMT = { spd: [8, 14, 20], dmg: [1, 2, 3], hp: [1, 2, 3] };
const buffOf = f => ({ k: BUFF_KIND[f.pool], a: BUFF_AMT[BUFF_KIND[f.pool]][f.r] });
const buffTxt = f => { const b = buffOf(f); return b.k === 'spd' ? '+' + b.a + '% speed' : b.k === 'dmg' ? '+' + b.a + ' damage' : '+' + b.a + ' max health'; };
const buffNow = () => { const f = S.buff && FISH.find(q => q.id === S.buff); return f ? buffOf(f) : null; };
const fishCount = () => { let n = 0; for (const k in S.fbag) n += S.fbag[k]; return n; };
function cookFish() {
  if (S.buff) { const f = FISH.find(q => q.id === S.buff); say('You are already full of ' + f.n + ' (' + buffTxt(f) + '). It lasts until you die or rest.', 4); return; }
  const have = FISH.filter(f => S.fbag[f.id] > 0).sort((a, b) => b.r - a.r)[0];
  if (!have) { say('Catch fish with a fishing rod, then cook one here for a boost on your next trip.', 4); return; }
  S.fbag[have.id]--; S.buff = have.id; 
  say('Cooked and ate ' + have.n + '! ' + buffTxt(have) + ' until you die or rest.', 5); burst(BASEP.x, BASEP.y - 30, '#ffb060', 14, 70); p.hp = Math.min(maxHp(), p.hp + (buffOf(have).k === 'hp' ? buffOf(have).a : 0)); save();
}
// ---- healing flask
function startHeal() {
  if (panel !== 'none' || p.hp <= 0 || p.drink > 0 || p.dodge > 0 || fish) return;
  if (p.hp >= maxHp()) { say('You are at full health.', 1.5); return; }
  if (S.fl <= 0) { say('The flask is empty. Rest at the tent to refill it.', 3); return; }
  p.drinkK = 'flask'; p.drink = CFG.flask.drink;
}
function finishHeal() {
  S.fl--; sfxPlay('heal'); const h = flaskHeal();
  p.hp = Math.min(maxHp(), p.hp + h); float(p.x, p.y - 36, '+' + h, '#7fe08a'); burst(p.x, p.y - 14, '#7fe08a', 10, 60); save();
}
// ---- fishing: cast, wait for the bite, hook it, then tap in the green zone
function nearWater() {
  if (mode !== 'over') return null;
  const tx0 = Math.floor(p.x / TS), ty0 = Math.floor(p.y / TS); let best = null, bd = 60;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    if (tileAt(tx0 + dx, ty0 + dy) !== 6) continue;
    const wx = (tx0 + dx) * TS + 16, wy = (ty0 + dy) * TS + 16, d = dist(p.x, p.y, wx, wy);
    if (d < bd) { bd = d; best = { x: wx, y: wy }; }
  }
  return best;
}
function fishPool() { const z = zoneAt(Math.floor(p.x / TS), Math.floor(p.y / TS)); return z === 'Beach' || z === 'Pass' ? 'sea' : z === 'Swamp' ? 'swamp' : 'river'; }
function canFish() {
  if (mode !== 'over' || !S.lv.rod || panel !== 'none' || fish || p.dodge > 0 || p.drink > 0 || p.hp <= 0) return null;
  for (const e of E) if (!PASSIVE[e.kind] && dist(e.x, e.y, p.x, p.y) < 170) return null;
  return nearWater();
}
function startFish() {
  const w = canFish(); if (!w) return;
  stick = null; p.vx = p.vy = 0; const a = Math.atan2(w.y - p.y, w.x - p.x);
  fish = { st: 'wait', t: rr(1.5, 4), x: w.x, y: w.y, a }; p.fx = Math.cos(a) > 0 ? 1 : -1; faceTo(a); p.faceT = 99;
}
function fishTap() {
  if (!fish) return;
  if (fish.st === 'wait') { fish = null; p.faceT = 0; say('Too early! Wait for the bite.', 2); }
  else if (fish.st === 'bite') {
    const pool = FISH.filter(q => q.pool === fishPool()), roll = Math.random(), r = roll < 0.6 ? 0 : roll < 0.9 ? 1 : 2, sp = pool.find(q => q.r === r) || pool[0];
    fish = { st: 'reel', t: 3.4, x: fish.x, y: fish.y, a: fish.a, sp, w: [0.36, 0.26, 0.17][sp.r], c: rr(0.25, 0.75), cur: 0, ph: 0, spd: 2.2 + sp.r * 0.8 };
  } else if (fish.st === 'reel') {
    const ok = Math.abs(fish.cur - fish.c) < fish.w / 2, sp = fish.sp; fish = null; p.faceT = 0;
    if (ok) catchFish(sp); else say('It got away! Try again.', 2);
  }
}
function catchFish(sp) {
  const first = !S.fish[sp.id]; S.fish[sp.id] = (S.fish[sp.id] || 0) + 1; S.fbag[sp.id] = (S.fbag[sp.id] || 0) + 1; qEvent('fish', 1);
  float(p.x, p.y - 40, '+1 ' + sp.n, '#9fd8ff'); burst(p.x, p.y - 20, '#9fd8ff', 12, 80);
  if (first) { addGlass(10, p.x, p.y); say('New fish: ' + sp.n + '! It is in your Fish Book now.', 4); } else say('Caught a ' + sp.n + '!', 2.5);
  save();
}
function updateFish(dt) {
  if (!fish) return;
  if (fish.st === 'wait') { fish.t -= dt; if (fish.t <= 0) { fish.st = 'bite'; fish.t = 0.9; burst(fish.x, fish.y - 4, '#e8f6ff', 8, 50); } }
  else if (fish.st === 'bite') { fish.t -= dt; if (fish.t <= 0) { fish = null; p.faceT = 0; say('The fish got away.', 2); } }
  else { fish.t -= dt; fish.ph += dt * fish.spd; fish.cur = 0.5 + 0.5 * Math.sin(fish.ph); if (fish.t <= 0) { fish = null; p.faceT = 0; say('It got away!', 2); } }
}
// ---- the map you uncover while exploring
const MCH = 4, MCW = Math.ceil(MW0 / MCH), MCHn = Math.ceil(MH0 / MCH);
function revealMap() {
  if (mode !== 'over') return;
  const ex = S.explored; if (ex.length < MCW * MCHn) { ex.length = 0; for (let i = 0; i < MCW * MCHn; i++) ex.push(0); }
  const cx_ = Math.floor(p.x / TS / MCH), cy_ = Math.floor(p.y / TS / MCH);
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    if (dx * dx + dy * dy > 5) continue; const x = cx_ + dx, y = cy_ + dy; if (x < 0 || y < 0 || x >= MCW || y >= MCHn) continue; ex[y * MCW + x] = 1;
  }
}
const seenAt = (tx, ty) => S.showMap || !!S.explored[Math.floor(ty / MCH) * MCW + Math.floor(tx / MCH)];
const DIRS = ['r', 'dr', 'd', 'dl', 'l', 'ul', 'u', 'ur'];
function dirOf(a) { return DIRS[((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8]; }
function faceTo(a) { p.face = dirOf(a); p.faceT = 0.4; }
function updateTool() {                    // walk up to a tree or rock and the hero pulls out the axe or pickaxe
  if (mode !== 'over' || p.dodge > 0 || fish || time - (p.lastFight || -9) < 0.6) return;
  for (const e of E) if (!PASSIVE[e.kind] && Math.abs(e.x - p.x) < 150 && Math.abs(e.y - p.y) < 150) return;
  let best = null, bd = 1e9; const hr = Math.max(reach(), 38);
  forObjsNear(p.x, p.y, hr + 30, o => { if (o.dead || !hasTool(o)) return; const d = dist(p.x, p.y, o.x, o.y); if (d < hr + o.cr + 3 && d < bd) { bd = d; best = o; } });
  if (best) { p.toolT = time + 0.45; p.toolK = best.type === 'tree' ? 'axe' : 'pick'; }
}
function heldKind() {
  if (p.dodge > 0) return null;
  if (time < p.toolT) return p.toolK;
  if (fish) return 'rod';
  if (S.ranged) return useBow() ? 'bow' : 'stone';
  return curW().k;
}
function meleeAuto() {
  const rc = reach(), dm = dmg(); let tgt = null, best = 1e9;
  for (const e of E) { if (Math.abs(e.x - p.x) > rc + 40 || Math.abs(e.y - p.y) > rc + 40) continue; const d = dist(p.x, p.y, e.x, e.y); if (d < rc + e.r + 3 && d < best) { best = d; tgt = e; } }
  if (!tgt) {
    const pz = nearPuz(rc + 10, ['brazier', 'crystal']);          // lighting braziers in the dungeon
    if (!pz) return false;
    const a = Math.atan2(pz.y - 12 - p.y, pz.x - p.x); p.swA = a; p.sw = 0.14; p.cd = atkCd(); p.fx = Math.cos(a) > 0 ? 1 : -1; faceTo(a); p.toolT = 0; puzHit(pz); return true;
  }
  const a = Math.atan2(tgt.y - p.y, tgt.x - p.x);
  sfxPlay('swing'); p.swA = a; p.sw = 0.14; p.cd = atkCd(); p.fx = Math.cos(a) > 0 ? 1 : -1; faceTo(a); p.toolT = 0;
  for (const e of E.slice()) { const d = dist(p.x, p.y, e.x, e.y); if (d < rc + e.r + 3 && angDiff(Math.atan2(e.y - p.y, e.x - p.x), a) < 1.3) hitEnemy(e, dm); }
  return true;
}
function shootAuto() {
  const R_ = useBow() ? CFG.ranged.bow : CFG.ranged.stone; let tgt = null, best = 1e9;
  for (const e of E) { const d = dist(p.x, p.y, e.x, e.y); if (d < R_.range + e.r && d < best) { best = d; tgt = e; } }
  let pz = null; if (!tgt) pz = nearPuz(R_.range, ['crystal', 'brazier']);
  if (!tgt && !pz) return false;
  const ammo = useBow() ? 'arrows' : 'stone';
  if (S[ammo] <= 0) { if (hint2 <= 0) { say(useBow() ? 'Out of arrows! Craft more at the bench.' : 'You have no stones to throw!', 2.5); hint2 = 3; } return true; }
  S[ammo]--; p.toolT = 0;
  const a = pz ? Math.atan2(pz.y - 16 - (p.y - 14), pz.x - p.x) : Math.atan2(tgt.y - (tgt.boss ? 28 : 12) - (p.y - 14), tgt.x - p.x);
  PB.push({ x: p.x, y: p.y - 14, vx: Math.cos(a) * R_.spd, vy: Math.sin(a) * R_.spd, l: R_.range / R_.spd + 0.05, dmg: R_.dmg, arrow: useBow(), a });
  sfxPlay('shoot'); p.cd = R_.cd; p.fx = Math.cos(a) > 0 ? 1 : -1; p.sw = 0.14; p.swA = a; faceTo(a);
  return true;
}
function update(dt) {
  updateLoot(dt);
  if (cine) { updateCine(dt); stick = null; }
  else if (mode === 'over' && !S.ritualSeen && panel === 'none' && !fd && p.hp > 0 && dist(p.x, p.y, CAVEP.x, CAVEP.y) < 360) { cine = { t: 0 }; stick = null; }
  if (fd) { fd.t += dt; if (!fd.done && fd.t >= 0.6) { fd.done = true; sleepNow(); } if (fd.t >= 1.4) fd = null; return; }
  if (panel === 'ad') { adT -= dt; if (adT <= 0) { const f = adReward; adReward = null; panel = 'none'; if (f) f(); } return; }
  if (panel !== 'none') return;
  if (freeze > 0) { freeze -= dt; return; }
  time += dt; hintT -= dt; hint2 -= dt; gdT = (gdT || 0) - dt; if (gdT <= 0) { gdT = 0.4; runGuide(); } shake = Math.max(0, shake - dt * 22);
  S.boost = Math.max(0, S.boost - dt); p.inv = Math.max(0, p.inv - dt); p.exitCd = Math.max(0, p.exitCd - dt); p.cd -= dt; p.hcd -= dt; p.sw = Math.max(0, p.sw - dt);
  p.dodgeCd -= dt; p.dBuf = Math.max(0, p.dBuf - dt); p.faceT = Math.max(0, p.faceT - dt);
  if (p.hv > 0) { p.hv -= dt; if (p.hv <= 0) { p.hv = 0; const o = p.pend; p.pend = null; if (o && !o.dead && dist(p.x, p.y, o.x, o.y) < Math.max(reach(), 38) + o.cr + 12) hitObj(o, toolDmg(o)); } }
  const wasDodge = p.dodge > 0; p.dodge = Math.max(0, p.dodge - dt); if (wasDodge && p.dodge <= 0) p.post = CFG.dodge.post;
  if (p.dBuf > 0 && p.dodge <= 0 && p.dodgeCd <= 0) { p.dBuf = 0; startDodge(); }

  // the player: velocity-based so a roll glides into walking instead of stopping dead
  const [ix, iy] = fish ? [0, 0] : inputVec(), sp = speed() * (p.drink > 0 ? CFG.flask.slow : 1), D = CFG.dodge, im = Math.hypot(ix, iy);
  if (p.drink > 0) { p.drink -= dt; if (p.drink <= 0) { p.drink = 0; finishHeal(); } }
  updateFish(dt);
  mapT -= dt; if (mapT <= 0) { mapT = 0.3; revealMap(); }
  if (p.dodge > 0) {
    const u = 1 - p.dodge / D.t, e = 1 - Math.pow(1 - u, 1.5), s = D.speed * (1 - e) + sp * 1.1 * e;
    if (im > 0.2) { let d = Math.atan2(iy, ix) - p.da; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; const m = D.steer * dt; p.da += clamp(d, -m, m); }
    p.vx = Math.cos(p.da) * s; p.vy = Math.sin(p.da) * s; p.moving = false;
  } else {
    const k = p.post > 0 ? 5 : 16; p.post = Math.max(0, p.post - dt);
    p.vx += (ix * sp - p.vx) * Math.min(1, k * dt); p.vy += (iy * sp - p.vy) * Math.min(1, k * dt);
    p.moving = im > 0.05 || Math.hypot(p.vx, p.vy) > 30;
    if (p.faceT <= 0 && Math.hypot(p.vx, p.vy) > 20) { const fa = Math.atan2(p.vy, p.vx), cur = DIRS.indexOf(p.face) * Math.PI / 4; if (angDiff(fa, cur) > 0.55) p.face = dirOf(fa); }
    if (p.moving) { p.walk += dt * 10; if (Math.abs(p.vx) > 12) p.fx = p.vx > 0 ? 1 : -1; if (im > 0.05) gateHint(ix, iy); }
  }
  const bx0 = p.x, by0 = p.y;
  moveEnt(p, (p.vx + p.kx) * dt, (p.vy + p.ky) * dt, P.r);
  if (Math.abs(p.x - bx0) < 0.01 * Math.abs(p.vx) * dt) p.vx *= 0.5; if (Math.abs(p.y - by0) < 0.01 * Math.abs(p.vy) * dt) p.vy *= 0.5;   // bumped into a wall
  p.kx *= Math.pow(0.001, dt); p.ky *= Math.pow(0.001, dt);
  if (mode === 'over') {
    collideObjs(p, P.r);
    if (p.exitCd <= 0) for (const en of ENTR) if (Math.abs(en.x - p.x) < 40 && Math.abs(en.y - p.y) < 40 && dist(p.x, p.y, en.x, en.y - 10) < 26) { enterDungeon(en); return; }
    if (dist(p.x, p.y, BASEP.x, BASEP.y) < safeR()) { p.hp = Math.min(maxHp(), p.hp + P.regen * dt); }
    const cs = stations().find(q => q.id === 'chest'), dc = dist(p.x, p.y, cs.x, cs.y);          // walk up to the chest and everything is stored automatically
    if (!built('chest')) p.atChest = false;
    else if (dc < 56) { if (!p.atChest) { p.atChest = true; if (bagCount() > 0) { KINDS.forEach(deposit); float(p.x, p.y - 20, 'Stored!', '#ffe9a8'); say('Everything is stored in the chest.', 2); } } } else if (dc > 90) p.atChest = false;
  } else {
    if (tileAt(Math.floor(p.x / TS), Math.floor(p.y / TS)) === 22) { leaveDungeon(); return; }
    const dk = M.doors.find(d => d.kind === 'key' && !DS().open[d.id]);
    if (dk && dist(p.x, p.y, dk.tiles[0][0] * TS + 32, dk.tiles[0][1] * TS + 16) < 50) {
      if (S.dkeys > 0) { S.dkeys--; openDoor(dk); } else if (hint2 <= 0) { say('Locked. The key is somewhere in this room.', 3); hint2 = 5; }
    }
    const cr = M.puz.find(q => q.type === 'crystal' && !q.lit);
    if (cr && !S.ranged && hint2 <= 0 && dist(p.x, p.y, cr.x, cr.y) < 260) { say('A crystal across the water! Switch to ranged (the MELEE button) and shoot it.', 5); hint2 = 12; }
  }
  for (const k of M.picks) {
    if (k.gone || Math.abs(k.x - p.x) > 20 || Math.abs(k.y - p.y) > 20 || dist(k.x, k.y, p.x, p.y) > 18) continue;
    if (k.type === 'key') { k.gone = true; S.dkeys++; say('You found a key!', 3); continue; }
    if (k.type === 'treasure') {
      k.gone = true; DS().tr = 1; addGlass(90, k.x, k.y); give('relic', 1, k.x, k.y - 10, true, true); give('iron', 6, k.x + 14, k.y, true, true);
      for (const m of ['slime', 'tusk', 'fang', 'hide']) give(m, 2, k.x + rr(-20, 20), k.y + 6, true, true);
      qEvent('treasure', 1); bump(0.06, 4); say('Treasure! A rare relic, sea glass and loot.', 5); save(); continue;
    }
    if (bagFull()) { if (hint2 <= 0) { say('Your bag is full! Go home and empty it into the chest.', 3); hint2 = 4; } continue; }
    k.gone = true; if (k.pick) markDead(k); give(k.type === 'stick' ? 'wood' : 'stone', 1, k.x, k.y);
  }
  if (mode === 'over' && S.drop && dist(p.x, p.y, S.drop.x, S.drop.y) < 24) {
    for (const k of KINDS) S[k] += S.drop[k] || 0; S.glass += S.drop.glass || 0; say('You found your lost bag again!', 3); S.drop = null; save();
  }

  // automatic attacks: your weapon, and when no enemy is near, chopping/mining
  updateTool();
  if (p.dodge <= 0 && !fish && p.drink <= 0) {
    if (p.cd <= 0) { if (S.ranged ? shootAuto() : meleeAuto()) p.lastFight = time; }
    if (p.hcd <= 0 && mode === 'over' && time - (p.lastFight || -9) > 0.6) harvest();
  }

  // enemies (only the nearby ones)
  const near = [];
  for (const e of E.slice()) {
    if (Math.abs(e.x - p.x) > 720 || Math.abs(e.y - p.y) > 900) continue;
    if (e.boss) { if (!e.awake) { if (inBossRoom()) { e.awake = true; say(e.name + ' wakes up!', 3); } } else aiBoss(e, dt); } else aiEnemy(e, dt);
    near.push(e);
  }
  for (const e of near) {
    if (e.boss || mode !== 'over') continue;
    const bd = dist(e.x, e.y, BASEP.x, BASEP.y), sr = safeR();
    if (bd < sr) { const a = Math.atan2(e.y - BASEP.y, e.x - BASEP.x); e.x = BASEP.x + Math.cos(a) * sr; e.y = BASEP.y + Math.sin(a) * sr; }
  }
  for (let i = 0; i < near.length; i++) for (let j = i + 1; j < near.length; j++) {
    const a = near[i], b = near[j]; if (a.boss || b.boss) continue;
    const dx = b.x - a.x, dy = b.y - a.y, m = Math.hypot(dx, dy), md = a.r + b.r;
    if (m < md && m > 0.01) { const f = (md - m) / 2; moveEnt(a, -dx / m * f, -dy / m * f, a.r * 0.8); moveEnt(b, dx / m * f, dy / m * f, b.r * 0.8); }
  }
  // enemy projectiles
  for (const b of B.slice()) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.l -= dt;
    if (dist(b.x, b.y, p.x, p.y - 14) < 9 && !invuln()) { damagePlayer(b.dmg, b.x, b.y); b.l = 0; }
    if (blocksShot(Math.floor(b.x / TS), Math.floor(b.y / TS))) b.l = 0;
    if (b.l <= 0) B.splice(B.indexOf(b), 1);
  }
  // your projectiles
  for (const b of PB.slice()) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.l -= dt;
    for (const e of E.slice()) {
      const cyE = e.y - (e.boss ? 28 : 12);
      if (dist(b.x, b.y, e.x, cyE) < e.r + 5) { hitEnemy(e, b.dmg); b.l = 0; break; }
    }
    if (M.puz) for (const pz of M.puz) if (!pz.lit && dist(b.x, b.y, pz.x, pz.y - 16) < 13) { puzHit(pz); b.l = 0; }
    if (blocksShot(Math.floor(b.x / TS), Math.floor(b.y / TS))) b.l = 0;
    if (b.l <= 0) PB.splice(PB.indexOf(b), 1);
  }
  for (const q of parts.slice()) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 160 * dt; q.l -= dt; if (q.l <= 0) parts.splice(parts.indexOf(q), 1); }
  for (const t of texts.slice()) { t.y -= 26 * dt; t.l -= dt; if (t.l <= 0) texts.splice(texts.indexOf(t), 1); }
  msgT = Math.max(0, msgT - dt);
  saveT -= dt; if (saveT <= 0) { saveT = 5; save(); if (mode === 'over') { checkCamps(); checkRes(); } }
}

// ---------------------------------------------------------------- drawing: the world
function setCamera() {
  const hw = W / 2 / Z, hh = H / 2 / Z;
  const cc = cine ? cineCam() : [p.x, p.y];
  cx = clamp(cc[0], hw, M.MW * TS - hw); cy = clamp(cc[1] - 10, hh, M.MH * TS - hh);
  if (shake > 0.1) { cx += (Math.random() - 0.5) * shake * 2 / Z; cy += (Math.random() - 0.5) * shake * 2 / Z; }
}
function drawBaseRing() {
  const sr = safeR();
  for (let i = 0; i < 60; i++) { const a = i / 60 * 6.2832; circ(BASEP.x + Math.cos(a) * sr, BASEP.y + Math.sin(a) * sr, 2.4, 'rgba(255,240,190,0.5)'); }
}
function drawTele() {
  for (const e of E) {
    if (Math.abs(e.x - cx) > W / Z || Math.abs(e.y - cy) > H / Z) continue;
    if (e.kind === 'brute' && e.sub === 'wind') {
      const r = CFG.enemies.brute.slam * Z, k = e.tele || 0;
      ctx.fillStyle = 'rgba(230,70,70,' + (0.16 + 0.24 * k) + ')'; ctx.beginPath(); ctx.arc(sx(e.x), sy(e.y), r * (0.3 + 0.7 * k), 0, 6.2832); ctx.fill();
      ctx.strokeStyle = 'rgba(255,110,110,0.75)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(sx(e.x), sy(e.y), r, 0, 6.2832); ctx.stroke();
    }
    if ((e.kind === 'boar' && e.sub === 'wind') || (e.boss && e.sub === 'wind')) {
      const len = e.boss ? 220 : 230, wd = (e.boss ? 40 : 22) * Z;
      ctx.strokeStyle = 'rgba(255,70,70,0.32)'; ctx.lineWidth = wd; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sx(e.x), sy(e.y)); ctx.lineTo(sx(e.x + Math.cos(e.dir) * len), sy(e.y + Math.sin(e.dir) * len)); ctx.stroke();
    }
    if (e.ring > 0) {
      const k = 1 - e.ring / 0.35; ctx.strokeStyle = 'rgba(255,255,255,' + (0.8 * (1 - k)) + ')'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(sx(e.x), sy(e.y), e.ringR * Z * (0.4 + 0.6 * k), 0, 6.2832); ctx.stroke();
    }
  }
}
const EH = { deer: 36, rabbit: 26, slime: 28, goblin: 40, boar: 32, brute: 58, boss: 76, crab: 26, golem: 62, bat: 40, frog: 26, snail: 34, wolf: 36, archer: 42 };
// a chunky outlined health bar (world coords, centred on x)
function hpBar(x, y, w, k, c) {
  const X = sx(x - w / 2), Y = sy(y), Wd = w * Z, Hd = Math.max(5, 5 * Z), r = Hd / 2;
  ctx.beginPath(); rpath(X - 1.5, Y - 1.5, Wd + 3, Hd + 3, r + 1.5); ctx.fillStyle = '#2b1b12'; ctx.fill();
  ctx.beginPath(); rpath(X, Y, Wd, Hd, r); ctx.fillStyle = '#5a3a3a'; ctx.fill();
  if (k > 0) { const fw = Math.max(Hd, Wd * k); ctx.beginPath(); rpath(X, Y, fw, Hd, r); ctx.fillStyle = c; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(X + r * 0.6, Y + Hd * 0.18, Math.max(0, fw - r * 1.2), Hd * 0.22); }
}
function drawEnemy(e) {
  const st = { f: e.fl > 0, fx: e.fx, sub: e.sub, st: e.sub === 'stab' ? 1 - Math.max(0, e.t) / 0.62 : 0, z: e.z, sq: e.sq, ph: e.ph, hop: e.hop, moving: e.moving, theme: e.theme };
  ART.sprite(e.kind, e.x, e.y, st);
  if (e.hp < e.max && !e.boss) hpBar(e.x, e.y - EH[e.kind] - 14, 28, e.hp / e.max, '#ff5a4a');
  const warn = e.al > 0 || e.sub === 'wind' || e.sub === 'aim' || e.sub === 'stab';
  if (warn) { const y0 = e.y - EH[e.kind] - 24, c = e.al > 0 ? '#ff4a4a' : '#ffc83a'; circ(e.x, y0, 8, 'rgba(0,0,0,0.25)'); circ(e.x, y0 - 1, 7.5, c); rrect(e.x - 1.4, y0 - 6, 2.8, 7, 1.4, '#fff'); circ(e.x, y0 + 3.4, 1.5, '#fff'); }
}
function drawPlayer() {
  if (p.inv > 0 && p.dodge <= 0 && Math.floor(Date.now() / 70) % 2 === 0) return;
  const roll = p.dodge > 0 ? 1 - p.dodge / CFG.dodge.t : null;
  const held = heldKind(), st = { fx: p.fx, dir: p.face, walk: p.walk, moving: p.moving, wl: curW().tier, al: curA() ? curA().al : 0, roll, held };
  if (p.hv > 0 && p.toolK === held) { st.sm = 'chop'; st.sa = p.hvA; st.su = 1 - p.hv / 0.24; }
  else if (p.sw > 0) { st.sm = 'swing'; st.sa = p.swA; st.su = 1 - p.sw / 0.14; }
  ART.sprite('player', p.x, p.y, st);
}
function drawSwing() {
  if (p.sw <= 0) return;
  if (S.ranged) return;
  if (curW() === FISTS) {          // a punch: a little white impact star where the paw lands
    const t = 1 - p.sw / 0.14; if (t < 0.35) return; const u = (t - 0.35) / 0.65, r = (6 + 7 * u) * Z, X = sx(p.x + Math.cos(p.swA) * 24), Y = sy(p.y - 12 + Math.sin(p.swA) * 18);
    ctx.save(); ctx.translate(X, Y); ctx.rotate(p.swA); ctx.globalAlpha = 1 - u * 0.8; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
    ctx.closePath(); ctx.fillStyle = '#fff8d8'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#2a1a12'; ctx.stroke(); ctx.restore(); return;
  }
  const rc = Math.max(reach(), 30), t = 1 - p.sw / 0.14, wc = ['#f6d9a0', '#e8b878', '#d8deea', '#f0f4fa', '#ffffff', '#e2b8ff'][Math.min(5, curW().tier)];
  const a0 = p.swA - 1.1, a1 = a0 + 2.2 * (0.35 + t * 0.65);
  ctx.strokeStyle = wc; ctx.globalAlpha = 0.85 * (1 - t * 0.6); ctx.lineWidth = 5 * Z; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y - 14), rc * Z, a0, a1); ctx.stroke(); ctx.globalAlpha = 1;
}
function baseItems(list) {
  const bx = BASEP.x, by = BASEP.y, fl = 1 + Math.sin(Date.now() / 110) * 0.25;
  for (const st of stations()) {
    if (built(st.id)) list.push({ y: st.y, fn: () => ART.sprite(st.id === 'fire' ? 'campfire' : st.id, st.x, st.y, { fl }) });
    else if (canBuild(st.id)) list.push({ y: st.y, fn: () => { ctx.globalAlpha = 0.3; ART.sprite(st.id === 'fire' ? 'campfire' : st.id, st.x, st.y, { fl: 0.3 }); ctx.globalAlpha = 1; ART.sprite('buildspot', st.x, st.y, {}); } });
  }
  const ox = BEACH_P.x, oy = BEACH_P.y;      // the wreck and the crates stay on the beach
  list.push({ y: oy + 34, fn: () => ART.sprite('wreck', ox - 270, oy + 34, {}) });
  list.push({ y: oy + 60, fn: () => ART.sprite('crates', ox + 230, oy + 60, {}) });

}
function drawWorld() {
  setCamera();
  ctx.fillStyle = '#0a0b0f'; ctx.fillRect(0, 0, W, H);
  const hw = W / 2 / Z, hh = H / 2 / Z;
  const tx0 = Math.max(0, Math.floor((cx - hw) / TS)), tx1 = Math.min(M.MW - 1, Math.floor((cx + hw) / TS));
  const ty0 = Math.max(0, Math.floor((cy - hh) / TS)), ty1 = Math.min(M.MH - 1, Math.floor((cy + hh) / TS));
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) ART.tile(M.T[ty * M.MW + tx], tx, ty);
  if (mode === 'over') drawBaseRing();
  drawTele();
  const list = [], now = Date.now();
  if (mode === 'over') {
    for (let ty = ty0; ty <= Math.min(M.MH - 1, ty1 + 3); ty++) for (let tx = Math.max(0, tx0 - 1); tx <= Math.min(M.MW - 1, tx1 + 1); tx++) {
      const k = ty * M.MW + tx, a = M.ogrid[k], d = M.dgrid[k];
      if (a) for (const o of a) list.push({ y: o.y, fn: () => {
        if (o.dead) { if (o.type === 'tree') ART.sprite('stump', o.x, o.y, {}); else ART.sprite('rockdead', o.x, o.y, {}); return; }
        const f = o.flu > now; ART.sprite(o.type, o.x, o.y, { f, sh: f ? (Math.random() - 0.5) * 5 : 0, v: o.v });
        if (o.hbT > now && o.hp < o.max) { const hh2 = o.type === 'tree' ? (o.v === 1 ? 56 : 68) : 34, w = 28, y0 = o.y - hh2; hpBar(o.x, y0, w, o.hp / o.max, o.type === 'tree' ? '#7fd05a' : '#8ab8f0'); }
      } });
      if (d) for (const q of d) list.push({ y: q.y, fn: () => ART.sprite(q.type, q.x, q.y, { v: q.v }) });
    }
    for (const k of M.picks) if (!k.gone && Math.abs(k.x - cx) < hw + 20 && Math.abs(k.y - cy) < hh + 20) list.push({ y: k.y, fn: () => ART.sprite(k.type, k.x, k.y, { t: now }) });
    for (const c of camps) {
      if (c.wild || c.cabin || !c.comp.some(k => k === 'goblin' || k === 'archer' || k === 'brute') || Math.abs(c.x - cx) > hw + 120 || Math.abs(c.y - cy) > hh + 120) continue;
      const fl = 1 + Math.sin(now / 100 + c.id) * 0.25;
      list.push({ y: c.y, fn: () => ART.sprite('campfire', c.x, c.y, { fl: c.alive > 0 ? fl : 0.15 }) });
      list.push({ y: c.y - 40, fn: () => ART.sprite('tent', c.x - 56, c.y - 40, { enemy: 1 }) });
      list.push({ y: c.y - 30, fn: () => ART.sprite('banner', c.x + 54, c.y - 30, {}) });
    }
    baseItems(list);
    for (const en of ENTR) if (Math.abs(en.x - cx) < hw + 80 && Math.abs(en.y - cy) < hh + 80) list.push({ y: en.y, fn: () => ART.sprite('cave', en.x, en.y, { hid: en.kind === 'hid', th: en.boss | 0 }) });
    list.push({ y: CAVEP.y, fn: () => ART.sprite('gate', CAVEP.x, CAVEP.y, { open: S.gateOpen }) });
    BOSSES.forEach((b, i) => { const [ax, ay] = ALTARS[i], X = CAVEP.x + ax, Y = CAVEP.y + ay, on = !!S.parts[b.id]; list.push({ y: Y, fn: () => { ART.sprite('altar', X, Y, { on: on ? 1 : 0 }); if (on) ART.sprite('gem', X, Y - 27 - 1.5 - Math.sin(Date.now() / 400 + i) * 1.2, { v: i }); } }); });
    if (S.drop) list.push({ y: S.drop.y, fn: () => ART.sprite('soul', S.drop.x, S.drop.y, { t: now }) });
  } else {
    for (const t of M.torches) list.push({ y: t[1], fn: () => ART.sprite('torch', t[0], t[1], {}) });
    for (const pz of M.puz) list.push({ y: pz.y, fn: () => ART.sprite(pz.type, pz.x, pz.y, { lit: pz.lit }) });
    for (const k of M.picks) if (!k.gone) list.push({ y: k.y, fn: () => ART.sprite(k.type, k.x, k.y, { t: now }) });
  }
  for (const e of E) if (Math.abs(e.x - cx) < hw + 60 && Math.abs(e.y - cy) < hh + 80) list.push({ y: e.y, fn: () => drawEnemy(e) });
  for (const l of LOOT) if (Math.abs(l.x - cx) < hw + 40 && Math.abs(l.y - cy) < hh + 60) list.push({ y: l.y + 2, fn: () => drawLoot(l) });
  list.push({ y: p.y, fn: drawPlayer });
  list.sort((a, b) => a.y - b.y);
  for (const it of list) it.fn();
  drawSwing(); drawSigil();
  drawGuide();
  for (const b of B) { if (b.arr !== undefined && b.arr !== 0 && !b.rock) { line(b.x - Math.cos(b.arr) * 14, b.y - Math.sin(b.arr) * 14, b.x, b.y, 2.4, '#8a5a2b'); circ(b.x, b.y, 3, '#e8eef7'); } else if (b.pz) { circ(b.x, b.y, 11, 'rgba(160,80,255,0.28)'); gell(b.x, b.y, 6, 6, '#d8b0ff', '#6a2aa8'); } else if (b.rock) { circ(b.x, b.y, 11, 'rgba(255,120,50,0.28)'); circ(b.x, b.y, 8, 'rgba(255,90,40,0.35)'); gell(b.x, b.y, 6, 6, '#e0c090', '#6a4a2a'); } else { circ(b.x, b.y, 7, 'rgba(255,77,158,0.3)'); gell(b.x, b.y, 5, 5, '#ffd0e8', '#ff3d8e'); } }
  for (const b of PB) {
    if (b.arrow) { line(b.x - Math.cos(b.a) * 12, b.y - Math.sin(b.a) * 12, b.x, b.y, 2.2, '#d9a066'); circ(b.x, b.y, 2.6, '#f2f5fa'); }
    else gell(b.x, b.y, 3.8, 3.8, '#e4e8f0', '#7c8391');
  }
  if (fish) {
    const rx = p.x + (fish.a > -1.57 && fish.a < 1.57 ? 14 : -14), ry = p.y - 28, bob = Math.sin(Date.now() / 200) * 1.2 + (fish.st === 'bite' ? Math.abs(Math.sin(Date.now() / 60)) * 4 : 0);
    line(rx, ry, fish.x, fish.y - 2 + bob, 1, 'rgba(255,255,255,0.8)');
    ell(fish.x, fish.y + 1, 9 + (fish.st === 'bite' ? 3 : 0), 3.4, 'rgba(255,255,255,0.35)'); circ(fish.x, fish.y - 2 + bob, 3.4, '#ff5a4a'); circ(fish.x, fish.y - 4 + bob, 2.2, '#fff');
  }
  for (const q of parts) { const r_ = Math.max(0.6, q.s * 0.8 * Math.min(1, q.l / 0.25)) * Z; ctx.beginPath(); ctx.arc(sx(q.x), sy(q.y), r_, 0, 6.2832); ctx.fillStyle = q.c; ctx.fill(); if (r_ > 2.2) { ctx.lineWidth = Math.max(1, 0.9 * Z); ctx.strokeStyle = 'rgba(43,27,18,0.75)'; ctx.stroke(); } }   // cartoon bits: outlined, shrinking as they fade
  for (const t of texts) tx(t.t, sx(t.x), sy(t.y), 13, t.c, 'center', true);
  if (mode === 'over') for (const c of camps) {                 // countdown over cleared camps
    if (c.wild || c.alive > 0 || !S.camps[c.id] || Math.abs(c.x - cx) > hw + 60 || Math.abs(c.y - cy) > hh + 60) continue;
    const left = campHours(c) * 3600000 - (now - S.camps[c.id]); if (left <= 0) continue;
    const lab = fmtTime(left), w = 18 + lab.length * 6.6, X = sx(c.x), Y = sy(c.y - 62);
    soft(() => RR(X - w / 2, Y - 11, w, 22, 11, 'rgba(36,26,56,0.8)'), 6, 0.3, 2); RR(X - w / 2, Y - 11, w, 22, 11, null, 'rgba(255,255,255,0.3)', 1.2); tx(lab, X, Y - 7, 12, '#ffe9a8', 'center', true);
  }
}

// ---------------------------------------------------------------- drawing: interface (round, soft, same palette as the world)
const FONT = '"Varela Round", "Nunito", "Trebuchet MS", "Segoe UI", Roboto, sans-serif';
const UI = { panel: '#2b2740', panel2: '#3a3556', edge: '#d9b36a', ink: '#fff7e6', dim: '#c9bfa8', good: '#9be28f', bad: '#ff8f8f', green: ['#7fd47a', '#3f9a4a'], blue: ['#7aa8f0', '#4a6fc0'], gold: ['#f6cf70', '#c9902e'], red: ['#f0877a', '#c24a4a'], grey: ['#6c6a80', '#4a4860'] };
function tx(s, x, y, size, col, al, bold) {
  ctx.font = (bold ? 'bold ' : '') + size + 'px ' + FONT; ctx.textAlign = al || 'left'; ctx.textBaseline = 'top';
  ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(20,14,30,0.55)'; ctx.lineWidth = Math.max(2, size / 5); ctx.strokeText(s, x, y);
  ctx.fillStyle = col || '#fff'; ctx.fillText(s, x, y);
}
function soft(fn, blur, a, oy) { ctx.save(); ctx.shadowColor = 'rgba(15,10,30,' + (a || 0.4) + ')'; ctx.shadowBlur = blur || 8; ctx.shadowOffsetY = oy == null ? 3 : oy; fn(); ctx.restore(); }
function grad(y, h, c) { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, c[0]); g.addColorStop(1, c[1]); return g; }
function bar(x, y, w, h, f, c, bg) {                       // round bar with soft edges and a little shine
  f = Math.max(0, Math.min(1, f)); RR(x, y, w, h, h / 2, bg || 'rgba(25,18,40,0.6)');
  if (f > 0) { const fw = Math.max(h, w * f); RR(x, y, fw, h, h / 2, grad(y, h, c)); RR(x + h * 0.3, y + h * 0.18, Math.max(0, fw - h * 0.6), h * 0.28, h * 0.14, 'rgba(255,255,255,0.35)'); }
  RR(x, y, w, h, h / 2, null, 'rgba(255,255,255,0.4)', 1.5);
}
function btn(x, y, w, h, label, fn, o) {
  o = o || {}; const c = o.off ? UI.grey : (o.col || UI.blue), r = Math.min(h / 2, 16);
  soft(() => RR(x, y, w, h, r, grad(y, h, c)), 7, 0.4, 3);
  RR(x + 2, y + 2, w - 4, h * 0.45, r - 2, 'rgba(255,255,255,' + (o.off ? 0.06 : 0.2) + ')'); RR(x, y, w, h, r, null, o.off ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.55)', 1.5);
  const sz = o.size || 14; tx(label, x + w / 2, y + h / 2 - sz / 2 - 1, sz, o.off ? '#9a98b0' : '#fff', 'center', true);
  btns.push({ x, y, w, h, fn, off: !!o.off });
}
function cbtn(x, y, r, label, fn, o) {
  o = o || {}; const c = o.col || UI.blue;
  soft(() => { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fillStyle = grad(y - r, r * 2, ['#b9b3a6', '#6a645a']); ctx.fill(); }, 12, 0.45, 4);
  ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.strokeStyle = '#2b1b12'; ctx.lineWidth = 3; ctx.stroke();
  const ri = Math.max(6, r - Math.max(4, r * 0.16));
  ctx.beginPath(); ctx.arc(x, y, ri, 0, 6.2832); ctx.fillStyle = grad(y - ri, ri * 2, c); ctx.fill(); ctx.strokeStyle = 'rgba(40,25,15,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y - ri * 0.35, ri * 0.6, 0, 6.2832); ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fill();
  const sz = o.size || 14; tx(label, x, y - sz / 2 - 1, sz, '#fff', 'center', true);
  btns.push({ c: 1, x, y, r, fn });
}
function dim() { ctx.fillStyle = 'rgba(24,16,40,0.78)'; ctx.fillRect(0, 0, W, H); }
function box(x, y, w, h) { soft(() => RR(x, y, w, h, 22, UI.panel), 22, 0.5, 6); RR(x, y, w, h, 22, null, UI.edge, 3); RR(x + 5, y + 5, w - 10, h - 10, 18, null, 'rgba(255,255,255,0.08)', 1.5); }
function row(x, y, w, h) { RR(x, y, w, h, 14, UI.panel2); }
function glassIcon(x, y, s) {                                 // a little piece of sea glass
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 9, s / 9);
  ctx.beginPath(); ctx.moveTo(-6, 1); ctx.quadraticCurveTo(-5, -6, 1, -7); ctx.quadraticCurveTo(7, -5, 6, 1); ctx.quadraticCurveTo(5, 7, -1, 6); ctx.quadraticCurveTo(-7, 6, -6, 1); ctx.closePath();
  const g = ctx.createLinearGradient(-6, -7, 6, 7); g.addColorStop(0, '#d9fffa'); g.addColorStop(1, '#3fbfb2'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-2, -3, 2.2, 1.3, -0.6, 0, 6.2832); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill(); ctx.restore();
}
function resIcon(k, x, y, s) {
  if (ART.resIcon(k, x, y, s)) return;
  ctx.save(); ctx.translate(x, y); const r = s / 2;
  if (k === 'arrow') { ctx.strokeStyle = '#d9a066'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r, r * 0.8); ctx.lineTo(r, -r * 0.8); ctx.stroke(); ctx.fillStyle = '#e8eef7'; ctx.beginPath(); ctx.arc(r, -r * 0.8, 2.4, 0, 6.2832); ctx.fill(); }
  else if (k === 'slime') { ctx.beginPath(); ctx.moveTo(0, -r); ctx.quadraticCurveTo(r * 1.1, 0, r * 0.7, r * 0.7); ctx.quadraticCurveTo(0, r * 1.1, -r * 0.7, r * 0.7); ctx.quadraticCurveTo(-r * 1.1, 0, 0, -r); ctx.fillStyle = '#8ae884'; ctx.fill(); ctx.strokeStyle = '#3f9a4a'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(-r * 0.3, 0, r * 0.2, 0, 6.2832); ctx.fill(); }
  else if (k === 'tusk') { ctx.beginPath(); ctx.moveTo(-r * 0.7, r); ctx.quadraticCurveTo(-r * 0.9, -r * 0.5, r * 0.8, -r); ctx.quadraticCurveTo(r * 0.1, -r * 0.1, r * 0.2, r); ctx.closePath(); ctx.fillStyle = '#f6efd8'; ctx.fill(); ctx.strokeStyle = '#a89c78'; ctx.lineWidth = 1.2; ctx.stroke(); }
  else if (k === 'fang') { ctx.beginPath(); ctx.moveTo(-r * 0.6, -r); ctx.lineTo(r * 0.6, -r); ctx.lineTo(0, r); ctx.closePath(); ctx.fillStyle = '#d9f0b8'; ctx.fill(); ctx.strokeStyle = '#7a9a52'; ctx.lineWidth = 1.2; ctx.stroke(); }
  else if (k === 'hide') { RR(-r, -r * 0.8, r * 2, r * 1.6, r * 0.5, grad(-r, r * 2, ['#d9a070', '#8a5a36'])); ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-r * 0.4, -r * 0.2); ctx.lineTo(r * 0.4, r * 0.3); ctx.stroke(); }
  else if (k === 'relic') { ctx.beginPath(); ctx.moveTo(0, -r * 1.1); ctx.lineTo(r, 0); ctx.lineTo(0, r * 1.1); ctx.lineTo(-r, 0); ctx.closePath(); const g = ctx.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#fff2a8'); g.addColorStop(1, '#d99a1c'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke(); }
  else if (k === 'wood') { RR(-r * 1.1, -r * 0.7, r * 2.2, r * 1.4, r * 0.7, grad(-r * 0.7, r * 1.4, ['#e0b078', '#8a5a2b'])); ctx.beginPath(); ctx.arc(r * 1.0, 0, r * 0.55, 0, 6.2832); ctx.fillStyle = '#f2d4a0'; ctx.fill(); }
  else if (k === 'shell' || k === 'core' || k === 'venom' || k === 'pelt') { ctx.beginPath(); if (k === 'shell') { ctx.arc(0, r * 0.3, r, Math.PI, 0); ctx.closePath(); } else if (k === 'core') { ctx.moveTo(0, -r); ctx.lineTo(r, 0); ctx.lineTo(0, r); ctx.lineTo(-r, 0); ctx.closePath(); } else if (k === 'venom') { ctx.arc(0, 0, r * 0.9, 0, 6.2832); } else { ctx.rect(-r, -r * 0.7, r * 2, r * 1.4); } ctx.fillStyle = KCOL[k]; ctx.fill(); ctx.strokeStyle = 'rgba(30,20,40,0.6)'; ctx.lineWidth = 1.2; ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.2832); const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, 0, 0, 0, r); g.addColorStop(0, k === 'iron' ? '#e0f2ff' : '#f0f2f6'); g.addColorStop(1, k === 'iron' ? '#5a8fd0' : '#7c8391'); ctx.fillStyle = g; ctx.fill(); }
  ctx.restore();
}
function chip(x, y, w, h, fn) { soft(() => RR(x, y, w, h, h / 2, 'rgba(36,26,56,0.72)'), 6, 0.3, 2); RR(x, y, w, h, h / 2, null, 'rgba(255,255,255,0.25)', 1.2); if (fn) fn(); }
function drawCost(x, y, c, size) {                 // every material in its own colour: green = enough, red = too little
  ctx.font = 'bold ' + size + 'px ' + FONT; let cx0 = x;
  for (const k of KINDS) if (c[k]) {
    const h = have(k), ok = h >= c[k], t = KNAME[k] + ' ' + Math.min(h, 999) + '/' + c[k] + '   ';
    tx(t, cx0, y, size, ok ? UI.good : UI.bad, 'left', true); cx0 += ctx.measureText(t).width;
  }
  if (c.glass) { const ok = S.glass >= c.glass, t = 'glass ' + Math.min(S.glass, 9999) + '/' + c.glass; tx(t, cx0, y, size, ok ? '#9ff3ea' : UI.bad, 'left', true); }
}
function costStr(c) { const a = []; for (const k of KINDS) if (c[k]) a.push(KNAME[k] + ' ' + c[k]); if (c.glass) a.push('glass ' + c.glass); return a.join(', '); }
function wrap(s, n) {
  const out = []; let line = '';
  for (const w of s.split(' ')) { if ((line + ' ' + w).trim().length > n && line) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); }
  if (line) out.push(line); return out;
}
function zoneName() {
  if (mode === 'dun') return curD ? curD.name : 'Dungeon';
  if (dist(p.x, p.y, BASEP.x, BASEP.y) < safeR()) return 'Base';
  return zoneAt(Math.floor(p.x / TS), Math.floor(p.y / TS));
}
function inBase() { return mode === 'over' && dist(p.x, p.y, BASEP.x, BASEP.y) < safeR(); }

function drawHUD() {
  const mh = maxHp(), cap = bagCap();
  chip(34, 10, 168, 28);
  bar(46, 16, 146, 16, p.hp / mh, ['#7fe070', '#3f9a3a']); tx(Math.ceil(p.hp) + '/' + mh, 52, 16, 11, '#fff', 'left', true);
  { const px_ = 26, py_ = 26;   // round capybara portrait in a stone ring
    ctx.beginPath(); ctx.arc(px_, py_, 24, 0, 6.2832); ctx.fillStyle = grad(py_ - 24, 48, ['#b9b3a6', '#6a645a']); ctx.fill(); ctx.strokeStyle = '#2b1b12'; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.arc(px_, py_, 19, 0, 6.2832); ctx.clip(); ctx.fillStyle = grad(py_ - 19, 38, ['#bfe6ff', '#8fd0a0']); ctx.fillRect(px_ - 20, py_ - 20, 40, 40);
    { const oz = Z, ox = cx, oy = cy; Z = 1.45; cx = (W / 2 - px_) / Z; cy = -30 - (py_ + 4 - H / 2) / Z;   // the hero sprite itself, framed on its face
      try { ART.sprite('player', 0, 0, { dir: 'd', fx: 1 }); } finally { Z = oz; cx = ox; cy = oy; } }
    ctx.restore();
    ctx.beginPath(); ctx.arc(px_ + 17, py_ + 17, 10, 0, 6.2832); ctx.fillStyle = grad(py_ + 7, 20, UI.gold); ctx.fill(); ctx.strokeStyle = '#2b1b12'; ctx.lineWidth = 2; ctx.stroke(); tx(String(plv()), px_ + 17, py_ + 11, 12, '#3a2a10', 'center', true); }
  chip(6, 54, 150, 24, () => { glassIcon(22, 66, 8); tx(String(S.glass), 34, 59, 13, '#9ff3ea', 'left', true); tx('bag ' + bagCount() + '/' + cap, 150, 60, 11, bagFull() ? '#ffab8a' : '#e8e0f0', 'right', true); });
  chip(6, 82, 150, 24, () => BASEK.forEach((k, i) => { resIcon(k, 18 + i * 50, 94, 11); tx(String(S[k]), 28 + i * 50, 88, 12, '#fff', 'left', true); }));
  const drops = ['slime', 'tusk', 'fang', 'hide', 'relic'], anyD = drops.some(k => S[k] > 0);
  if (anyD) chip(6, 110, 150, 22, () => drops.forEach((k, i) => { resIcon(k, 17 + i * 30, 121, 9); tx(String(S[k]), 25 + i * 30, 115, 11, S[k] > 0 ? '#fff' : '#8a88a0', 'left', true); }));
  let y = anyD ? 136 : 112;
  tx(S.ranged ? (useBow() ? 'Bow' : 'Stones') : weaponName(), 10, y, 11, '#e8e0f0', 'left', true); y += 14;
  if (S.boost > 0) { tx('x' + CFG.ad.boostMult + ' resources ' + Math.ceil(S.boost) + 's', 10, y, 11, '#ffd24a', 'left', true); y += 14; }
  const aq = activeQuests()[0];
  if (aq) { const s = S.quests[aq.id]; tx('Quest: ' + aq.txt + ' ' + s.p + '/' + aq.n, 10, y, 11, '#b8f0b0', 'left', true); y += 14; }
  { const g = guideStep(); if (g && mode === 'over') { const t = 'Goal: ' + g.txt(); chip(6, y - 2, Math.min(W - 150, ctx.measureText ? 40 + t.length * 6.2 : 300), 20, () => tx(t, 14, y + 2, 11, '#ffe27a', 'left', true)); y += 24; } }
  tx(zoneName() + ' - day ' + S.day, W - 10, 124, 12, '#fff2cc', 'right', true);
  if (panel === 'none') {
    btn(W - 66, 8, 58, 26, 'CHEAT', () => { panel = 'cheat'; stick = null; }, { size: 11, col: ['#9a7ad0', '#6a4aa0'] });
    btn(W - 66, 38, 58, 26, 'QUESTS', () => { panel = 'quests'; stick = null; }, { size: 10, col: UI.gold });
    btn(W - 66, 98, 58, 22, MUTED ? 'SOUND OFF' : 'SOUND ON', () => { toggleMute(); }, { size: 8, col: MUTED ? UI.grey : ['#6fa8e0', '#3f6fa8'] });
    btn(W - 66, 68, 58, 26, 'MAP', () => { panel = 'map'; stick = null; }, { size: 11, col: ['#6fc08a', '#3f8a5a'] });
  }
  if (msgT > 0) { const ls = wrap(msg, Math.max(20, Math.floor((W - 240) / 8))); ls.forEach((l, i) => tx(l, W / 2, H - 70 - (ls.length - i) * 16 - (nearStation() ? 46 : 0), 13, '#ffe9a8', 'center', true)); }
  const boss = E.find(e => e.boss && e.awake);
  if (boss) { tx(boss.name, W / 2, 6, 13, '#ecc8ff', 'center', true); bar(W / 2 - 160, 24, 320, 12, boss.hp / boss.max, ['#c37af0', '#7b3fb0']); }
  const ns = nearStation();
  if (ns) {
    tx('v', sx(ns.x), sy(ns.y - 66) + Math.sin(Date.now() / 200) * 3, 16, '#ffe9a8', 'center', true);
    if (CFG.build[ns.id] && !built(ns.id)) {
      const b = CFG.build[ns.id]; tx('Build the ' + b.n, W / 2, H - 92, 12, '#ffe9a8', 'center', true); ctx.font = 'bold 11px ' + FONT; drawCost(W / 2 - 80, H - 76, b.c, 11);
      btn(W / 2 - 70, H - 54, 140, 42, 'BUILD', () => useStation(ns), { size: 17, col: canAfford(b.c) ? UI.green : UI.grey });
    } else if (ns.id === 'cabin' && ns.cost) {
      tx(ns.title, W / 2, H - 92, 12, '#ffe9a8', 'center', true); ctx.font = 'bold 11px ' + FONT; drawCost(W / 2 - 80, H - 76, ns.cost, 11);
      btn(W / 2 - 70, H - 54, 140, 42, ns.label, () => useStation(ns), { size: 17, col: canAfford(ns.cost) ? UI.green : UI.grey });
    } else btn(W / 2 - 70, H - 54, 140, 42, ns.label, () => useStation(ns), { size: 17, col: ns.off ? UI.grey : UI.green });
  } else if (fish) {
    const lab = fish.st === 'wait' ? 'Waiting...' : fish.st === 'bite' ? 'REEL IN!' : 'TAP!';
    btn(W / 2 - 70, H - 54, 140, 42, lab, fishTap, { size: 17, col: fish.st === 'wait' ? UI.grey : fish.st === 'bite' ? ['#f0877a', '#c24a4a'] : UI.gold });
    btn(W / 2 + 80, H - 48, 36, 30, 'X', () => { fish = null; p.faceT = 0; }, { size: 12, col: UI.grey });
    if (fish.st === 'reel') { const bx_ = W / 2 - 130, by_ = H - 100; RR(bx_, by_, 260, 22, 11, 'rgba(25,18,40,0.8)'); RR(bx_ + (fish.c - fish.w / 2) * 260, by_ + 2, fish.w * 260, 18, 9, '#5fd06a'); circ2(bx_ + fish.cur * 260, by_ + 11, 9, '#fff'); RR(bx_, by_, 260, 22, 11, null, 'rgba(255,255,255,0.5)', 1.5); tx('Tap when the ball is in the green!  (' + fish.sp.n + ')', W / 2, by_ - 16, 11, '#fff', 'center', true); }
    if (fish.st === 'bite') tx('!', sx(fish.x), sy(fish.y - 30), 26, '#ff6a5a', 'center', true);
  } else if (canFish()) btn(W / 2 - 70, H - 54, 140, 42, 'FISH', startFish, { size: 17, col: UI.blue });
  if (panel === 'none') {
    cbtn(W - 84, H - 84, 48, 'ROLL', startDodge, { size: 17, col: p.dodgeCd <= 0 ? UI.blue : UI.grey });
    cbtn(W - 190, H - 56, 32, S.ranged ? 'SHOOT' : 'MELEE', toggleRanged, { size: 11, col: S.ranged ? ['#e0a060', '#a8642a'] : UI.blue });
    cbtn(W - 262, H - 30, 22, 'GEAR', () => { panel = 'equip'; stick = null; }, { size: 10, col: ['#8a8fa8', '#5a5f78'] });
    cbtn(W - 52, H - 170, 28, 'HEAL', startHeal, { size: 11, col: p.drink > 0 ? UI.grey : S.fl > 0 ? ['#7fd47a', '#3f9a4a'] : UI.grey });
    chip(W - 78, H - 138, 52, 18, () => tx(S.fl + '/' + flaskCap(), W - 52, H - 136, 11, '#fff', 'center', true));
    if (S.ranged) { const ammo = useBow() ? S.arrows : S.stone; chip(W - 226, H - 118, 84, 24, () => { resIcon(useBow() ? 'arrow' : 'stone', W - 210, H - 106, 11); tx('x' + ammo + (useBow() ? '/' + quiverCap() : ''), W - 198, H - 112, 13, ammo > 0 ? '#fff' : '#ff8a8a', 'left', true); }); }
  }
  if (S.drop && mode === 'over' && panel === 'none') {
    const dx = S.drop.x - p.x, dy = S.drop.y - p.y, d = Math.hypot(dx, dy);
    if (d > 130) { const a = Math.atan2(dy, dx), ex = W / 2 + Math.cos(a) * (W * 0.36), ey = H / 2 + Math.sin(a) * (H * 0.36); circ2(ex, ey - 12, 6, '#8ff0ff'); tx(Math.round(d / 32) + ' tiles', ex, ey - 4, 12, '#aef4ff', 'center', true); }
  }
  if (p.drink > 0) { const f = 1 - p.drink / CFG.flask.drink; RR(W / 2 - 50, H / 2 + 44, 100, 10, 5, 'rgba(25,18,40,0.7)'); RR(W / 2 - 50, H / 2 + 44, 100 * f, 10, 5, '#7fe08a'); }
  if (stick && panel === 'none') {
    ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(stick.ox, stick.oy, 46, 0, 6.2832); ctx.stroke();
    const dx = stick.x - stick.ox, dy = stick.y - stick.oy, m = Math.hypot(dx, dy), f = m > 46 ? 46 / m : 1;
    soft(() => { ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.arc(stick.ox + dx * f, stick.oy + dy * f, 21, 0, 6.2832); ctx.fill(); }, 8, 0.3, 2);
  }
}
function circ2(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); }   // screen-space circle
function craftArrows() {
  const room = quiverCap() - S.arrows, c = { wood: CFG.arrow.wood }; if (!S.lv.bow || room <= 0 || !canAfford(c)) return;
  pay(c); S.arrows += Math.min(CFG.arrow.n, room); say('Crafted arrows (' + S.arrows + '/' + quiverCap() + ')', 2); save();
}
function upCostW(id) { const w = CFG.weapons[id], n = wup(id), c = {}; for (const k in w.c) if (k !== 'relic') c[k] = Math.max(1, Math.round(w.c[k] * CFG.wupg.frac * (1 + CFG.wupg.grow * n))); return c; }
function buyNode(id) {                                   // craft a weapon or an armor from the skill tree
  const d = CFG.weapons[id] || CFG.armors[id]; if (!d || S.own[id] || (d.par && !S.own[d.par]) || !canAfford(d.c)) return;
  pay(d.c); S.own[id] = 1;
  if (CFG.weapons[id]) { S.wup[id] = 0; S.sel.w = id; } else S.sel.a = id;
  say(d.n + ' crafted!', 2.5); save();
}
function upgradeWeapon(id) {
  const w = CFG.weapons[id]; if (!w || !S.own[id] || wup(id) >= CFG.wupg.max) return;
  const c = upCostW(id); if (!canAfford(c)) return;
  pay(c); S.wup[id] = wup(id) + 1; say(w.n + ' +' + wup(id) + '!', 2.5); save();
}
function equipNode(id) {
  if (!S.own[id]) return;
  if (CFG.weapons[id]) S.sel.w = id; else S.sel.a = id;
  p.hp = Math.min(p.hp, maxHp()); save();
}
function buyUpgrade(k) {
  const u = CFG.up[k], l = S.lv[k]; if (!u || l >= u.steps.length) return;
  const st = u.steps[l]; if (!canAfford(st.c)) return;
  pay(st.c); S.lv[k]++; if (k === 'bow') S.arrows = Math.max(S.arrows, 5);
  if (k === 'flask') S.fl = Math.min(flaskCap(), S.fl + 1);
  say(st.n + ' crafted!', 2.5); save();
}
function startAd(reward) { adT = CFG.ad.fakeSecs; adReward = reward; panel = 'ad'; stick = null; }
function effText(k, st) {
  const l = S.lv[k];
  if (k === 'quiver') return 'Arrows ' + CFG.quiverCap[l] + ' > ' + CFG.quiverCap[l + 1];
  if (k === 'flask') return 'Charges ' + CFG.flask.cap[l] + ' > ' + CFG.flask.cap[l + 1] + ', heals ' + CFG.flask.heal[l] + ' > ' + CFG.flask.heal[l + 1];
  if (k === 'boots') return 'Speed ' + (P.speed + l * P.speedStep) + ' > ' + (P.speed + (l + 1) * P.speedStep);
  if (k === 'bag') return 'Space ' + (CFG.bagBase + l * CFG.bagStep) + ' > ' + (CFG.bagBase + (l + 1) * CFG.bagStep);
  return st.d || '';
}
function drawTree(defs, x, y, w, h, selId) {
  const ids = Object.keys(defs), colW = w / 4, nw = colW - 12, nh = 40, rowY = r => y + 4 + r * ((h - 8 - nh) / 2);
  for (const id of ids) {
    const d = defs[id]; if (!d.par) continue; const pd = defs[d.par];
    ctx.strokeStyle = S.own[id] ? '#ffd36a' : 'rgba(255,255,255,0.28)'; ctx.lineWidth = 3; ctx.beginPath();
    ctx.moveTo(x + pd.col * colW + nw, rowY(pd.row) + nh / 2); ctx.bezierCurveTo(x + pd.col * colW + nw + 12, rowY(pd.row) + nh / 2, x + d.col * colW - 12, rowY(d.row) + nh / 2, x + d.col * colW, rowY(d.row) + nh / 2); ctx.stroke();
  }
  tx('HEAVY', x + colW * 1, rowY(0) - 10, 9, '#c8b8a0', 'left', true); tx('SWIFT', x + colW * 1, rowY(2) - 10, 9, '#c8b8a0', 'left', true);
  for (const id of ids) {
    const d = defs[id], gx = x + d.col * colW, gy = rowY(d.row), own = !!S.own[id], avail = !own && (!d.par || S.own[d.par]);
    const equipped = S.sel.w === id || S.sel.a === id, c = own ? UI.gold : avail ? UI.green : UI.grey;
    soft(() => RR(gx, gy, nw, nh, 11, grad(gy, nh, c)), 6, 0.35, 2); RR(gx + 2, gy + 2, nw - 4, nh * 0.42, 9, 'rgba(255,255,255,0.18)'); RR(gx, gy, nw, nh, 11, null, selId === id ? '#fff' : 'rgba(255,255,255,0.35)', selId === id ? 3 : 1.4);
    const parts = d.n.split(' '); const l1 = parts.length > 1 ? parts.slice(0, -1).join(' ') : parts[0], l2 = parts.length > 1 ? parts[parts.length - 1] : '';
    tx(l1, gx + nw / 2, gy + (l2 ? 6 : 13), 10, avail || own ? '#fff' : '#a8a6bc', 'center', true); if (l2) tx(l2, gx + nw / 2, gy + 19, 10, avail || own ? '#fff' : '#a8a6bc', 'center', true);
    if (equipped) { circ2(gx + nw - 8, gy + 8, 6.5, '#fff'); tx('E', gx + nw - 8, gy + 3, 9, '#3a8a3a', 'center', true); }
    btns.push({ x: gx, y: gy, w: nw, h: nh, fn: () => { benchSel = id; }, off: false });
  }
}
function drawBench() {
  dim();
  const pw = Math.min(W - 16, 720), ph = 322, x = (W - pw) / 2, y = Math.max(2, (H - ph) / 2);
  box(x, y, pw, ph); tx('CRAFT BENCH', x + 16, y + 11, 16, '#ffe08a', 'left', true);
  [['tools', 'TOOLS'], ['weapons', 'WEAPONS'], ['armor', 'ARMOR']].forEach((t, i) => btn(x + 160 + i * 94, y + 8, 88, 26, t[1], () => { benchTab = t[0]; benchSel = null; }, { size: 11, col: benchTab === t[0] ? UI.gold : UI.blue }));
  if (pw > 640) tx('wood ' + have('wood') + '  stone ' + have('stone') + '  iron ' + have('iron'), x + pw - 16, y + 14, 11, '#d8d0f0', 'right', true);
  const bodyY = y + 40;
  if (benchTab === 'tools') {
    const ks = ['axe', 'pick', 'bow', 'arrows', 'quiver', 'boots', 'bag', 'rod', 'flask'], cols = pw > 560 ? 2 : 1, cw = (pw - 24 - (cols - 1) * 8) / cols, rh = 46;
    ks.forEach((k, i) => {
      const gx = x + 12 + (i % cols) * (cw + 8), ry = bodyY + Math.floor(i / cols) * rh;
      row(gx, ry, cw, rh - 4);
      if (k === 'arrows') {
        const ac = { wood: CFG.arrow.wood }, full = S.arrows >= quiverCap(), ok = S.lv.bow && !full && canAfford(ac);
        tx('Arrows  ' + S.arrows + '/' + quiverCap(), gx + 12, ry + 4, 13, '#fff', 'left', true);
        tx(S.lv.bow ? 'Craft ' + CFG.arrow.n + ' arrows. Only at the bench!' : 'You need the bow first', gx + 12, ry + 19, 10, UI.dim, 'left', false);
        drawCost(gx + 12, ry + 31, ac, 11); btn(gx + cw - 82, ry + 7, 72, 28, full ? 'FULL' : 'CRAFT', craftArrows, { off: !ok, size: 13, col: UI.green }); return;
      }
      const u = CFG.up[k], l = S.lv[k], mx = l >= u.steps.length, st = u.steps[Math.min(l, u.steps.length - 1)];
      if (mx) { tx(st.n + ' (done)', gx + 12, ry + 14, 13, UI.good, 'left', true); return; }
      const aff = canAfford(st.c);
      tx(st.n, gx + 12, ry + 4, 13, '#fff', 'left', true); tx(effText(k, st), gx + 12, ry + 19, 10, UI.dim, 'left', false);
      drawCost(gx + 12, ry + 31, st.c, 11);
      btn(gx + cw - 82, ry + 7, 72, 28, 'CRAFT', () => buyUpgrade(k), { off: !aff, size: 13, col: UI.green });
    });
  } else {
    const isW = benchTab === 'weapons', defs = isW ? CFG.weapons : CFG.armors;
    if (!benchSel || !defs[benchSel]) benchSel = Object.keys(defs).find(id => !S.own[id] && (!defs[id].par || S.own[defs[id].par])) || Object.keys(defs)[0];
    drawTree(defs, x + 14, bodyY, pw - 28, 128, benchSel);
    const d = defs[benchSel], dy = bodyY + 134, own = !!S.own[benchSel], avail = !own && (!d.par || S.own[d.par]);
    row(x + 12, dy, pw - 24, 82);
    tx(d.n + (own && isW && wup(benchSel) > 0 ? ' +' + wup(benchSel) : ''), x + 24, dy + 6, 15, '#fff', 'left', true);
    if (isW) tx('Damage ' + (d.dmg + (own ? wup(benchSel) * wStep(d) : 0)) + '   Reach ' + (d.reach + (own ? wup(benchSel) * CFG.wupg.reach : 0)) + '   ' + (1 / d.cd).toFixed(1) + ' hits/s   - ' + d.d, x + 24, dy + 25, 10, UI.dim, 'left', true);
    else tx('Health +' + d.hp + '   Speed ' + (d.spd >= 0 ? '+' : '') + d.spd + '   Roll cooldown ' + Math.round((d.rc - 1) * 100) + '%   - ' + d.d, x + 24, dy + 25, 10, UI.dim, 'left', true);
    if (!own) {
      drawCost(x + 24, dy + 44, d.c, 12);
      if (d.par && !S.own[d.par]) tx('Needs ' + (CFG.weapons[d.par] || CFG.armors[d.par]).n + ' first', x + 24, dy + 62, 10, UI.bad, 'left', true);
      btn(x + pw - 130, dy + 22, 108, 38, avail ? 'CRAFT' : 'LOCKED', () => buyNode(benchSel), { off: !avail || !canAfford(d.c), size: 14, col: UI.green });
    } else {
      const eq = S.sel.w === benchSel || S.sel.a === benchSel;
      btn(x + pw - 130, dy + 8, 108, 30, eq ? 'EQUIPPED' : 'EQUIP', () => equipNode(benchSel), { off: eq, size: 12, col: UI.blue });
      if (isW) {
        const n = wup(benchSel);
        if (n >= CFG.wupg.max) tx('Fully upgraded (+' + n + ')', x + 24, dy + 50, 12, UI.good, 'left', true);
        else { const uc = upCostW(benchSel); drawCost(x + 24, dy + 44, uc, 12); tx('Upgrade +' + (n + 1) + ' of ' + CFG.wupg.max + ': damage +' + wStep(d) + ', reach +' + CFG.wupg.reach, x + 24, dy + 61, 10, UI.dim, 'left', true); btn(x + pw - 130, dy + 44, 108, 30, 'UPGRADE', () => upgradeWeapon(benchSel), { off: !canAfford(uc), size: 12, col: UI.gold }); }
      } else tx('Crafted', x + 24, dy + 50, 12, UI.good, 'left', true);
    }
  }
  btn(x + 10, y + ph - 38, pw - 20, 32, 'CLOSE', () => { panel = 'none'; }, { size: 15 });
}
function deposit(k) { S.chest[k] += S[k]; S[k] = 0; save(); }
function take(k) { const n = Math.min(S.chest[k], bagCap() - bagCount()); S.chest[k] -= n; S[k] += n; save(); }
function drawChest() {
  dim();
  const pw = Math.min(W - 16, 640), cols = 3, cw = (pw - 24 - 16) / 3, rh = 52, rows = 4, ph = 34 + rows * rh + 90, x = (W - pw) / 2, y = Math.max(2, (H - ph) / 2);
  box(x, y, pw, ph); tx('CHEST', x + 16, y + 11, 16, '#ffe08a', 'left', true);
  tx('Bag ' + bagCount() + '/' + bagCap() + '  (what you carry is lost if you die)', x + pw - 16, y + 13, 11, '#ffc4aa', 'right', true);
  KINDS.forEach((k, i) => {
    const gx = x + 12 + (i % cols) * (cw + 8), ry = y + 34 + Math.floor(i / cols) * rh; row(gx, ry, cw, rh - 4);
    resIcon(k, gx + 16, ry + 20, 13); tx(KNAME[k][0].toUpperCase() + KNAME[k].slice(1), gx + 32, ry + 5, 12, '#fff', 'left', true);
    tx('Bag ' + S[k] + '  Chest ' + S.chest[k], gx + 32, ry + 22, 11, '#d8d0f0', 'left', true);
    btn(gx + cw - 58, ry + 2, 54, 21, 'STORE', () => deposit(k), { off: S[k] <= 0, size: 9, col: UI.green });
    btn(gx + cw - 58, ry + 24, 54, 21, 'TAKE', () => take(k), { off: S.chest[k] <= 0 || bagFull(), size: 9, col: UI.blue });
  });
  const by = y + 34 + rows * rh + 2;
  btn(x + 8, by, pw / 2 - 12, 32, 'STORE ALL', () => KINDS.forEach(deposit), { size: 13, col: UI.green, off: bagCount() <= 0 });
  btn(x + pw / 2 + 4, by, pw / 2 - 12, 32, 'Ad: x' + CFG.ad.boostMult + ' resources', () => startAd(() => { S.boost += CFG.ad.boostSecs; say('Double resources on!', 3); save(); }), { size: 11, col: UI.gold });
  btn(x + 10, y + ph - 40, pw - 20, 34, 'CLOSE', () => { panel = 'none'; }, { size: 15 });
}
function drawStats() {
  dim();
  const pw = Math.min(W - 16, 560), rh = 56, ph = 36 + 3 * rh + 66, x = (W - pw) / 2, y = Math.max(4, (H - ph) / 2);
  box(x, y, pw, ph); tx('SEA GLASS SHRINE', x + 16, y + 11, 16, '#9ff3ea', 'left', true);
  glassIcon(x + pw - 70, y + 20, 9); tx(String(S.glass), x + pw - 56, y + 12, 15, '#9ff3ea', 'left', true);
  ['str', 'vit', 'agi'].forEach((k, i) => {
    const ry = y + 34 + i * rh, c = statCost(k), ok = S.glass >= c;
    row(x + 8, ry, pw - 16, rh - 4);
    tx(STATS[k].n + '  ' + S.st[k], x + 22, ry + 7, 15, '#fff', 'left', true);
    const now = k === 'str' ? dmg() : k === 'vit' ? maxHp() : speed(), add = k === 'str' ? CFG.stat.dmg : k === 'vit' ? CFG.stat.hp : CFG.stat.spd;
    tx(STATS[k].d + ': ' + now + ' > ' + (now + add), x + 22, ry + 28, 11, UI.dim, 'left', false);
    glassIcon(x + pw - 192, ry + 25, 8); tx(String(c), x + pw - 180, ry + 17, 14, ok ? '#9ff3ea' : UI.bad, 'left', true);
    btn(x + pw - 118, ry + 10, 100, 32, 'BUY', () => buyStat(k), { off: !ok, size: 14, col: UI.green });
  });
  tx('Level ' + plv() + ' - every purchase raises it. Sea glass comes from slain enemies; you lose it if you die.', x + pw / 2, y + 34 + 3 * rh + 2, 10, UI.dim, 'center');
  btn(x + 10, y + ph - 40, pw - 20, 34, 'CLOSE', () => { panel = 'none'; }, { size: 15 });
}
function drawQuestPanel() {
  dim();
  const pw = Math.min(W - 16, 720), cols = pw > 560 ? 2 : 1, cw = (pw - 24 - (cols - 1) * 8) / cols, rh = 72;
  const list = QUESTS.filter(q => !(S.quests[q.id] && S.quests[q.id].st === 'claimed')).slice(0, cols * 3);
  const rows = Math.max(1, Math.ceil(list.length / cols)), ph = 36 + rows * rh + 46, x = (W - pw) / 2, y = Math.max(4, (H - ph) / 2);
  box(x, y, pw, ph); tx('QUESTS', x + 16, y + 11, 16, '#ffe08a', 'left', true);
  list.forEach((q, i) => {
    const gx = x + 12 + (i % cols) * (cw + 8), ry = y + 34 + Math.floor(i / cols) * rh, s = S.quests[q.id], act = activeQuests().length;
    row(gx, ry, cw, rh - 4);
    tx(q.txt, gx + 12, ry + 6, 14, '#fff', 'left', true);
    tx('Reward: ' + rewStr(q.rew), gx + 12, ry + 24, 10, UI.good, 'left', true);
    if (s) { bar(gx + 12, ry + 42, cw - 112, 9, s.p / q.n, UI.blue); tx(s.p + '/' + q.n, gx + 12, ry + 53, 11, '#d8d0f0', 'left', true); }
    const home = inBase() && built('board');
    if (!s) btn(gx + cw - 86, ry + 34, 76, 28, !home ? (built('board') ? 'AT BASE' : 'NO BOARD') : act >= 3 ? 'FULL' : 'TAKE', () => takeQuest(q), { off: act >= 3 || !home, size: home ? 13 : 10, col: UI.green });
    else if (s.st === 'done') btn(gx + cw - 86, ry + 34, 76, 28, home ? 'CLAIM' : 'AT BASE', () => claimQuest(q), { off: !home, size: home ? 13 : 10, col: UI.gold });
    else tx('active', gx + cw - 72, ry + 42, 12, UI.dim, 'left', true);
  });
  if (!list.length) tx('No quests right now', x + pw / 2, y + 80, 14, UI.dim, 'center');
  btn(x + 10, y + ph - 40, pw - 20, 34, 'CLOSE', () => { panel = 'none'; }, { size: 15 });
}
function drawEquip() {
  dim();
  const pw = Math.min(W - 16, 640), ph = 330, x = (W - pw) / 2, y = Math.max(2, (H - ph) / 2);
  box(x, y, pw, ph); tx('EQUIPMENT', x + 16, y + 11, 16, '#ffe08a', 'left', true);
  btn(x + pw - 118, y + 8, 100, 26, 'FISH BOOK', () => { panel = 'fishbook'; }, { size: 11, col: UI.blue });
  tx('Melee weapon', x + 18, y + 36, 12, UI.dim, 'left', true);
  const ws = [null].concat(Object.keys(CFG.weapons).filter(id => S.own[id])), bw = (pw - 36 - 3 * 6) / 4;
  ws.forEach((id, i) => {
    const gx = x + 18 + (i % 4) * (bw + 6), gy = y + 52 + Math.floor(i / 4) * 32, sel = (id || null) === wid();
    btn(gx, gy, bw, 28, id ? CFG.weapons[id].n + (wup(id) > 0 ? ' +' + wup(id) : '') : 'Fists', () => { S.sel.w = id; save(); }, { size: 10, col: sel ? UI.gold : UI.blue });
  });
  const wy = y + 52 + Math.ceil(ws.length / 4) * 32;
  tx('Damage ' + dmg() + ', reach ' + reach() + ', ' + (1 / atkCd()).toFixed(1) + ' hits/s', x + 18, wy, 11, UI.good, 'left', true);
  tx('Armor', x + 18, wy + 18, 12, UI.dim, 'left', true);
  const as = [null].concat(Object.keys(CFG.armors).filter(id => S.own[id])), aw = (pw - 36 - 5 * 6) / 6;
  as.forEach((id, i) => { const gx = x + 18 + i * (aw + 6), sel = (id || null) === (curA() ? S.sel.a : null); btn(gx, wy + 34, aw, 28, id ? CFG.armors[id].n : 'None', () => { S.sel.a = id; p.hp = Math.min(p.hp, maxHp()); save(); }, { size: 9, col: sel ? UI.gold : UI.blue }); });
  tx(curA() ? 'Health +' + curA().hp + ', speed ' + (curA().spd >= 0 ? '+' : '') + curA().spd : 'No armor', x + 18, wy + 66, 11, UI.good, 'left', true);
  const ry = wy + 86;
  tx('Ranged', x + 18, ry, 12, UI.dim, 'left', true);
  btn(x + 80, ry - 6, 120, 26, 'Throwing stones', () => { S.sel.rg = 'stone'; save(); }, { size: 10, col: !useBow() ? UI.gold : UI.blue });
  if (S.lv.bow) btn(x + 206, ry - 6, 80, 26, 'Bow', () => { S.sel.rg = 'bow'; save(); }, { size: 10, col: useBow() ? UI.gold : UI.blue }); else btn(x + 206, ry - 6, 110, 26, 'Bow (craft it)', () => {}, { off: true, size: 10 });
  tx(useBow() ? 'Arrows ' + S.arrows + '/' + quiverCap() : 'Stones: ' + S.stone, x + 330, ry, 11, UI.good, 'left', true);
  tx('Axe ' + (S.lv.axe || 'none') + '   Pickaxe ' + (S.lv.pick || 'none') + '   Boots ' + (S.lv.boots || 'none') + '   Flask ' + S.fl + '/' + flaskCap() + '   Fish ' + fishCount(), x + 18, ry + 24, 11, '#fff', 'left', true);
  btn(x + 10, y + ph - 38, pw - 20, 32, 'CLOSE', () => { panel = 'none'; }, { size: 15 });
}
function tpTile(tx_, ty_) { if (mode === 'dun') leaveDungeon(); p.x = tx_ * TS + 16; p.y = ty_ * TS + 16; p.exitCd = 1; p.vx = p.vy = 0; }
function entr(id) { return ENTR.find(e => e.id === id); }
function tpEntr(id) { const e = entr(id); tpTile(e.tx, e.ty + 3); }
function drawCheat() {
  dim();
  const pages = [
    ['ITEMS', [
      ['+50 wood/stone in chest', () => { S.chest.wood += 50; S.chest.stone += 50; S.arrows = quiverCap(); }],
      ['+20 iron in chest', () => { S.chest.iron += 20; }],
      ['+10 of every drop', () => { for (const k of ['slime', 'tusk', 'fang', 'hide']) S.chest[k] += 10; }],
      ['+3 relics', () => { S.chest.relic += 3; }],
      ['+100 sea glass', () => { S.glass += 100; }],
      ['Full health + flask', () => { p.hp = maxHp(); S.fl = flaskCap(); }],
      ['Tools level 2', () => { S.lv.axe = Math.max(S.lv.axe, 2); S.lv.pick = Math.max(S.lv.pick, 2); S.lv.bow = 1; S.lv.rod = 1; }],
      ['Tools level 3', () => { S.lv.axe = 3; S.lv.pick = 3; S.lv.bow = 1; S.lv.rod = 1; }],
      ['Get every weapon', () => { for (const id in CFG.weapons) { S.own[id] = 1; S.wup[id] = S.wup[id] || 0; } S.sel.w = S.sel.w || 'club0'; }],
      ['Get every armor', () => { for (const id in CFG.armors) S.own[id] = 1; S.sel.a = S.sel.a || 'a0'; p.hp = maxHp(); }],
      ['Build whole base', () => { for (const id in CFG.build) S.built[id] = 1; }],
      ['All 4 boss parts', () => { for (const b of BOSSES) S.parts[b.id] = 1; }]]],
    ['WORLD', [
      ['To base', () => { if (mode === 'dun') leaveDungeon(); p.x = BASEP.x; p.y = BASEP.y + 56; }],
      ['To forest', () => tpTile(30, 84)], ['To quarry', () => tpTile(40, 40)], ['To bog', () => tpTile(140, 92)], ['To highlands', () => tpTile(142, 40)],
      ['To grassland', () => tpTile(95, 55)], ['To World Gate', () => tpTile(95, 33)], ['Open all gates (cheat)', () => { S.cheatGates = 1; S.forestOpen = 1; S.ritualSeen = 1; }],
      ['To Slime King cave', () => tpEntr('b0')], ['To Titan mine', () => tpEntr('b1')], ['To Bog hollow', () => tpEntr('b2')], ['To Warlord keep', () => tpEntr('b3')],
      ['To hidden burrow', () => tpEntr('h0')], ['To hidden mine', () => tpEntr('h1')], ['To hidden grotto', () => tpEntr('h2')],
      ['Enter boss dungeon', () => { if (mode === 'over') enterDungeon(ENTR[0]); }],
      ['Dungeon: skip to boss', () => { if (mode === 'over') enterDungeon(ENTR[0]); if (mode === 'dun' && M.boss) { for (const d of M.doors) openDoor(d, true); buildBridge(true); p.x = 14 * TS; p.y = 20 * TS; } }]]],
    ['TOGGLES', [
      [S.showMap ? 'Map: hide the rest' : 'Map: show everything', () => { S.showMap = !S.showMap; save(); }],
      [god ? 'Invincible: ON' : 'Invincible: off', () => { god = !god; say(god ? 'You cannot be hurt' : 'Normal again', 2); }],
      ['Reset all respawn timers', () => { S.camps = {}; S.dead = {}; if (mode === 'over') { initWorld(); } say('Camps, trees and rocks are back', 3); save(); }],
      ['Open the World Gate', () => { S.gateOpen = true; save(); }],
      ['Reset everything', () => { S = DEF(); fish = null; if (mode === 'dun') leaveDungeon(); p.x = BASEP.x; p.y = BASEP.y + 56; p.hp = maxHp(); E = []; initWorld(); setView(CFG.viewTiles); save(); say('Everything reset', 2); }]]]
  ], pw = Math.min(W - 16, 600), cols = 3, cw = (pw - 24 - (cols - 1) * 8) / cols, bh = 30, rowsMax = 5, ph = 82 + rowsMax * (bh + 4) + 8, x = (W - pw) / 2, y = Math.max(2, (H - ph) / 2);
  box(x, y, pw, ph); tx('CHEAT MENU', x + 16, y + 11, 16, '#d6b0ff', 'left', true);
  pages.forEach((pg, i) => btn(x + 150 + i * 96, y + 8, 90, 26, pg[0], () => { cheatPage = i; }, { size: 11, col: cheatPage === i ? ['#c9a0ff', '#8a5ad0'] : ['#6a5a90', '#463a68'] }));
  pages[cheatPage][1].forEach((it, i) => btn(x + 12 + (i % cols) * (cw + 8), y + 42 + Math.floor(i / cols) * (bh + 4), cw, bh, it[0], () => { panel = 'none'; it[1](); }, { size: 10, col: ['#9a7ad0', '#6a4aa0'] }));
  btn(x + 12, y + ph - 40, pw - 24, 34, 'CLOSE', () => { panel = 'none'; }, { size: 15 });
}
function drawDead() {
  dim(); tx('YOU DIED', W / 2, H * 0.06, 30, '#ff8a8a', 'center', true);
  const d = S.drop, list = d ? KINDS.filter(k => d[k] > 0).map(k => KNAME[k] + ' ' + d[k]).join('  ') : '';
  tx(d ? 'You dropped: ' + (list || 'nothing') + (d.glass ? '  sea glass ' + d.glass : '') : 'You carried nothing, so you lost nothing.', W / 2, H * 0.06 + 42, 13, '#d8d0f0', 'center', true);
  if (d) tx('It waits where you fell. Die again before you find it and it is gone for good.', W / 2, H * 0.06 + 60, 11, '#ffc4aa', 'center');
  if (lostDrop) tx('Your previous bag is gone for good.', W / 2, H * 0.06 + 76, 11, '#ff9a9a', 'center');
  const pw = Math.min(W - 32, 340), x = (W - pw) / 2;
  btn(x, H * 0.06 + 100, pw, 46, 'Wake up at base', respawnBase, { size: 17, col: UI.green });
  if (d) btn(x, H * 0.06 + 156, pw, 46, 'Ad: rescue the bag to base', () => startAd(() => { for (const k of KINDS) S.chest[k] += d[k] || 0; S.glass += d.glass || 0; S.drop = null; respawnBase(); }), { size: 13, col: UI.gold });
}
// ---- the world map, the fish book and the World Gate
function miniCanvas() {
  if (miniC) return miniC;
  const c = document.createElement('canvas'); c.width = OWD.MW; c.height = OWD.MH; const g = c.getContext('2d'), im = g.createImageData(c.width, c.height);
  const col = { 0: [120, 199, 85], 1: [79, 154, 74], 2: [163, 154, 136], 3: [95, 138, 99], 4: [151, 166, 138], 5: [199, 157, 104], 6: [74, 154, 224], 7: [96, 100, 116], 8: [138, 90, 58], 9: [138, 90, 58], 10: [168, 118, 60], 11: [240, 223, 168] };
  for (let i = 0; i < OWD.T.length; i++) { const k = col[OWD.T[i]] || col[0]; im.data[i * 4] = k[0]; im.data[i * 4 + 1] = k[1]; im.data[i * 4 + 2] = k[2]; im.data[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0); miniC = c; return c;
}
function drawMap() {
  dim();
  const k = Math.floor((H - 70) / OWD.MH * 10) / 10, mw = OWD.MW * k, mh = OWD.MH * k, pw = Math.min(W - 16, mw + 250), ph = mh + 56, x = (W - pw) / 2, y = Math.max(2, (H - ph) / 2), mx = x + 14, my = y + 38;
  box(x, y, pw, ph); tx('MAP', x + 16, y + 11, 16, '#ffe08a', 'left', true);
  ctx.imageSmoothingEnabled = false; ctx.drawImage(miniCanvas(), mx, my, mw, mh); ctx.imageSmoothingEnabled = true;
  if (!S.showMap) { ctx.fillStyle = '#0d0b18'; for (let cy_ = 0; cy_ < MCHn; cy_++) for (let cx_ = 0; cx_ < MCW; cx_++) if (!S.explored[cy_ * MCW + cx_]) ctx.fillRect(mx + cx_ * MCH * k - 0.3, my + cy_ * MCH * k - 0.3, MCH * k + 0.6, MCH * k + 0.6); }
  RR(mx, my, mw, mh, 2, null, 'rgba(255,255,255,0.4)', 1.5);
  const dot = (tx_, ty_, r, c, lab) => { const X = mx + (tx_ + 0.5) * k, Y = my + (ty_ + 0.5) * k; circ2(X, Y, r + 1.5, 'rgba(0,0,0,0.6)'); circ2(X, Y, r, c); if (lab) tx(lab, X, Y - r - 11, 9, '#fff', 'center', true); };
  dot(BASE_T.x, BASE_T.y, 4, '#ffe9a8', 'Base');
  if (seenAt(CAVE_T.x, CAVE_T.y)) dot(CAVE_T.x, CAVE_T.y, 4.5, S.gateOpen ? '#9ff3ea' : '#b8bdcc', 'Gate');
  for (const e of ENTR) if (seenAt(e.tx, e.ty)) dot(e.tx, e.ty, e.kind === 'boss' ? 4 : 3, e.kind === 'boss' ? (S.parts[BOSSES[e.boss].id] ? '#7be6a0' : '#e0443f') : '#ffd24a');
  if (S.showMap) for (const c of camps) if (!c.wild) dot(c.tx, c.ty, 2.2, '#ff9a5a');
  if (mode === 'over') { const pt = Math.floor(Date.now() / 300) % 2; dot(p.x / TS, p.y / TS, pt ? 4.2 : 3.2, '#fff'); }
  const rx = mx + mw + 16, rw = x + pw - rx - 14;
  tx('Zones', rx, my, 12, UI.dim, 'left', true);
  [['Beach', '#f0dfa8'], ['Forest', '#4f9a4a'], ['Quarry', '#a39a88'], ['Swamp', '#5f8a63'], ['Highlands', '#97a68a'], ['Grassland', '#78c755']].forEach((z, i) => { circ2(rx + 5, my + 22 + i * 12.5, 4, z[1]); tx(z[0], rx + 14, my + 15 + i * 12.5, 11, '#fff', 'left', true); });
  tx('Boss parts ' + partCount() + '/4', rx, my + 100, 12, UI.dim, 'left', true);
  BOSSES.forEach((b, i) => { circ2(rx + 5, my + 124 + i * 15, 4, S.parts[b.id] ? '#7be6a0' : '#e0443f'); tx(S.parts[b.id] ? b.part : b.name, rx + 14, my + 117 + i * 15, 10, S.parts[b.id] ? UI.good : '#fff', 'left', true); });
  tx(S.showMap ? 'Cheat: whole map shown' : 'Explore to uncover the map', rx, my + 182, 10, UI.dim, 'left', false);
  btn(rx, y + ph - 80, Math.min(rw, 150), 28, 'FISH BOOK', () => { panel = 'fishbook'; }, { size: 11, col: UI.blue });
  btn(rx, y + ph - 46, Math.min(rw, 150), 32, 'CLOSE', () => { panel = 'none'; }, { size: 14 });
}
function drawFishBook() {
  dim();
  const pw = Math.min(W - 16, 640), ph = 300, x = (W - pw) / 2, y = Math.max(2, (H - ph) / 2), cw = (pw - 24 - 16) / 3, rh = 74;
  box(x, y, pw, ph); tx('FISH BOOK', x + 16, y + 11, 16, '#9fd8ff', 'left', true);
  const got = FISH.filter(f => S.fish[f.id]).length; tx(got + '/' + FISH.length + ' species   In bag: ' + fishCount() + (S.buff ? '   Buff: ' + FISH.find(q => q.id === S.buff).n : ''), x + pw - 16, y + 14, 11, UI.dim, 'right', true);
  FISH.forEach((f, i) => {
    const gx = x + 12 + (i % 3) * (cw + 8), gy = y + 38 + Math.floor(i / 3) * rh, c = S.fish[f.id]; row(gx, gy, cw, rh - 6);
    tx(c ? f.n : '???', gx + 10, gy + 6, 13, c ? '#fff' : '#8a88a0', 'left', true);
    tx((f.pool === 'sea' ? 'Sea' : f.pool === 'river' ? 'Rivers and ponds' : 'Swamp') + ' - ' + ['common', 'uncommon', 'rare'][f.r], gx + 10, gy + 24, 9, c ? ['#b8f0b0', '#ffd88a', '#ffa0e0'][f.r] : '#6a6880', 'left', true);
    const ls = wrap(c ? f.d : 'Not caught yet. Keep fishing.', Math.floor(cw / 5.4)); ls.slice(0, 2).forEach((l, j) => tx(l, gx + 10, gy + 38 + j * 12, 9, UI.dim, 'left', false));
    if (c) tx('x' + c, gx + cw - 10, gy + 6, 12, '#9fd8ff', 'right', true);
  });
  btn(x + 10, y + ph - 38, pw - 20, 32, 'CLOSE', () => { panel = 'none'; }, { size: 15 });
}
function drawGatePanel() {
  dim();
  const pw = Math.min(W - 16, 560), ph = 270, x = (W - pw) / 2, y = Math.max(2, (H - ph) / 2), n = partCount();
  box(x, y, pw, ph); tx('THE WORLD GATE', x + 16, y + 11, 16, '#9ff3ea', 'left', true);
  tx(S.gateOpen ? 'The gate stands open.' : 'Four sockets, one for every boss part. Beat the four bosses in their dungeons.', x + pw / 2, y + 40, 11, UI.dim, 'center', false);
  const cw = (pw - 24 - 18) / 4, col = ['#d8a6ff', '#ffb070', '#a8e890', '#ff9a7a'];
  BOSSES.forEach((b, i) => {
    const gx = x + 12 + i * (cw + 6), gy = y + 62; row(gx, gy, cw, 92); const on = !!S.parts[b.id];
    circ2(gx + cw / 2, gy + 30, 18, '#14151c'); circ2(gx + cw / 2, gy + 30, 14, on ? col[i] : '#2a2c38');
    tx(on ? b.part : '???', gx + cw / 2, gy + 56, 11, on ? '#fff' : '#8a88a0', 'center', true); tx(b.name, gx + cw / 2, gy + 72, 9, UI.dim, 'center', false);
  });
  if (S.gateOpen || gateMsg) { tx('World 1 complete! The gate to the next world is open.', x + pw / 2, y + 168, 13, '#9ff3ea', 'center', true); tx('The next world is still being built. Thank you for playing!', x + pw / 2, y + 188, 11, UI.dim, 'center', false); }
  else btn(x + pw / 2 - 100, y + 168, 200, 40, n >= 4 ? 'OPEN THE GATE' : 'Parts ' + n + '/4', () => { S.gateOpen = true; gateMsg = true; bump(0.08, 8); save(); }, { off: n < 4, size: 15, col: UI.gold });
  btn(x + 10, y + ph - 40, pw - 20, 34, 'CLOSE', () => { panel = 'none'; }, { size: 15 });
}
function drawAd() {
  dim(); tx('AD (pretend)', W / 2, H * 0.3, 22, '#ffd24a', 'center', true);
  tx('Reward in ' + Math.max(1, Math.ceil(adT)) + '...', W / 2, H * 0.3 + 40, 15, '#fff', 'center');
  bar(W / 2 - 100, H * 0.3 + 76, 200, 12, 1 - adT / CFG.ad.fakeSecs, UI.gold);
}
function draw() {
  btns = []; drawWorld(); if (cine) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H * 0.11); ctx.fillRect(0, H * 0.89, W, H * 0.11); } else drawHUD();
  if (panel === 'bench') drawBench(); else if (panel === 'chest') drawChest(); else if (panel === 'stats') drawStats(); else if (panel === 'equip') drawEquip(); else if (panel === 'quests') drawQuestPanel(); else if (panel === 'cheat') drawCheat();
  else if (panel === 'dead') drawDead(); else if (panel === 'ad') drawAd();
  else if (panel === 'map') drawMap(); else if (panel === 'fishbook') drawFishBook(); else if (panel === 'gate') drawGatePanel();
  if (fd) {                                     // rest: fade to black, then back in
    const a = fd.t < 0.6 ? fd.t / 0.6 : Math.max(0, 1 - (fd.t - 0.6) / 0.8);
    ctx.fillStyle = 'rgba(8,6,16,' + Math.min(1, a) + ')'; ctx.fillRect(0, 0, W, H);
    if (a > 0.55) { ctx.globalAlpha = Math.min(1, (a - 0.55) / 0.3); tx('Resting...', W / 2, H / 2 - 12, 24, '#ffe9a8', 'center', true); ctx.globalAlpha = 1; }
  }
}

// ---------------------------------------------------------------- input
function hitBtn(x, y) {
  for (let i = btns.length - 1; i >= 0; i--) {
    const b = btns[i], inside = b.c ? Math.hypot(x - b.x, y - b.y) <= b.r : (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    if (inside) { if (!b.off) b.fn(); return true; }
  }
  return false;
}
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
  if (cine) return;
  if (hitBtn(e.clientX, e.clientY)) return;
  if (panel !== 'none') return;
  if (!stick && e.clientX < W * 0.62) stick = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY };
});
cv.addEventListener('pointermove', e => { if (stick && stick.id === e.pointerId) { stick.x = e.clientX; stick.y = e.clientY; } });
const endPtr = e => { if (stick && stick.id === e.pointerId) stick = null; };
cv.addEventListener('pointerup', endPtr); cv.addEventListener('pointercancel', endPtr);
cv.addEventListener('contextmenu', e => e.preventDefault());
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase(); keys[k] = true;
  if (e.repeat || cine) return;
  if (k === ' ') startDodge(); else if (k === 'r') toggleRanged(); else if (k === 'e' || k === 'enter') { const s = nearStation(); if (s) useStation(s); else if (fish) fishTap(); }
  else if (k === 'h') startHeal(); else if (k === 'f') { if (fish) fishTap(); else { const s = nearStation(); if (s) useStation(s); } } else if (k === 'm') { panel = panel === 'map' ? 'none' : 'map'; stick = null; } else if (k === 'q') { panel = panel === 'quests' ? 'none' : 'quests'; stick = null; } else if (k === 'g') { panel = panel === 'equip' ? 'none' : 'equip'; stick = null; } else if (k === 'escape') panel = 'none';
});
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

// ---------------------------------------------------------------- start
load(); initWorld(); setView(CFG.viewTiles);
p.hp = maxHp();
if (!S.seen) { S.seen = 1; say('You washed ashore with nothing. Pick up sticks and pebbles on the beach, then build a craft bench at the glowing spot.', 10); }
let last = performance.now();
function frame(t) { const dt = Math.min(0.05, (t - last) / 1000); last = t; try { update(dt); draw(); } catch (err) { console.error(err); } requestAnimationFrame(frame); }
requestAnimationFrame(frame);
window.addEventListener('pagehide', save);
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
// for testing
window.G = {
  S: () => S, p: () => p, E: () => E, B: () => B, PB: () => PB, camps: () => camps, M: () => M, OWD: () => OWD, mode: () => mode, panel: () => panel, CFG, QUESTS,
  ENTR, BOSSES, FISH, curD: () => curD, fish: () => fish, partCount, DS, buildStation, canBuild, built, startHeal, finishHeal, startFish, fishTap, catchFish, nearWater, canFish, buyNode, upgradeWeapon, equipNode, upCostW, curW, curA, dmg, reach, atkCd, maxHp, speed, flaskCap, revealMap, seenAt, aiBoss, cookFish, god: v => { god = v; }, setBench: (t, sel) => { benchTab = t; benchSel = sel || null; },
  enterDungeon, leaveDungeon, startAd, buy: buyUpgrade, buyStat, statCost, plv, addGlass, takeQuest, claimQuest, qEvent, tpTile, killEnemy, hitEnemy, mkEnemy, spawnCamp, solidTile, blockedAt, zoneAt,
  LOOT, flushLoot, cineNow: () => cine, sfxPlay, toggleMute, musicTick, muted: () => MUTED, forestGate, GUIDE, runGuide, guideStep, moveIn, useCabin, cabinSpot, moveSpot, applyBase, buffNow, buffTxt, fishCount, BEACH_P, CABIN_P, BASEP, startDodge, toggleRanged, craftArrows, quiverCap, openDoor, buildBridge, puzHit, checkRes, markDead, fmtTime, dirOf, sleep, sleepNow, checkCamps, campHours, useBow, heldKind, respawnBase, damagePlayer, invuln, give, deposit, take, stations, nearStation, useStation, restWorld, harvest,
  setPanel: v => { panel = v; }, setStick: v => { stick = v; }, setKeys: v => Object.assign(keys, v), resetKeys: () => { for (const k in keys) keys[k] = false; },
  sim: (sec, step) => { step = step || 1 / 60; for (let t = 0; t < sec; t += step) update(step); }, update, draw
};
