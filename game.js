'use strict';

/* ============ VOXELCRAFT ============
   Teil 1: Daten & reine Spiel-Logik (headless testbar)
   ==================================== */

/* ---------- Konstanten ---------- */
const CHUNK = 16, HEIGHT = 64, SEA = 22, REGION = 64;
const RENDER_DIST = 4;
const GRAVITY = 26, JUMP_V = 8.6, WALK = 4.5, SPRINT = 7.0, REACH = 6;
const SEED = 20240117;
const DAY_LEN = 600;

/* ---------- Blöcke ---------- */
const AIR = 0, GRASS = 1, DIRT = 2, STONE = 3, SAND = 4, LOG = 5, LEAVES = 6, WATER = 7;
const PLANK = 8, BRICK = 9, GLASS = 10, IRON_ORE = 11, SANDBAG = 12, SNOW = 13, TNT = 14;
const COBBLE = 15, GOLD_ORE = 16, GOLD_BLOCK = 17, LAMP = 18, WOOL = 19, DIAMOND_ORE = 20;
const STONE_BRICK = 21, PUMPKIN = 22, ICE = 23;
const CHEST = 24, DOOR = 25, DOOR_OPEN = 26, BED = 27, COAL_ORE = 28, CACTUS = 29, TORCH = 30, LAVA = 31, OBSIDIAN = 32;
const FARMLAND = 33, WHEAT1 = 34, WHEAT2 = 35, WHEAT3 = 36;
const NETHERRACK = 37, GLOWSTONE = 38, PORTAL = 39;
const COAL = 121;

const BLOCKS = {
  [GRASS]:    { name: 'Gras',      tiles: [1, 1, 2, 0, 1, 1],          drop: DIRT },
  [DIRT]:     { name: 'Erde',      tiles: [2, 2, 2, 2, 2, 2],          drop: DIRT },
  [STONE]:    { name: 'Stein',     tiles: [3, 3, 3, 3, 3, 3],          drop: STONE },
  [SAND]:     { name: 'Sand',      tiles: [4, 4, 4, 4, 4, 4],          drop: SAND },
  [LOG]:      { name: 'Holz',      tiles: [5, 5, 6, 6, 5, 5],          drop: LOG },
  [LEAVES]:   { name: 'Laub',      tiles: [7, 7, 7, 7, 7, 7],          drop: LEAVES },
  [WATER]:    { name: 'Wasser',    tiles: [8, 8, 8, 8, 8, 8],          drop: AIR },
  [PLANK]:    { name: 'Bretter',   tiles: [9, 9, 9, 9, 9, 9],          drop: PLANK },
  [BRICK]:    { name: 'Ziegel',    tiles: [10, 10, 10, 10, 10, 10],    drop: BRICK },
  [GLASS]:    { name: 'Glas',      tiles: [11, 11, 11, 11, 11, 11],    drop: GLASS },
  [IRON_ORE]: { name: 'Eisenerz',  tiles: [12, 12, 12, 12, 12, 12],    drop: IRON_ORE },
  [SANDBAG]:  { name: 'Sandsaecke',tiles: [13, 13, 13, 13, 13, 13],    drop: SANDBAG },
  [SNOW]:     { name: 'Schnee',    tiles: [15, 15, 15, 15, 15, 15],    drop: SNOW },
  [TNT]:      { name: 'TNT',       tiles: [14, 14, 14, 14, 14, 14],    drop: TNT },
  [COBBLE]:   { name: 'Bruchstein',tiles: [16, 16, 16, 16, 16, 16],    drop: COBBLE },
  [GOLD_ORE]: { name: 'Golderz',   tiles: [17, 17, 17, 17, 17, 17],    drop: GOLD_ORE },
  [GOLD_BLOCK]:{ name: 'Goldblock',tiles: [18, 18, 18, 18, 18, 18],    drop: GOLD_BLOCK },
  [LAMP]:     { name: 'Lampe',     tiles: [19, 19, 19, 19, 19, 19],    drop: LAMP },
  [WOOL]:     { name: 'Wolle',     tiles: [20, 20, 20, 20, 20, 20],    drop: WOOL },
  [DIAMOND_ORE]:{ name: 'Diamanterz', tiles: [21, 21, 21, 21, 21, 21], drop: DIAMOND_ORE },
  [STONE_BRICK]:{ name: 'Steinziegel', tiles: [22, 22, 22, 22, 22, 22], drop: STONE_BRICK },
  [PUMPKIN]:  { name: 'Kuerbis',   tiles: [23, 23, 23, 23, 23, 23],    drop: PUMPKIN },
  [ICE]:      { name: 'Eis',       tiles: [24, 24, 24, 24, 24, 24],    drop: ICE },
  [CHEST]:    { name: 'Kiste',     tiles: [25, 25, 25, 25, 25, 25],    drop: CHEST },
  [DOOR]:     { name: 'Tuer',      tiles: [26, 26, 26, 26, 26, 26],    drop: DOOR },
  [DOOR_OPEN]:{ name: 'Tuer (offen)', tiles: [27, 27, 27, 27, 27, 27],  drop: DOOR },
  [BED]:      { name: 'Bett',      tiles: [28, 28, 28, 28, 28, 28],    drop: BED },
  [COAL_ORE]: { name: 'Kohleerz',  tiles: [29, 29, 29, 29, 29, 29],    drop: COAL },
  [CACTUS]:   { name: 'Kaktus',    tiles: [30, 30, 30, 30, 30, 30],    drop: CACTUS },
  [TORCH]:    { name: 'Fackel',    tiles: [31, 31, 31, 31, 31, 31],    drop: TORCH },
  [LAVA]:     { name: 'Lava',      tiles: [32, 32, 32, 32, 32, 32],    drop: AIR },
  [OBSIDIAN]: { name: 'Obsidian',  tiles: [33, 33, 33, 33, 33, 33],    drop: OBSIDIAN },
  [FARMLAND]: { name: 'Ackerboden', tiles: [34, 34, 34, 34, 34, 34],   drop: DIRT },
  [WHEAT1]:   { name: 'Weizen (jung)',  tiles: [35, 35, 35, 35, 35, 35], drop: AIR },
  [WHEAT2]:   { name: 'Weizen (wachsen)', tiles: [36, 36, 36, 36, 36, 36], drop: AIR },
  [WHEAT3]:   { name: 'Weizen (reif)', tiles: [37, 37, 37, 37, 37, 37],  drop: AIR },
  [NETHERRACK]: { name: 'Netherrack', tiles: [38, 38, 38, 38, 38, 38],  drop: NETHERRACK },
  [GLOWSTONE]:  { name: 'Leuchtstein', tiles: [39, 39, 39, 39, 39, 39], drop: GLOWSTONE },
  [PORTAL]:     { name: 'Nether-Portal', tiles: [40, 40, 40, 40, 40, 40], drop: AIR },
};

/* ---------- Items (id >= 100) ---------- */
const STICK = 100, IRON = 101, AMMO = 102, PISTOL = 103, RIFLE = 104, SWORD = 105, MEAT = 106;
const GOLD = 107, SHOTGUN = 108, GRENADE = 109, MEDKIT = 110;
const DIAMOND = 111, DIAMOND_SWORD = 112, SNIPER = 113, VEST = 114, APPLE = 115;
const BOW = 116, ARROW = 117, MG = 118, RPG = 119, ROCKET = 120;
const SEEDS = 122, WHEAT = 123, BREAD = 124;

const ITEMS = {
  [STICK]:  { name: 'Stock',       kind: 'mat' },
  [IRON]:   { name: 'Eisenbarren', kind: 'mat' },
  [AMMO]:   { name: 'Munition',    kind: 'mat' },
  [PISTOL]: { name: 'Pistole',     kind: 'gun',  dmg: 4, cd: 0.32, spread: 0.012 },
  [RIFLE]:  { name: 'Sturmgewehr', kind: 'gun',  dmg: 6, cd: 0.11, spread: 0.03 },
  [SHOTGUN]:{ name: 'Schrotflinte',kind: 'gun',  dmg: 3, cd: 0.85, spread: 0.1, pellets: 6, ammoUse: 2 },
  [SWORD]:  { name: 'Schwert',     kind: 'tool', dmg: 5 },
  [MEAT]:   { name: 'Fleisch',     kind: 'food', heal: 6 },
  [GOLD]:   { name: 'Goldbarren',  kind: 'mat' },
  [GRENADE]:{ name: 'Granate',     kind: 'throw' },
  [MEDKIT]: { name: 'Verbandskasten', kind: 'food', heal: 20 },
  [DIAMOND]:{ name: 'Diamant',     kind: 'mat' },
  [DIAMOND_SWORD]: { name: 'Diamantschwert', kind: 'tool', dmg: 9 },
  [SNIPER]: { name: 'Scharfschuetzengewehr', kind: 'gun', dmg: 12, cd: 1.1, spread: 0.002, ammoUse: 2 },
  [VEST]:   { name: 'Schutzweste', kind: 'armor', reduce: 0.4 },
  [APPLE]:  { name: 'Apfel',       kind: 'food', heal: 4 },
  [BOW]:    { name: 'Bogen',       kind: 'gun',  dmg: 5, cd: 0.7, spread: 0.005, ammo: ARROW },
  [ARROW]:  { name: 'Pfeil',       kind: 'mat' },
  [COAL]:   { name: 'Kohle',       kind: 'mat' },
  [MG]:     { name: 'Maschinengewehr', kind: 'gun', dmg: 5, cd: 0.08, spread: 0.05 },
  [RPG]:    { name: 'Panzerfaust', kind: 'gun',  dmg: 0, cd: 1.6, spread: 0, projectile: true, ammoUse: 1, ammo: ROCKET },
  [ROCKET]: { name: 'Rakete',      kind: 'mat' },
  [SEEDS]:  { name: 'Weizensamen', kind: 'mat' },
  [WHEAT]:  { name: 'Weizen',      kind: 'mat' },
  [BREAD]:  { name: 'Brot',        kind: 'food', heal: 5 },
};

function itemName(id) {
  if (id < 100) return BLOCKS[id] ? BLOCKS[id].name : '?';
  return ITEMS[id] ? ITEMS[id].name : '?';
}
function itemKind(id) {
  if (id < 100) return BLOCKS[id] ? 'block' : null;
  return ITEMS[id] ? ITEMS[id].kind : null;
}

/* ---------- Rezepte ---------- */
const RECIPES = [
  { out: PLANK, n: 4, in: [[LOG, 1]] },
  { out: STICK, n: 4, in: [[PLANK, 2]] },
  { out: SWORD, n: 1, in: [[PLANK, 2], [STICK, 1]] },
  { out: GLASS, n: 1, in: [[SAND, 1]] },
  { out: BRICK, n: 1, in: [[DIRT, 2]] },
  { out: SANDBAG, n: 2, in: [[SAND, 4]] },
  { out: IRON,  n: 1, in: [[IRON_ORE, 3]] },
  { out: AMMO,  n: 8, in: [[IRON, 1]] },
  { out: PISTOL, n: 1, in: [[IRON, 2], [PLANK, 1], [STICK, 1]] },
  { out: RIFLE,  n: 1, in: [[IRON, 4], [PLANK, 2], [STICK, 2]] },
  { out: TNT,   n: 1, in: [[SAND, 2], [AMMO, 2]] },
  { out: COBBLE, n: 4, in: [[STONE, 1]] },
  { out: GOLD,  n: 1, in: [[GOLD_ORE, 3]] },
  { out: SHOTGUN, n: 1, in: [[IRON, 3], [GOLD, 1], [PLANK, 2]] },
  { out: GRENADE, n: 2, in: [[IRON, 1], [AMMO, 2]] },
  { out: MEDKIT, n: 1, in: [[LEAVES, 4], [MEAT, 1]] },
  { out: GOLD_BLOCK, n: 1, in: [[GOLD, 9]] },
  { out: GOLD,  n: 9, in: [[GOLD_BLOCK, 1]] },
  { out: LAMP,  n: 1, in: [[GOLD, 1], [GLASS, 1]] },
  { out: WOOL,  n: 1, in: [[LEAVES, 3]] },
  { out: BED,   n: 1, in: [[WOOL, 3], [PLANK, 3]] },
  { out: TORCH, n: 4, in: [[STICK, 1], [COAL, 1]] },
  { out: DIAMOND, n: 1, in: [[DIAMOND_ORE, 3]] },
  { out: DIAMOND_SWORD, n: 1, in: [[DIAMOND, 2], [STICK, 1]] },
  { out: SNIPER, n: 1, in: [[IRON, 4], [GOLD, 2], [DIAMOND, 1]] },
  { out: VEST,  n: 1, in: [[IRON, 4], [WOOL, 2]] },
  { out: STONE_BRICK, n: 4, in: [[STONE, 2]] },
  { out: BOW,   n: 1, in: [[STICK, 3], [WOOL, 1]] },
  { out: ARROW, n: 2, in: [[STICK, 1], [PLANK, 1]] },
  { out: MG,    n: 1, in: [[IRON, 6], [GOLD, 2], [PLANK, 2]] },
  { out: RPG,   n: 1, in: [[IRON, 5], [GOLD, 2]] },
  { out: ROCKET, n: 2, in: [[TNT, 1], [IRON, 2]] },
  { out: CHEST, n: 1, in: [[PLANK, 8]] },
  { out: DOOR,  n: 1, in: [[PLANK, 6]] },
  { out: BREAD, n: 1, in: [[WHEAT, 3]] },
];

/* ---------- Mods ---------- */
const MOD_DEFS = [
  { key: 'fly',       name: 'Flugmodus',    desc: 'Leertaste hoch, Shift runter (auch Taste F)' },
  { key: 'creative',  name: 'Kreativmodus', desc: 'Unendliche Ressourcen, kein Schaden' },
  { key: 'noZombies', name: 'Monster aus',  desc: 'Keine feindlichen Kreaturen' },
  { key: 'alwaysDay', name: 'Immer Tag',    desc: 'Tag/Nacht-Zyklus anhalten' },
  { key: 'noFall',    name: 'Kein Fallschaden', desc: 'Stuerze sind ungefaehrlich' },
  { key: 'bigBoom',   name: 'Riesige Explosionen', desc: 'TNT, Granaten & Creeper viel groesser' },
];
let mods = { fly: false, creative: false, noZombies: false, alwaysDay: false, noFall: false, bigBoom: false };
let settings = { fov: 75, sens: 1.0, sound: true, dist: 4 };

/* ---------- Hooks (vom UI-Teil gesetzt) ---------- */
const hooks = {
  toast() {}, sfx() {}, hitmark() {}, death() {},
};

/* ---------- Zustand ---------- */
let state = 'loading';
let underwater = false;
let gameT = 0;
let dayT = 0.25;

/* ---------- Zufall / Noise ---------- */
function hash2(x, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + (SEED | 0)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = (h ^ (h >>> 16)) >>> 0;
  return h / 4294967296;
}
function sstep(t) { return t * t * (3 - 2 * t); }
function valueNoise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z);
  const xf = x - xi, zf = z - zi;
  const a = hash2(xi, zi), b = hash2(xi + 1, zi), c = hash2(xi, zi + 1), d = hash2(xi + 1, zi + 1);
  const u = sstep(xf), v = sstep(zf);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, z, oct) {
  let amp = 1, freq = 1, sum = 0, norm = 0;
  for (let i = 0; i < oct; i++) {
    sum += valueNoise(x * freq, z * freq) * amp;
    norm += amp; amp *= 0.5; freq *= 2;
  }
  return sum / norm;
}
function hash3(x, y, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 2246822519) + Math.imul(z | 0, 668265263) + (SEED | 0)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = (h ^ (h >>> 16)) >>> 0;
  return h / 4294967296;
}
function valueNoise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = sstep(xf), v = sstep(yf), w = sstep(zf);
  const c000 = hash3(xi, yi, zi), c100 = hash3(xi + 1, yi, zi);
  const c010 = hash3(xi, yi + 1, zi), c110 = hash3(xi + 1, yi + 1, zi);
  const c001 = hash3(xi, yi, zi + 1), c101 = hash3(xi + 1, yi, zi + 1);
  const c011 = hash3(xi, yi + 1, zi + 1), c111 = hash3(xi + 1, yi + 1, zi + 1);
  const x00 = c000 + (c100 - c000) * u, x10 = c010 + (c110 - c010) * u;
  const x01 = c001 + (c101 - c001) * u, x11 = c011 + (c111 - c011) * u;
  const y0 = x00 + (x10 - x00) * v, y1 = x01 + (x11 - x01) * v;
  return y0 + (y1 - y0) * w;
}
function cave3(x, y, z) {
  const n1 = valueNoise3(x * 0.06, y * 0.09, z * 0.06);
  const n2 = valueNoise3(x * 0.06 + 55.5, y * 0.09 + 33.5, z * 0.06 - 77.5);
  return Math.abs(n1 - 0.5) < 0.055 && Math.abs(n2 - 0.5) < 0.055;
}

/* ---------- Terrain ---------- */
const hCache = new Map();
function height(x, z) {
  const k = x + ',' + z;
  const c = hCache.get(k);
  if (c !== undefined) return c;
  const n1 = fbm(x * 0.013, z * 0.013, 4);
  const n2 = fbm(x * 0.06 + 100.5, z * 0.06 + 100.5, 2);
  const h = Math.floor(10 + n1 * 36 + n2 * 5);
  if (hCache.size > 200000) hCache.clear();
  hCache.set(k, h);
  return h;
}

function isDesert(x, z) {
  return fbm(x * 0.004 + 900.5, z * 0.004 - 400.5, 2) < 0.34;
}

/* ---------- Doerfer ---------- */
const villageCache = new Map();
function villageHouses(rx, rz) {
  const k = rx + ',' + rz;
  if (villageCache.has(k)) return villageCache.get(k);
  let houses = null;
  if (hash2(rx * 3 + 11, rz * 3 + 17) < 0.3) {
    const cxw = rx * REGION + 20 + Math.floor(hash2(rx + 55, rz + 99) * (REGION - 40));
    const czw = rz * REGION + 20 + Math.floor(hash2(rx + 13, rz + 77) * (REGION - 40));
    if (height(cxw, czw) > SEA + 1) {
      houses = [];
      const n = 3 + Math.floor(hash2(rx + 7, rz + 31) * 4);
      for (let i = 0; i < n; i++) {
        const ang = hash2(rx * 97 + i, rz * 57 - i) * Math.PI * 2;
        const dist = 9 + hash2(rx + i * 13, rz - i * 7) * 20;
        const hx = Math.round(cxw + Math.cos(ang) * dist);
        const hz = Math.round(czw + Math.sin(ang) * dist);
        const g = height(hx, hz);
        if (g <= SEA + 1) continue;
        const big = hash2(hx * 3, hz * 3) < 0.5;
        houses.push({ x: hx, z: hz, hw: big ? 3 : 2, hd: big ? 3 : 2, ground: g });
      }
      if (houses.length === 0) houses = null;
    }
  }
  villageCache.set(k, houses);
  return houses;
}
function housesNear(x, z) {
  const rx = Math.floor(x / REGION), rz = Math.floor(z / REGION);
  let out = null;
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
    const hs = villageHouses(rx + dx, rz + dz);
    if (!hs) continue;
    for (const h of hs) {
      if (Math.abs(h.x - x) <= h.hw + 8 && Math.abs(h.z - z) <= h.hd + 8) {
        if (!out) out = [];
        out.push(h);
      }
    }
  }
  return out;
}
function inVillageArea(x, z) {
  const hs = housesNear(x, z);
  if (hs) {
    for (const h of hs) {
      if (Math.abs(h.x - x) <= h.hw + 1 && Math.abs(h.z - z) <= h.hd + 1) return true;
    }
  }
  const rx = Math.floor(x / REGION), rz = Math.floor(z / REGION);
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
    const ex = villageExtra(rx + dx, rz + dz);
    if (!ex) continue;
    if (ex.well && Math.abs(ex.well.x - x) <= 3 && Math.abs(ex.well.z - z) <= 3) return true;
    if (ex.farm && Math.abs(ex.farm.x - x) <= 4 && Math.abs(ex.farm.z - z) <= 4) return true;
    if (ex.smithy && Math.abs(ex.smithy.x - x) <= 4 && Math.abs(ex.smithy.z - z) <= 4) return true;
  }
  return false;
}

const villageExtraCache = new Map();
function villageSpot(hs, cxw, czw, seed, avoid) {
  for (let i = 0; i < 10; i++) {
    const ang = seed * 1.7 + i * 0.63;
    const dist = 11 + i * 1.5;
    const x = Math.round(cxw + Math.cos(ang) * dist);
    const z = Math.round(czw + Math.sin(ang) * dist);
    const g = height(x, z);
    if (g <= SEA + 1) continue;
    let clash = false;
    for (const h of hs) {
      if (Math.abs(h.x - x) <= h.hw + 2 && Math.abs(h.z - z) <= h.hd + 2) { clash = true; break; }
    }
    if (!clash && avoid && Math.abs(avoid.x - x) < 8 && Math.abs(avoid.z - z) < 8) clash = true;
    if (!clash) return { x, z, ground: g };
  }
  return null;
}
function villageExtra(rx, rz) {
  const k = rx + ',' + rz;
  if (villageExtraCache.has(k)) return villageExtraCache.get(k);
  const hs = villageHouses(rx, rz);
  let out = null;
  if (hs && hs.length >= 2) {
    let sx = 0, sz = 0;
    for (const h of hs) { sx += h.x; sz += h.z; }
    const cxw = Math.round(sx / hs.length), czw = Math.round(sz / hs.length);
    const gw = height(cxw, czw);
    if (gw > SEA + 1) {
      out = { well: { x: cxw, z: czw, ground: gw } };
      const sp = villageSpot(hs, cxw, czw, 1.3, null);
      if (sp) {
        out.smithy = sp;
        out.chest = { x: sp.x + 1, y: sp.ground + 1, z: sp.z + 1 };
      }
      const fp = villageSpot(hs, cxw, czw, 4.2, out.smithy || null);
      if (fp) out.farm = fp;
      out.lamps = [];
      for (const off of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
        const lx = cxw + off[0], lz = czw + off[1];
        const lg = height(lx, lz);
        if (lg > SEA) out.lamps.push({ x: lx, z: lz, ground: lg });
      }
    }
  }
  villageExtraCache.set(k, out);
  return out;
}
function smithyChestAt(x, y, z) {
  const rx = Math.floor(x / REGION), rz = Math.floor(z / REGION);
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
    const ex = villageExtra(rx + dx, rz + dz);
    if (ex && ex.chest && ex.chest.x === x && ex.chest.y === y && ex.chest.z === z) return true;
  }
  return false;
}
function chestLoot(x, y, z) {
  const h = n => hash2(x * 31 + y * 57 + z * 13 + n, y * 7 + z * 11 - x * 3 + n * 29);
  const c = new Array(9).fill(null);
  c[0] = { id: IRON, n: 3 + Math.floor(h(1) * 4) };
  if (h(2) < 0.6) c[1] = { id: BREAD, n: 1 + Math.floor(h(3) * 3) };
  if (h(4) < 0.5) c[2] = { id: AMMO, n: 2 + Math.floor(h(5) * 5) };
  if (h(6) < 0.35) c[3] = { id: GOLD, n: 1 + Math.floor(h(7) * 2) };
  if (h(8) < 0.15) c[4] = { id: DIAMOND, n: 1 };
  return c;
}

/* ---------- Chunk-Generierung ---------- */
function idx3(x, y, z) { return (y * CHUNK + z) * CHUNK + x; }

function setLocal(b, lx, y, lz, id, onlyAir) {
  if (lx < 0 || lx >= CHUNK || lz < 0 || lz >= CHUNK || y < 0 || y >= HEIGHT) return;
  const i = idx3(lx, y, lz);
  if (onlyAir && b[i] !== AIR) return;
  b[i] = id;
}

function paintHouse(b, cx, cz, H) {
  const x0 = H.x - H.hw, x1 = H.x + H.hw, z0 = H.z - H.hd, z1 = H.z + H.hd;
  if (x1 < cx * CHUNK - 1 || x0 > cx * CHUNK + CHUNK || z1 < cz * CHUNK - 1 || z0 > cz * CHUNK + CHUNK) return;
  const base = H.ground;
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    const lx = x - cx * CHUNK, lz = z - cz * CHUNK;
    const inChunk = lx >= 0 && lx < CHUNK && lz >= 0 && lz < CHUNK;
    if (!inChunk) continue;
    const perimeter = (x === x0 || x === x1 || z === z0 || z === z1);
    const corner = (x === x0 || x === x1) && (z === z0 || z === z1);
    for (let y = base - 3; y <= base + 8 && y < HEIGHT; y++) {
      let id;
      if (y < base) id = DIRT;
      else if (y === base) id = PLANK;
      else if (y <= base + 3) {
        if (perimeter) {
          if (corner) id = LOG;
          else if (y === base + 2 && ((x === x0 || x === x1) ? (z % 2 === 0) : (x % 2 === 0))) id = GLASS;
          else id = PLANK;
        } else id = AIR;
      }
      else if (y === base + 4) id = PLANK;
      else id = AIR;
      b[idx3(lx, y, lz)] = id;
    }
  }
  const dzm = z0;
  if (H.x >= cx * CHUNK && H.x < cx * CHUNK + CHUNK && dzm >= cz * CHUNK && dzm < cz * CHUNK + CHUNK) {
    const lx = H.x - cx * CHUNK, lz = dzm - cz * CHUNK;
    if (base + 2 < HEIGHT) {
      b[idx3(lx, base + 1, lz)] = AIR;
      b[idx3(lx, base + 2, lz)] = AIR;
    }
  }
}

/* ---------- Nether ---------- */
function genNetherChunk(cx, cz) {
  const b = new Uint8Array(CHUNK * CHUNK * HEIGHT);
  for (let lx = 0; lx < CHUNK; lx++) for (let lz = 0; lz < CHUNK; lz++) {
    const wx = cx * CHUNK + lx, wz = cz * CHUNK + lz;
    const floorH = 3 + Math.floor(fbm(wx * 0.02 + 500.5, wz * 0.02 + 100.5, 3) * 16);
    const roofH = 46 + Math.floor(fbm(wx * 0.015 - 300.5, wz * 0.015 + 700.5, 2) * 8);
    for (let y = 0; y < HEIGHT; y++) {
      let id;
      if (y <= floorH || y >= roofH) id = NETHERRACK;
      else id = AIR;
      if (id === AIR && y <= 7) id = LAVA;
      if (id === NETHERRACK && y >= roofH - 1 && hash2(wx * 7 + y, wz * 9 - y) < 0.012) id = GLOWSTONE;
      if (id === NETHERRACK && y <= floorH - 3 && hash2(wx * 11 + y * 5, wz * 7 - y * 3) < 0.02) id = GOLD_ORE;
      if (id === NETHERRACK && y > 9 && y < roofH - 3 && cave3(wx, y, wz)) id = AIR;
      b[idx3(lx, y, lz)] = id;
    }
  }
  return b;
}

function portalRectOk(h0, h1, y0, y1, fixed, axis) {
  for (let hx = h0 - 1; hx <= h1 + 1; hx++) {
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      const border = (hx === h0 - 1 || hx === h1 + 1 || y === y0 - 1 || y === y1 + 1);
      const bx = axis === 'x' ? hx : fixed;
      const bz = axis === 'x' ? fixed : hx;
      const id = getBlock(bx, y, bz);
      if (border && id !== OBSIDIAN) return false;
      if (!border && id !== AIR) return false;
    }
  }
  return true;
}
function lightPortal(x, y, z) {
  if (getBlock(x, y, z) !== AIR) return false;
  for (const axis of ['x', 'z']) {
    const fixed = axis === 'x' ? z : x;
    let h0 = axis === 'x' ? x : z, h1 = h0;
    let y0 = y, y1 = y;
    const gid = (hx, hy) => (axis === 'x' ? getBlock(hx, hy, fixed) : getBlock(fixed, hy, hx));
    while (h1 - h0 < 3 && gid(h0 - 1, y0) === AIR) h0--;
    while (h1 - h0 < 3 && gid(h1 + 1, y0) === AIR) h1++;
    while (y1 - y0 < 4 && gid(h0, y1 + 1) === AIR) y1++;
    while (y1 - y0 < 4 && gid(h0, y0 - 1) === AIR) y0--;
    if (portalRectOk(h0, h1, y0, y1, fixed, axis)) {
      for (let hx = h0; hx <= h1; hx++) for (let yy = y0; yy <= y1; yy++) {
        if (axis === 'x') setBlock(hx, yy, fixed, PORTAL);
        else setBlock(fixed, yy, hx, PORTAL);
      }
      hooks.sfx('place');
      return true;
    }
  }
  return false;
}

let portalCd = 0, inPortalT = 0;
function switchDim() {
  const px = Math.floor(player.x), pz = Math.floor(player.z);
  const oldDim = dim;
  dim = dim === 0 ? 1 : 0;
  let ty = null;
  if (dim === 1) {
    for (let y = 30; y >= 10; y--) {
      if (getBlock(px, y, pz) === AIR && getBlock(px, y + 1, pz) === AIR &&
          isSolid(getBlock(px, y - 1, pz)) && getBlock(px, y - 1, pz) !== LAVA) { ty = y; break; }
    }
  } else {
    const h = height(px, pz);
    if (h > SEA && h < HEIGHT - 6) ty = h + 1;
  }
  if (ty === null) { dim = oldDim; return false; }
  setBlock(px, ty, pz, PORTAL);
  setBlock(px, ty + 1, pz, PORTAL);
  player.x = px + 0.5; player.y = ty; player.z = pz + 0.5;
  player.vx = player.vy = player.vz = 0;
  portalCd = 5;
  hooks.toast(dim === 1 ? 'Willkommen im Nether!' : 'Zurueck in der Oberwelt!');
  return true;
}

/* ---------- Dorf-Strukturen ---------- */
function paintWell(b, cx, cz, W) {
  for (let dx2 = -1; dx2 <= 1; dx2++) for (let dz2 = -1; dz2 <= 1; dz2++) {
    const rim = Math.abs(dx2) === 1 || Math.abs(dz2) === 1;
    const lx = W.x + dx2 - cx * CHUNK, lz = W.z + dz2 - cz * CHUNK;
    setLocal(b, lx, W.ground - 1, lz, COBBLE, false);
    setLocal(b, lx, W.ground, lz, rim ? COBBLE : WATER, false);
    setLocal(b, lx, W.ground + 1, lz, rim ? COBBLE : AIR, false);
    setLocal(b, lx, W.ground + 2, lz, AIR, false);
  }
}
function paintFarm(b, cx, cz, F) {
  for (let dx2 = -2; dx2 <= 2; dx2++) for (let dz2 = -2; dz2 <= 2; dz2++) {
    const border = Math.abs(dx2) === 2 || Math.abs(dz2) === 2;
    const channel = dz2 === 0 && !border;
    const lx = F.x + dx2 - cx * CHUNK, lz = F.z + dz2 - cz * CHUNK;
    setLocal(b, lx, F.ground, lz, border ? COBBLE : (channel ? WATER : FARMLAND), false);
    setLocal(b, lx, F.ground + 1, lz, (!border && !channel) ? WHEAT3 : AIR, false);
    setLocal(b, lx, F.ground + 2, lz, AIR, false);
  }
}
function paintSmithy(b, cx, cz, S) {
  for (let dx2 = -2; dx2 <= 2; dx2++) for (let dz2 = -2; dz2 <= 2; dz2++) {
    const border = Math.abs(dx2) === 2 || Math.abs(dz2) === 2;
    const lx = S.x + dx2 - cx * CHUNK, lz = S.z + dz2 - cz * CHUNK;
    setLocal(b, lx, S.ground, lz, border ? COBBLE : ((dx2 === -1 && dz2 === -1) ? LAVA : COBBLE), false);
    for (let dy = 1; dy <= 2; dy++) {
      const doorway = (dz2 === 2 && dx2 === 0 && dy === 1);
      setLocal(b, lx, S.ground + dy, lz, border && !doorway ? COBBLE : AIR, false);
    }
    setLocal(b, lx, S.ground + 3, lz, (border && dz2 === 2 && dx2 === 0) ? LAMP : AIR, false);
  }
  setLocal(b, S.x + 1 - cx * CHUNK, S.ground + 1, S.z + 1 - cz * CHUNK, CHEST, false);
}
function paintLamp(b, cx, cz, L) {
  const lx = L.x - cx * CHUNK, lz = L.z - cz * CHUNK;
  setLocal(b, lx, L.ground + 1, lz, LOG, true);
  setLocal(b, lx, L.ground + 2, lz, LOG, true);
  setLocal(b, lx, L.ground + 3, lz, LAMP, true);
}

function genChunk(cx, cz) {
  const b = new Uint8Array(CHUNK * CHUNK * HEIGHT);
  for (let lx = 0; lx < CHUNK; lx++) for (let lz = 0; lz < CHUNK; lz++) {
    const wx = cx * CHUNK + lx, wz = cz * CHUNK + lz;
    const h = height(wx, wz);
    const beach = h <= SEA + 1;
    const desert = !beach && isDesert(wx, wz);
    for (let y = 0; y < HEIGHT; y++) {
      let id = AIR;
      if (y <= h) {
        if (y === h) id = (beach || desert) ? SAND : (h >= 40 ? SNOW : GRASS);
        else if (y > h - 4) id = (beach || desert) ? SAND : DIRT;
        else id = (y < 26 && hash2(wx * 11 + y * 53, wz * 7 - y * 29) < 0.035) ? COAL_ORE
             : ((y < 14 && hash2(wx * 7 + y * 131, wz * 13 - y * 17) < 0.06) ? IRON_ORE
             : ((y < 9 && hash2(wx * 5 - y * 91, wz * 11 + y * 43) < 0.03) ? GOLD_ORE
             : ((y < 7 && hash2(wx * 3 + y * 61, wz * 17 - y * 29) < 0.02) ? DIAMOND_ORE
             : ((y < 7 && hash2(wx * 13 + y * 71, wz * 17 - y * 41) < 0.012) ? OBSIDIAN : STONE))));
      } else if (y <= SEA) id = (fbm(wx * 0.005 + 300.5, wz * 0.005 - 200.5, 2) < 0.4 && y === SEA) ? ICE : WATER;
      if (id !== AIR && id !== WATER && h > SEA + 2 && y > 3 && y < h - 3 && cave3(wx, y, wz)) id = AIR;
      if (id === AIR && y <= 5 && h > SEA + 2) id = LAVA;
      b[idx3(lx, y, lz)] = id;
    }
  }
  for (let lx = -3; lx < CHUNK + 3; lx++) for (let lz = -3; lz < CHUNK + 3; lz++) {
    const wx = cx * CHUNK + lx, wz = cz * CHUNK + lz;
    const h = height(wx, wz);
    if (h <= SEA + 1 || h > HEIGHT - 10) continue;
    if (h < 40 && hash2(wx + 4242, wz + 8484) < 0.004 && !inVillageArea(wx, wz)) {
      setLocal(b, lx, h + 1, lz, PUMPKIN, true);
    }
    if (isDesert(wx, wz)) {
      if (hash2(wx + 7777, wz + 8888) < 0.01 && !inVillageArea(wx, wz)) {
        const ch2 = 2 + Math.floor(hash2(wx + 555, wz + 666) * 2);
        for (let dy = 1; dy <= ch2; dy++) setLocal(b, lx, h + dy, lz, CACTUS, true);
      }
      continue;
    }
    const forest = fbm(wx * 0.006 + 444.5, wz * 0.006 + 222.5, 2) > 0.58;
    if (hash2(wx + 917, wz + 7919) >= (forest ? 0.055 : 0.012)) continue;
    if (inVillageArea(wx, wz)) continue;
    const th = 4 + Math.floor(hash2(wx + 333, wz + 777) * 3);
    for (let dy = th - 2; dy <= th + 1; dy++) {
      const r = dy >= th ? 1 : 2;
      for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
        if (dy === th + 1 && Math.abs(dx) + Math.abs(dz) > 1) continue;
        if (Math.abs(dx) === r && Math.abs(dz) === r && hash2(wx + dx * 5 + dy, wz + dz * 3) < 0.5) continue;
        setLocal(b, lx + dx, h + 1 + dy, lz + dz, LEAVES, true);
      }
    }
    for (let dy = 1; dy <= th; dy++) setLocal(b, lx, h + dy, lz, LOG, false);
  }
  const rcx = Math.floor((cx * CHUNK + 8) / REGION), rcz = Math.floor((cz * CHUNK + 8) / REGION);
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
    const hs = villageHouses(rcx + dx, rcz + dz);
    if (!hs) continue;
    for (const H of hs) paintHouse(b, cx, cz, H);
    const ex = villageExtra(rcx + dx, rcz + dz);
    if (ex) {
      if (ex.farm) paintFarm(b, cx, cz, ex.farm);
      if (ex.smithy) paintSmithy(b, cx, cz, ex.smithy);
      if (ex.well) paintWell(b, cx, cz, ex.well);
      for (const L of ex.lamps) paintLamp(b, cx, cz, L);
    }
  }
  return b;
}

/* ---------- Welt-Zugriff ---------- */
const chunks = new Map();
let dim = 0;
let edits = { 0: {}, 1: {} };

function ckey(cx, cz) { return dim + ':' + cx + ',' + cz; }

function applyEdits(c) {
  const ed = edits[dim] || {};
  for (const k in ed) {
    const p = k.split(',');
    const x = +p[0], y = +p[1], z = +p[2];
    if (y < 0 || y >= HEIGHT) continue;
    if (Math.floor(x / CHUNK) === c.cx && Math.floor(z / CHUNK) === c.cz) {
      c.blocks[idx3(x - c.cx * CHUNK, y, z - c.cz * CHUNK)] = ed[k];
    }
  }
}

function getChunk(cx, cz) {
  const k = ckey(cx, cz);
  let c = chunks.get(k);
  if (!c) {
    c = { cx, cz, blocks: dim === 1 ? genNetherChunk(cx, cz) : genChunk(cx, cz), meshO: null, meshT: null, dirty: true };
    applyEdits(c);
    chunks.set(k, c);
  }
  return c;
}

function getBlock(x, y, z) {
  if (y < 0) return STONE;
  if (y >= HEIGHT) return AIR;
  const cx = Math.floor(x / CHUNK), cz = Math.floor(z / CHUNK);
  return getChunk(cx, cz).blocks[idx3(x - cx * CHUNK, y, z - cz * CHUNK)];
}

function isOpaque(id) { return id !== AIR && id !== WATER && id !== GLASS && id !== DOOR_OPEN && id !== WHEAT1 && id !== WHEAT2 && id !== WHEAT3 && id !== PORTAL; }
function isSolid(id) { return id !== AIR && id !== WATER && id !== DOOR_OPEN && id !== LAVA && id !== WHEAT1 && id !== WHEAT2 && id !== WHEAT3 && id !== PORTAL; }

function markDirty(cx, cz) {
  const c = chunks.get(ckey(cx, cz));
  if (c) c.dirty = true;
}

function setBlock(x, y, z, id) {
  if (y < 0 || y >= HEIGHT) return false;
  const cx = Math.floor(x / CHUNK), cz = Math.floor(z / CHUNK);
  const c = getChunk(cx, cz);
  const lx = x - cx * CHUNK, lz = z - cz * CHUNK;
  c.blocks[idx3(lx, y, lz)] = id;
  if (!edits[dim]) edits[dim] = {};
  edits[dim][x + ',' + y + ',' + z] = id;
  saveEdits();
  c.dirty = true;
  if (lx === 0) markDirty(cx - 1, cz);
  if (lx === CHUNK - 1) markDirty(cx + 1, cz);
  if (lz === 0) markDirty(cx, cz - 1);
  if (lz === CHUNK - 1) markDirty(cx, cz + 1);
  if (id === AIR) queueWater(x, y, z);
  return true;
}

/* ---------- Wasser-Physik (einfaches Fließen) ---------- */
const waterQueue = new Set();
let waterT = 0;
function queueWater(x, y, z) {
  if (y < 0 || y >= HEIGHT) return;
  waterQueue.add(x + ',' + y + ',' + z);
}
function updateWater(dt) {
  waterT -= dt;
  if (waterT > 0 || waterQueue.size === 0) return;
  waterT = 0.2;
  const batch = Array.from(waterQueue);
  for (const k of batch) {
    waterQueue.delete(k);
    const p = k.split(',');
    const x = +p[0], y = +p[1], z = +p[2];
    if (getBlock(x, y, z) !== AIR) continue;
    let src = y < HEIGHT - 1 && getBlock(x, y + 1, z) === WATER;
    if (!src && y <= SEA) {
      src = getBlock(x + 1, y, z) === WATER || getBlock(x - 1, y, z) === WATER ||
            getBlock(x, y, z + 1) === WATER || getBlock(x, y, z - 1) === WATER;
    }
    if (!src) continue;
    setBlock(x, y, z, WATER);
    queueWater(x, y - 1, z);
    if (y <= SEA) {
      queueWater(x + 1, y, z);
      queueWater(x - 1, y, z);
      queueWater(x, y, z + 1);
      queueWater(x, y, z - 1);
    }
  }
}

/* ---------- Raycast ---------- */
function raycastBlocks(ox, oy, oz, dx, dy, dz, maxDist) {
  let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz);
  const stepX = dx > 0 ? 1 : -1, stepY = dy > 0 ? 1 : -1, stepZ = dz > 0 ? 1 : -1;
  const tdx = dx !== 0 ? Math.abs(1 / dx) : Infinity;
  const tdy = dy !== 0 ? Math.abs(1 / dy) : Infinity;
  const tdz = dz !== 0 ? Math.abs(1 / dz) : Infinity;
  let tmx = dx !== 0 ? (dx > 0 ? (x + 1 - ox) : (ox - x)) * tdx : Infinity;
  let tmy = dy !== 0 ? (dy > 0 ? (y + 1 - oy) : (oy - y)) * tdy : Infinity;
  let tmz = dz !== 0 ? (dz > 0 ? (z + 1 - oz) : (oz - z)) * tdz : Infinity;
  let nx = 0, ny = 0, nz = 0, t = 0;
  for (let i = 0; i < 512; i++) {
    const id = getBlock(x, y, z);
    if (isSolid(id) || id === DOOR_OPEN || id === WHEAT1 || id === WHEAT2 || id === WHEAT3) return { x, y, z, nx, ny, nz, dist: t, id };
    if (tmx < tmy && tmx < tmz) { x += stepX; t = tmx; tmx += tdx; nx = -stepX; ny = 0; nz = 0; }
    else if (tmy < tmz) { y += stepY; t = tmy; tmy += tdy; nx = 0; ny = -stepY; nz = 0; }
    else { z += stepZ; t = tmz; tmz += tdz; nx = 0; ny = 0; nz = -stepZ; }
    if (t > maxDist) return null;
  }
  return null;
}

function rayBox(ox, oy, oz, dx, dy, dz, minx, miny, minz, maxx, maxy, maxz) {
  let t0 = 0, t1 = Infinity;
  const o = [ox, oy, oz], d = [dx, dy, dz], mn = [minx, miny, minz], mx = [maxx, maxy, maxz];
  for (let a = 0; a < 3; a++) {
    if (Math.abs(d[a]) < 1e-9) {
      if (o[a] < mn[a] || o[a] > mx[a]) return Infinity;
    } else {
      let ta = (mn[a] - o[a]) / d[a], tb = (mx[a] - o[a]) / d[a];
      if (ta > tb) { const tmp = ta; ta = tb; tb = tmp; }
      if (ta > t0) t0 = ta;
      if (tb < t1) t1 = tb;
      if (t0 > t1) return Infinity;
    }
  }
  return t0;
}

/* ---------- Physik (Entities) ---------- */
function entBox(e) {
  return { x0: e.x - e.w, x1: e.x + e.w, y0: e.y, y1: e.y + e.h, z0: e.z - e.w, z1: e.z + e.w };
}

function moveAxis(e, axis, amt) {
  if (amt === 0) return;
  if (axis === 0) e.x += amt; else if (axis === 1) e.y += amt; else e.z += amt;
  const b = entBox(e);
  const x0 = Math.floor(b.x0), x1 = Math.floor(b.x1);
  const y0 = Math.floor(b.y0), y1 = Math.floor(b.y1);
  const z0 = Math.floor(b.z0), z1 = Math.floor(b.z1);
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) {
    if (!isSolid(getBlock(x, y, z))) continue;
    const bb = entBox(e);
    if (bb.x1 <= x || bb.x0 >= x + 1 || bb.y1 <= y || bb.y0 >= y + 1 || bb.z1 <= z || bb.z0 >= z + 1) continue;
    if (axis === 0) {
      e.x = amt > 0 ? x - e.w - 0.001 : x + 1 + e.w + 0.001;
      e.vx = 0; e.hitWall = true;
    } else if (axis === 1) {
      if (amt > 0) { e.y = y - e.h - 0.001; e.vy = 0; }
      else { e.y = y + 1; e.vy = 0; e.onGround = true; }
    } else {
      e.z = amt > 0 ? z - e.w - 0.001 : z + 1 + e.w + 0.001;
      e.vz = 0; e.hitWall = true;
    }
    return;
  }
}

function collideEntity(e, dt) {
  const dx = e.vx * dt, dy = e.vy * dt, dz = e.vz * dt;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) / 0.45));
  e.onGround = false; e.hitWall = false;
  for (let s = 0; s < steps; s++) {
    moveAxis(e, 0, dx / steps);
    moveAxis(e, 1, dy / steps);
    moveAxis(e, 2, dz / steps);
  }
}

/* ---------- Spieler ---------- */
const player = {
  x: 8.5, y: 40, z: 8.5, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0,
  w: 0.3, h: 1.8, eye: 1.62, onGround: false, hitWall: false,
  hp: 20, maxHp: 20, dead: false, lastDmg: -99, inWater: false,
  hunger: 20, air: 10, xp: 0, level: 0,
};
let spawnPoint = { x: 8.5, y: 40, z: 8.5 };

function damagePlayer(d, src) {
  if (player.dead || mods.creative) return;
  if (state !== 'playing') return;
  if (src !== 'void' && (inv[VEST] || 0) > 0 && ITEMS[VEST].reduce) d = Math.max(1, Math.ceil(d * (1 - ITEMS[VEST].reduce)));
  if (ench.prot > 0) d = Math.max(1, Math.round(d * (1 - 0.12 * ench.prot)));
  player.hp -= d;
  player.lastDmg = gameT;
  hooks.sfx('hurt');
  if (player.hp <= 0) {
    player.hp = 0;
    player.dead = true;
    dropAllItems();
    hooks.death();
  }
}

function dropAllItems() {
  for (const key of Object.keys(inv)) {
    const n = inv[key];
    if (n > 0) spawnDrop(+key, n, player.x, player.y + 0.6, player.z);
    delete inv[key];
  }
  for (let i = 0; i < 9; i++) hotbar[i] = null;
  if (player.xp > 0) spawnOrbs(player.x, player.y + 0.6, player.z, player.xp);
  player.xp = 0;
  saveAll();
}

/* ---------- XP ---------- */
function xpToNext() { return 10 + player.level * 5; }
function addXp(n) {
  player.xp += n;
  let leveled = false;
  while (player.xp >= xpToNext()) {
    player.xp -= xpToNext();
    player.level++;
    leveled = true;
  }
  if (leveled) hooks.toast('Level ' + player.level + ' erreicht!');
}

const ORE_XP = { [COAL_ORE]: 1, [IRON_ORE]: 2, [GOLD_ORE]: 3, [DIAMOND_ORE]: 7, [OBSIDIAN]: 4 };

function findSpawn() {
  for (let r = 0; r < 80; r++) {
    for (let a = 0; a < 8; a++) {
      const x = 8 + Math.round(Math.sin(r * 2.4 + a * 1.3) * r * 2);
      const z = 8 + Math.round(Math.cos(r * 1.7 + a * 1.9) * r * 2);
      const h = height(x, z);
      if (h > SEA + 1 && h < HEIGHT - 8 && !inVillageArea(x, z)) return { x: x + 0.5, y: h + 2, z: z + 0.5 };
    }
  }
  return { x: 8.5, y: height(8, 8) + 3, z: 8.5 };
}

/* ---------- Inventar & Crafting ---------- */
let inv = {};
let hotbar = [SWORD, DIRT, STONE, PLANK, LOG, GLASS, SAND, BRICK, 0];
let sel = 0;

function countOf(id) { return inv[id] || 0; }
function addItem(id, n) {
  inv[id] = (inv[id] || 0) + n;
  if (inv[id] <= 0) delete inv[id];
}
function takeItem(id, n) {
  if (mods.creative) return true;
  if ((inv[id] || 0) < n) return false;
  addItem(id, -n);
  return true;
}
function canCraft(r) {
  if (mods.creative) return true;
  return r.in.every(pair => (inv[pair[0]] || 0) >= pair[1]);
}
function tryCraft(r) {
  if (!canCraft(r)) return false;
  if (!mods.creative) for (const pair of r.in) addItem(pair[0], -pair[1]);
  addItem(r.out, r.n);
  return true;
}

/* ---------- Mobs ---------- */
const MOB_TYPES = {
  pig:    { w: 0.45, h: 0.9, hp: 8,  speed: 1.7, hostile: false, drops: [[MEAT, 1, 2]] },
  zombie: { w: 0.35, h: 1.8, hp: 12, speed: 2.4, hostile: true, dmg: 3, drops: [[AMMO, 0, 2]] },
  skeleton: { w: 0.35, h: 1.8, hp: 10, speed: 2.0, hostile: true, dmg: 2, ranged: true, drops: [[AMMO, 1, 3]] },
  cow:    { w: 0.45, h: 1.3, hp: 10, speed: 1.5, hostile: false, drops: [[MEAT, 2, 3]] },
  sheep:  { w: 0.4,  h: 1.2, hp: 8,  speed: 1.5, hostile: false, drops: [[WOOL, 1, 2]] },
  chicken:{ w: 0.2,  h: 0.6, hp: 4,  speed: 1.6, hostile: false, drops: [[MEAT, 1, 1]] },
  creeper:{ w: 0.35, h: 1.6, hp: 10, speed: 2.1, hostile: true, dmg: 0, drops: [[AMMO, 0, 1]] },
  spider: { w: 0.4,  h: 0.7, hp: 8,  speed: 3.0, hostile: true, dmg: 2, drops: [[STICK, 0, 1]] },
  villager: { w: 0.35, h: 1.8, hp: 20, speed: 1.2, hostile: false, dmg: 0, trader: true, drops: [] },
};
const MOB_PARTS = {
  villager: [
    { s: [0.5, 0.5, 0.5], o: [0, 1.55, 0], c: [0.82, 0.65, 0.5] },
    { s: [0.09, 0.09, 0.03], o: [0.12, 1.62, 0.26], c: [0.1, 0.15, 0.2], eye: true },
    { s: [0.09, 0.09, 0.03], o: [-0.12, 1.62, 0.26], c: [0.1, 0.15, 0.2], eye: true },
    { s: [0.1, 0.22, 0.1], o: [0, 1.48, 0.28], c: [0.72, 0.55, 0.42] },
    { s: [0.56, 0.85, 0.34], o: [0, 0.88, 0], c: [0.45, 0.3, 0.2] },
    { s: [0.16, 0.16, 0.5], o: [0.32, 1.05, 0.2], c: [0.42, 0.28, 0.19] },
    { s: [0.16, 0.16, 0.5], o: [-0.32, 1.05, 0.2], c: [0.42, 0.28, 0.19] },
    { s: [0.18, 0.45, 0.18], o: [0.14, 0.22, 0], c: [0.35, 0.24, 0.17], leg: 1 },
    { s: [0.18, 0.45, 0.18], o: [-0.14, 0.22, 0], c: [0.35, 0.24, 0.17], leg: -1 },
  ],
  pig: [
    { s: [0.9, 0.55, 0.62], o: [0, 0.5, 0], c: [0.94, 0.62, 0.66] },
    { s: [0.42, 0.42, 0.42], o: [0, 0.66, 0.55], c: [0.96, 0.66, 0.7] },
    { s: [0.16, 0.14, 0.08], o: [0, 0.6, 0.79], c: [0.85, 0.45, 0.5] },
    { s: [0.09, 0.09, 0.03], o: [0.12, 0.76, 0.77], c: [0.12, 0.12, 0.15], eye: true },
    { s: [0.09, 0.09, 0.03], o: [-0.12, 0.76, 0.77], c: [0.12, 0.12, 0.15], eye: true },
    { s: [0.16, 0.35, 0.16], o: [0.28, 0.17, 0.22], c: [0.8, 0.52, 0.56], leg: 1 },
    { s: [0.16, 0.35, 0.16], o: [-0.28, 0.17, 0.22], c: [0.8, 0.52, 0.56], leg: -1 },
    { s: [0.16, 0.35, 0.16], o: [0.28, 0.17, -0.22], c: [0.8, 0.52, 0.56], leg: -1 },
    { s: [0.16, 0.35, 0.16], o: [-0.28, 0.17, -0.22], c: [0.8, 0.52, 0.56], leg: 1 },
  ],
  zombie: [
    { s: [0.5, 0.5, 0.5], o: [0, 1.55, 0], c: [0.35, 0.62, 0.3] },
    { s: [0.09, 0.09, 0.03], o: [0.12, 1.62, 0.26], c: [0.08, 0.12, 0.1], eye: true },
    { s: [0.09, 0.09, 0.03], o: [-0.12, 1.62, 0.26], c: [0.08, 0.12, 0.1], eye: true },
    { s: [0.55, 0.75, 0.3], o: [0, 0.93, 0], c: [0.2, 0.45, 0.65] },
    { s: [0.18, 0.18, 0.62], o: [0.37, 1.22, 0.3], c: [0.35, 0.62, 0.3] },
    { s: [0.18, 0.18, 0.62], o: [-0.37, 1.22, 0.3], c: [0.35, 0.62, 0.3] },
    { s: [0.22, 0.6, 0.22], o: [0.14, 0.3, 0], c: [0.18, 0.28, 0.5], leg: 1 },
    { s: [0.22, 0.6, 0.22], o: [-0.14, 0.3, 0], c: [0.18, 0.28, 0.5], leg: -1 },
  ],
  skeleton: [
    { s: [0.46, 0.46, 0.46], o: [0, 1.55, 0], c: [0.92, 0.92, 0.86] },
    { s: [0.08, 0.08, 0.03], o: [0.11, 1.6, 0.24], c: [0.2, 0.2, 0.24], eye: true },
    { s: [0.08, 0.08, 0.03], o: [-0.11, 1.6, 0.24], c: [0.2, 0.2, 0.24], eye: true },
    { s: [0.42, 0.72, 0.26], o: [0, 0.95, 0], c: [0.85, 0.85, 0.78] },
    { s: [0.14, 0.14, 0.58], o: [0.32, 1.22, 0.26], c: [0.92, 0.92, 0.86] },
    { s: [0.14, 0.14, 0.58], o: [-0.32, 1.22, 0.26], c: [0.92, 0.92, 0.86] },
    { s: [0.18, 0.58, 0.18], o: [0.12, 0.3, 0], c: [0.88, 0.88, 0.8], leg: 1 },
    { s: [0.18, 0.58, 0.18], o: [-0.12, 0.3, 0], c: [0.88, 0.88, 0.8], leg: -1 },
  ],
  cow: [
    { s: [0.85, 0.7, 1.15], o: [0, 0.85, 0], c: [0.45, 0.3, 0.22] },
    { s: [0.5, 0.08, 0.5], o: [0, 1.06, 0.3], c: [0.92, 0.9, 0.86] },
    { s: [0.42, 0.42, 0.42], o: [0, 1.22, 0.72], c: [0.5, 0.34, 0.26] },
    { s: [0.12, 0.16, 0.06], o: [0, 0.98, 0.95], c: [0.85, 0.5, 0.55] },
    { s: [0.08, 0.08, 0.03], o: [0.12, 1.3, 0.94], c: [0.12, 0.12, 0.12], eye: true },
    { s: [0.08, 0.08, 0.03], o: [-0.12, 1.3, 0.94], c: [0.12, 0.12, 0.12], eye: true },
    { s: [0.18, 0.5, 0.18], o: [0.28, 0.25, 0.42], c: [0.4, 0.27, 0.2], leg: 1 },
    { s: [0.18, 0.5, 0.18], o: [-0.28, 0.25, 0.42], c: [0.4, 0.27, 0.2], leg: -1 },
    { s: [0.18, 0.5, 0.18], o: [0.28, 0.25, -0.42], c: [0.4, 0.27, 0.2], leg: -1 },
    { s: [0.18, 0.5, 0.18], o: [-0.28, 0.25, -0.42], c: [0.4, 0.27, 0.2], leg: 1 },
  ],
  sheep: [
    { s: [0.8, 0.75, 1.05], o: [0, 0.85, 0], c: [0.93, 0.93, 0.9] },
    { s: [0.36, 0.36, 0.36], o: [0, 1.2, 0.62], c: [0.82, 0.76, 0.68] },
    { s: [0.07, 0.07, 0.03], o: [0.1, 1.26, 0.81], c: [0.15, 0.15, 0.17], eye: true },
    { s: [0.07, 0.07, 0.03], o: [-0.1, 1.26, 0.81], c: [0.15, 0.15, 0.17], eye: true },
    { s: [0.16, 0.5, 0.16], o: [0.22, 0.25, 0.38], c: [0.82, 0.76, 0.68], leg: 1 },
    { s: [0.16, 0.5, 0.16], o: [-0.22, 0.25, 0.38], c: [0.82, 0.76, 0.68], leg: -1 },
    { s: [0.16, 0.5, 0.16], o: [0.22, 0.25, -0.38], c: [0.82, 0.76, 0.68], leg: -1 },
    { s: [0.16, 0.5, 0.16], o: [-0.22, 0.25, -0.38], c: [0.82, 0.76, 0.68], leg: 1 },
  ],
  chicken: [
    { s: [0.35, 0.35, 0.45], o: [0, 0.35, 0], c: [0.95, 0.95, 0.92] },
    { s: [0.22, 0.22, 0.22], o: [0, 0.62, 0.24], c: [0.95, 0.95, 0.92] },
    { s: [0.1, 0.08, 0.12], o: [0, 0.6, 0.4], c: [0.9, 0.6, 0.2] },
    { s: [0.05, 0.05, 0.02], o: [0.06, 0.67, 0.36], c: [0.1, 0.1, 0.1], eye: true },
    { s: [0.05, 0.05, 0.02], o: [-0.06, 0.67, 0.36], c: [0.1, 0.1, 0.1], eye: true },
    { s: [0.08, 0.14, 0.08], o: [0, 0.72, 0.2], c: [0.85, 0.3, 0.25] },
    { s: [0.07, 0.28, 0.07], o: [0.08, 0.1, 0], c: [0.9, 0.65, 0.25], leg: 1 },
    { s: [0.07, 0.28, 0.07], o: [-0.08, 0.1, 0], c: [0.9, 0.65, 0.25], leg: -1 },
  ],
  creeper: [
    { s: [0.5, 0.85, 0.5], o: [0, 0.95, 0], c: [0.35, 0.72, 0.35] },
    { s: [0.5, 0.5, 0.5], o: [0, 1.55, 0], c: [0.4, 0.78, 0.4] },
    { s: [0.1, 0.08, 0.03], o: [0.12, 1.62, 0.26], c: [0.06, 0.16, 0.06], eye: true },
    { s: [0.1, 0.08, 0.03], o: [-0.12, 1.62, 0.26], c: [0.06, 0.16, 0.06], eye: true },
    { s: [0.12, 0.16, 0.03], o: [0, 1.44, 0.26], c: [0.06, 0.16, 0.06] },
    { s: [0.14, 0.5, 0.22], o: [0.14, 0.25, 0.14], c: [0.3, 0.62, 0.3], leg: 1 },
    { s: [0.14, 0.5, 0.22], o: [-0.14, 0.25, 0.14], c: [0.3, 0.62, 0.3], leg: -1 },
    { s: [0.14, 0.5, 0.22], o: [0.14, 0.25, -0.14], c: [0.3, 0.62, 0.3], leg: -1 },
    { s: [0.14, 0.5, 0.22], o: [-0.14, 0.25, -0.14], c: [0.3, 0.62, 0.3], leg: 1 },
  ],
  spider: [
    { s: [0.7, 0.45, 0.9], o: [0, 0.35, 0], c: [0.35, 0.26, 0.18] },
    { s: [0.35, 0.3, 0.35], o: [0, 0.45, 0.55], c: [0.4, 0.3, 0.2] },
    { s: [0.06, 0.06, 0.02], o: [0.08, 0.52, 0.73], c: [0.75, 0.2, 0.2], eye: true },
    { s: [0.06, 0.06, 0.02], o: [-0.08, 0.52, 0.73], c: [0.75, 0.2, 0.2], eye: true },
    { s: [0.06, 0.3, 0.06], o: [0.4, 0.15, 0.3], c: [0.28, 0.2, 0.14], leg: 1 },
    { s: [0.06, 0.3, 0.06], o: [-0.4, 0.15, 0.3], c: [0.28, 0.2, 0.14], leg: -1 },
    { s: [0.06, 0.3, 0.06], o: [0.4, 0.15, -0.3], c: [0.28, 0.2, 0.14], leg: -1 },
    { s: [0.06, 0.3, 0.06], o: [-0.4, 0.15, -0.3], c: [0.28, 0.2, 0.14], leg: 1 },
  ],
};

let mobs = [];

function spawnMob(type, x, y, z) {
  const t = MOB_TYPES[type];
  mobs.push({
    type, t, x, y, z, vx: 0, vy: 0, vz: 0, w: t.w, h: t.h,
    yaw: Math.random() * Math.PI * 2, hp: t.hp,
    wanderT: 0, wDir: -1, atkCd: 0, hurtT: 0, soundT: 3 + Math.random() * 5,
    onGround: false, hitWall: false, inWater: false,
  });
}

function hurtMob(e, dmg, kx, kz) {
  e.hp -= dmg;
  e.hurtT = 0.18;
  e.vx += kx * 6; e.vz += kz * 6;
  e.vy = Math.max(e.vy, 4);
  spawnDmgText(e.x, e.y + e.h + 0.3, e.z, dmg);
  const pc = MOB_PARTS[e.type] && MOB_PARTS[e.type][0] ? MOB_PARTS[e.type][0].c : [0.8, 0.4, 0.4];
  spawnParticles(e.x, e.y + e.h * 0.5, e.z, pc, 6, 2.5);
  if (e.hp <= 0) {
    for (const dr of e.t.drops) {
      const n = dr[1] + Math.floor(Math.random() * (dr[2] - dr[1] + 1));
      if (n > 0) spawnDrop(dr[0], n, e.x, e.y + e.h * 0.5, e.z);
    }
    hooks.sfx('mobdie');
    player.kills = (player.kills || 0) + 1;
    spawnOrbs(e.x, e.y + e.h * 0.5, e.z, e.t.hostile ? 5 : 2);
    return true;
  }
  hooks.sfx('mobhit');
  return false;
}

/* ---------- Verzauberungen ---------- */
const ENCH_DEFS = [
  { key: 'sharp', name: 'Schaerfe', max: 3, cost: lvl => 2 + lvl * 2, desc: '+2 Nahkampf-Schaden pro Stufe' },
  { key: 'prot',  name: 'Schutz',   max: 2, cost: lvl => 3 + lvl * 2, desc: '-12% erlittener Schaden pro Stufe' },
];
let ench = { sharp: 0, prot: 0 };
function enchCost(def) { return def.cost(ench[def.key]); }
function canEnchant(def) { return ench[def.key] < def.max && player.level >= enchCost(def); }
function tryEnchant(key) {
  const def = ENCH_DEFS.find(d => d.key === key);
  if (!def || !canEnchant(def)) return false;
  player.level -= enchCost(def);
  player.xp = 0;
  ench[def.key]++;
  hooks.toast(def.name + ' ' + ench[def.key] + ' verzaubert!');
  hooks.sfx('craft');
  return true;
}

/* ---------- Partikel & Schadenszahlen ---------- */
let particles = [];
function spawnParticles(x, y, z, col, n, spread) {
  for (let i = 0; i < n; i++) {
    particles.push({
      x, y, z,
      vx: (Math.random() - 0.5) * (spread || 3),
      vy: Math.random() * 3 + 1,
      vz: (Math.random() - 0.5) * (spread || 3),
      ttl: 0.5 + Math.random() * 0.4, col,
    });
  }
}
function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.ttl -= dt;
    if (p.ttl <= 0) { particles.splice(i, 1); continue; }
    p.vy -= GRAVITY * 0.5 * dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (isSolid(getBlock(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z)))) {
      p.vy = 0; p.vx *= 0.5; p.vz *= 0.5;
    }
  }
}
let dmgTexts = [];
function spawnDmgText(x, y, z, n) {
  dmgTexts.push({ x, y, z, t: n, ttl: 0.9 });
}
function updateDmgTexts(dt) {
  for (let i = dmgTexts.length - 1; i >= 0; i--) {
    const d = dmgTexts[i];
    d.ttl -= dt;
    d.y += dt * 0.8;
    if (d.ttl <= 0) dmgTexts.splice(i, 1);
  }
}

/* ---------- Drop-Items (Beute am Boden) ---------- */
let drops = [];
let TILE_AVG = [];
const DROP_ITEM_COLORS = {
  [STICK]: [0.54, 0.42, 0.25], [IRON]: [0.78, 0.78, 0.81], [AMMO]: [0.85, 0.7, 0.23],
  [PISTOL]: [0.23, 0.25, 0.27], [RIFLE]: [0.23, 0.25, 0.27], [SHOTGUN]: [0.29, 0.2, 0.15],
  [SWORD]: [0.79, 0.81, 0.84], [MEAT]: [0.85, 0.42, 0.37], [GOLD]: [0.88, 0.71, 0.16],
  [GRENADE]: [0.24, 0.35, 0.21], [MEDKIT]: [0.91, 0.91, 0.91], [DIAMOND]: [0.3, 0.85, 0.9],
  [DIAMOND_SWORD]: [0.3, 0.85, 0.9], [SNIPER]: [0.18, 0.2, 0.22], [VEST]: [0.29, 0.36, 0.23],
  [APPLE]: [0.78, 0.16, 0.16], [BOW]: [0.48, 0.35, 0.2], [ARROW]: [0.54, 0.42, 0.25],
  [MG]: [0.18, 0.2, 0.22], [RPG]: [0.24, 0.35, 0.21], [ROCKET]: [0.78, 0.16, 0.16],
  [SEEDS]: [0.25, 0.6, 0.18], [WHEAT]: [0.83, 0.69, 0.23], [BREAD]: [0.72, 0.51, 0.24],
};
function dropColor(id) {
  if (id < 100 && BLOCKS[id]) return TILE_AVG[BLOCKS[id].tiles[0]] || [0.7, 0.7, 0.7];
  return DROP_ITEM_COLORS[id] || [0.75, 0.75, 0.75];
}
function spawnDrop(id, n, x, y, z) {
  drops.push({
    id, n, x, y, z,
    vx: (Math.random() - 0.5) * 2.4, vy: 3 + Math.random() * 1.5, vz: (Math.random() - 0.5) * 2.4,
    ttl: 120, phase: Math.random() * Math.PI * 2,
  });
}

function updateDrops(dt) {
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i];
    d.ttl -= dt;
    if (d.ttl <= 0) { drops.splice(i, 1); continue; }
    d.vy -= GRAVITY * 0.6 * dt;
    const nx = d.x + d.vx * dt, ny = d.y + d.vy * dt, nz = d.z + d.vz * dt;
    if (isSolid(getBlock(Math.floor(nx), Math.floor(ny - 0.1), Math.floor(nz)))) {
      d.vy = 0; d.vx *= 0.6; d.vz *= 0.6;
    } else {
      d.x = nx; d.y = ny; d.z = nz;
    }
    if (state === 'playing' && !player.dead) {
      const px = player.x - d.x, py = (player.y + 0.6) - d.y, pz = player.z - d.z;
      const dist = Math.sqrt(px * px + py * py + pz * pz);
      if (dist < 2 && dist > 0.01) {
        d.vx += (px / dist) * 14 * dt;
        d.vy += (py / dist) * 14 * dt;
        d.vz += (pz / dist) * 14 * dt;
      }
      if (dist < 0.9) {
        addItem(d.id, d.n);
        hooks.toast('+ ' + d.n + 'x ' + itemName(d.id));
        hooks.sfx('pick');
        drops.splice(i, 1);
      }
    }
  }
}

/* ---------- Farming ---------- */
let crops = [];
const CROP_TIME = 30;
function updateCrops(dt) {
  for (let i = crops.length - 1; i >= 0; i--) {
    const c = crops[i];
    const expected = c.stage === 1 ? WHEAT1 : (c.stage === 2 ? WHEAT2 : WHEAT3);
    if (getBlock(c.x, c.y, c.z) !== expected) { crops.splice(i, 1); continue; }
    if (c.stage >= 3) continue;
    c.t += dt * (isRaining() ? 2 : 1);
    if (c.t >= CROP_TIME) {
      c.t = 0;
      c.stage++;
      setBlock(c.x, c.y, c.z, c.stage === 2 ? WHEAT2 : WHEAT3);
    }
  }
}

/* ---------- XP-Orbs ---------- */
let orbs = [];
function spawnOrbs(x, y, z, total) {
  let rest = total;
  while (rest > 0) {
    const v = Math.min(rest, 1 + Math.floor(Math.random() * 3));
    rest -= v;
    orbs.push({
      x, y, z,
      vx: (Math.random() - 0.5) * 2, vy: 2.5 + Math.random() * 1.5, vz: (Math.random() - 0.5) * 2,
      val: v, ttl: 120, phase: Math.random() * Math.PI * 2,
    });
  }
}
function updateOrbs(dt) {
  for (let i = orbs.length - 1; i >= 0; i--) {
    const o = orbs[i];
    o.ttl -= dt;
    if (o.ttl <= 0) { orbs.splice(i, 1); continue; }
    o.vy -= GRAVITY * 0.6 * dt;
    const nx = o.x + o.vx * dt, ny = o.y + o.vy * dt, nz = o.z + o.vz * dt;
    if (isSolid(getBlock(Math.floor(nx), Math.floor(ny - 0.1), Math.floor(nz)))) {
      o.vy = 0; o.vx *= 0.6; o.vz *= 0.6;
    } else {
      o.x = nx; o.y = ny; o.z = nz;
    }
    if (state === 'playing' && !player.dead) {
      const px = player.x - o.x, py = (player.y + 0.6) - o.y, pz = player.z - o.z;
      const dist = Math.sqrt(px * px + py * py + pz * pz);
      if (dist < 3.5 && dist > 0.01) {
        o.vx += (px / dist) * 16 * dt;
        o.vy += (py / dist) * 16 * dt;
        o.vz += (pz / dist) * 16 * dt;
      }
      if (dist < 0.9) {
        addXp(o.val);
        hooks.sfx('pick');
        orbs.splice(i, 1);
      }
    }
  }
}

/* ---------- Kisten ---------- */
let chests = {};
function chestKeyOf(x, y, z) { return x + ',' + y + ',' + z; }
function chestGet(x, y, z) {
  const k = chestKeyOf(x, y, z);
  if (!chests[k]) chests[k] = smithyChestAt(x, y, z) ? chestLoot(x, y, z) : new Array(9).fill(null);
  return chests[k];
}
function chestPutFromPlayer(x, y, z, invId) {
  const n = inv[invId] || 0;
  if (n <= 0) return false;
  const c = chestGet(x, y, z);
  for (let i = 0; i < 9; i++) {
    if (!c[i]) {
      c[i] = { id: invId, n };
      addItem(invId, -n);
      return true;
    }
  }
  return false;
}
function chestTakeToPlayer(x, y, z, slot) {
  const c = chestGet(x, y, z);
  if (!c[slot]) return false;
  addItem(c[slot].id, c[slot].n);
  c[slot] = null;
  return true;
}
function chestContentsToPlayer(x, y, z) {
  const c = chestGet(x, y, z);
  for (let i = 0; i < 9; i++) {
    if (c[i]) { addItem(c[i].id, c[i].n); c[i] = null; }
  }
  delete chests[chestKeyOf(x, y, z)];
}

/* ---------- Dorfbewohner-Handel ---------- */
const TRADES = [
  { give: [COBBLE, 4], get: [IRON, 1] },
  { give: [GOLD, 2], get: [MEDKIT, 1] },
  { give: [MEAT, 8], get: [DIAMOND, 1] },
  { give: [WHEAT, 6], get: [GOLD, 1] },
];
function doTrade(i) {
  const t = TRADES[i];
  if (!t) return false;
  if (countOf(t.give[0]) < t.give[1]) {
    hooks.toast('Nicht genug ' + itemName(t.give[0]) + ' (' + countOf(t.give[0]) + '/' + t.give[1] + ')');
    return false;
  }
  takeItem(t.give[0], t.give[1]);
  addItem(t.get[0], t.get[1]);
  hooks.toast('Gehandelt: ' + itemName(t.get[0]) + ' x' + t.get[1]);
  hooks.sfx('pick');
  return true;
}

function sunHeight() {
  return (dayT < 0.7) ? Math.sin((dayT / 0.7) * Math.PI) : -Math.sin(((dayT - 0.7) / 0.3) * Math.PI);
}
function daylight() {
  if (dim === 1) return 0.85;
  if (mods.alwaysDay) return 1;
  return Math.max(0.42, Math.min(1, 0.5 + sunHeight() * 0.9));
}
function isNight() { return !mods.alwaysDay && sunHeight() < -0.1; }

function updateMob(e, dt) {
  e.hurtT = Math.max(0, e.hurtT - dt);
  e.atkCd = Math.max(0, e.atkCd - dt);
  e.soundT -= dt;
  e.animT = (e.animT || 0) + dt * (0.5 + Math.hypot(e.vx, e.vz) * 1.6);
  e.inWater = getBlock(Math.floor(e.x), Math.floor(e.y + 0.3), Math.floor(e.z)) === WATER;

  const pdx = player.x - e.x, pdy = player.y - e.y, pdz = player.z - e.z;
  const pdist = Math.sqrt(pdx * pdx + pdy * pdy + pdz * pdz);
  let mvx = 0, mvz = 0;
  let fleeing = false;
  const chase = e.t.hostile && !player.dead && pdist < 24;
  if (!e.t.hostile && e.hurtT > 0 && pdist < 12) {
    const l = Math.hypot(pdx, pdz) || 1;
    mvx = -pdx / l; mvz = -pdz / l;
    e.yaw = Math.atan2(mvx, mvz);
    fleeing = true;
  } else if (chase) {
    const l = Math.hypot(pdx, pdz) || 1;
    mvx = pdx / l; mvz = pdz / l;
    e.yaw = Math.atan2(mvx, mvz);
    if (e.soundT <= 0 && pdist < 14) { e.soundT = 3 + Math.random() * 4; hooks.sfx('zombie'); }
  } else {
    e.wanderT -= dt;
    if (e.wanderT <= 0) {
      e.wanderT = 2 + Math.random() * 4;
      e.wDir = Math.random() < 0.6 ? Math.random() * Math.PI * 2 : -1;
    }
    if (e.wDir >= 0) { mvx = Math.sin(e.wDir); mvz = Math.cos(e.wDir); e.yaw = e.wDir; }
  }
  const sp = e.t.speed * (chase ? 1 : (fleeing ? 1.5 : 0.55)) * (e.inWater ? 0.5 : 1);
  e.vx += (mvx * sp - e.vx) * Math.min(1, dt * 8);
  e.vz += (mvz * sp - e.vz) * Math.min(1, dt * 8);
  if (e.inWater) {
    e.vy -= 8 * dt;
    e.vy = Math.max(e.vy, -2);
    if (Math.random() < dt * 3) e.vy = 3;
  } else {
    e.vy -= GRAVITY * dt;
    e.vy = Math.max(e.vy, -40);
  }
  collideEntity(e, dt);
  if (e.hitWall && e.onGround && (mvx !== 0 || mvz !== 0)) e.vy = 8;
  if (e.y < -20) e.hp = 0;
  if (e.type === 'creeper' && chase) {
    if (pdist < 3) {
      if (e.fuse === undefined) { e.fuse = 1.5; hooks.sfx('fuse'); }
      e.fuse -= dt;
      e.hurtT = 0.1;
      if (e.fuse <= 0) {
        explode(e.x, e.y + 0.8, e.z);
        e.hp = 0;
        return false;
      }
    } else if (pdist > 6 && e.fuse !== undefined) {
      e.fuse = undefined;
    }
  }
  if (chase && e.t.dmg > 0 && pdist < 1.7 && e.atkCd <= 0) {
    const eo = [e.x, e.y + e.h * 0.8, e.z];
    const pe = [player.x, player.y + player.eye, player.z];
    const hitLOS = raycastBlocks(eo[0], eo[1], eo[2], pe[0] - eo[0], pe[1] - eo[1], pe[2] - eo[2], pdist);
    if (!hitLOS || hitLOS.dist > pdist - 0.6) {
      e.atkCd = 1.2;
      damagePlayer(e.t.dmg, 'zombie');
    } else {
      e.atkCd = 0.3;
    }
  }
  if (e.t.ranged && chase && pdist > 3 && pdist < 16 && e.atkCd <= 0) {
    const eo = [e.x, e.y + e.h * 0.8, e.z];
    const pe = [player.x, player.y + player.eye, player.z];
    const dxx = pe[0] - eo[0], dyy = pe[1] - eo[1], dzz = pe[2] - eo[2];
    const hitLOS = raycastBlocks(eo[0], eo[1], eo[2], dxx, dyy, dzz, pdist);
    if (!hitLOS || hitLOS.dist > pdist - 0.6) {
      e.atkCd = 1.8;
      damagePlayer(e.t.dmg, 'skeleton');
      tracers.push({ a: eo, b: pe.slice(), ttl: 0.09 });
      hooks.sfx('pistol');
    } else {
      e.atkCd = 0.4;
    }
  }
  return e.hp > 0;
}

let mobSpawnT = 2;
function updateSpawns(dt) {
  mobSpawnT -= dt;
  if (mobSpawnT > 0 || mobs.length >= 16) return;
  mobSpawnT = 1.5;
  if (dim === 1) {
    for (let a = 0; a < 4; a++) {
      const ang = Math.random() * Math.PI * 2, dist = 12 + Math.random() * 14;
      const x = Math.floor(player.x + Math.cos(ang) * dist);
      const z = Math.floor(player.z + Math.sin(ang) * dist);
      for (let y = 30; y >= 10; y--) {
        if (getBlock(x, y, z) === AIR && getBlock(x, y + 1, z) === AIR &&
            isSolid(getBlock(x, y - 1, z)) && getBlock(x, y - 1, z) !== LAVA) {
          spawnMob(Math.random() < 0.6 ? 'zombie' : 'skeleton', x + 0.5, y, z + 0.5);
          return;
        }
      }
    }
    return;
  }
  if (!mods.noZombies && Math.random() < 0.35) {
    const s = findCaveSpot(player.x, player.z);
    if (s) {
      spawnMob(['zombie', 'skeleton', 'creeper'][Math.floor(Math.random() * 3)], s.x, s.y, s.z);
      return;
    }
  }
  for (let a = 0; a < 4; a++) {
    const ang = Math.random() * Math.PI * 2, dist = 18 + Math.random() * 22;
    const x = Math.floor(player.x + Math.cos(ang) * dist);
    const z = Math.floor(player.z + Math.sin(ang) * dist);
    const h = height(x, z);
    if (h <= SEA || h >= HEIGHT - 4) continue;
    if (getBlock(x, h + 1, z) !== AIR || getBlock(x, h + 2, z) !== AIR) continue;
    if (inVillageArea(x + 0.5, z + 0.5) && Math.random() < 0.7) { spawnMob('villager', x + 0.5, h + 1.05, z + 0.5); return; }
    const roll = Math.random();
    if (isNight()) {
      if (roll < 0.4) { if (mods.noZombies) continue; spawnMob('zombie', x + 0.5, h + 1.05, z + 0.5); }
      else if (roll < 0.55) { if (mods.noZombies) continue; spawnMob('skeleton', x + 0.5, h + 1.05, z + 0.5); }
      else if (roll < 0.7) { if (mods.noZombies) continue; spawnMob('creeper', x + 0.5, h + 1.05, z + 0.5); }
      else if (roll < 0.85) { if (mods.noZombies) continue; spawnMob('spider', x + 0.5, h + 0.9, z + 0.5); }
      else spawnMob('pig', x + 0.5, h + 1.05, z + 0.5);
    } else {
      if (roll < 0.4) spawnMob('pig', x + 0.5, h + 1.05, z + 0.5);
      else if (roll < 0.6) spawnMob('cow', x + 0.5, h + 1.05, z + 0.5);
      else if (roll < 0.8) spawnMob('sheep', x + 0.5, h + 1.05, z + 0.5);
      else if (roll < 0.9) spawnMob('chicken', x + 0.5, h + 0.9, z + 0.5);
      else if (mods.noZombies) continue;
      else spawnMob('creeper', x + 0.5, h + 1.05, z + 0.5);
    }
    return;
  }
}
function updateDespawn() {
  for (let i = mobs.length - 1; i >= 0; i--) {
    const e = mobs[i];
    if (Math.hypot(e.x - player.x, e.z - player.z) > 70) mobs.splice(i, 1);
  }
}

function removeMob(e) {
  const i = mobs.indexOf(e);
  if (i !== -1) mobs.splice(i, 1);
}

function explode(bx, by, bz) {
  hooks.sfx('boom');
  const R = mods.bigBoom ? 5.2 : 3.2;
  const queue = [[bx, by, bz]];
  let bursts = 0;
  while (queue.length && bursts < 10) {
    bursts++;
    const c = queue.shift();
    for (let x = Math.floor(c[0] - R); x <= Math.floor(c[0] + R); x++) {
      for (let y = Math.max(1, Math.floor(c[1] - R)); y <= Math.min(HEIGHT - 1, Math.floor(c[1] + R)); y++) {
        for (let z = Math.floor(c[2] - R); z <= Math.floor(c[2] + R); z++) {
          const dx = x + 0.5 - c[0], dy = y + 0.5 - c[1], dz = z + 0.5 - c[2];
          if (dx * dx + dy * dy + dz * dz > R * R) continue;
          const id = getBlock(x, y, z);
          if (id === AIR || id === WATER || id === LAVA) continue;
          if (id === TNT) queue.push([x + 0.5, y + 0.5, z + 0.5]);
          setBlock(x, y, z, AIR);
        }
      }
    }
  }
  const pd = Math.hypot(player.x - bx, (player.y + 0.9) - by, player.z - bz);
  if (pd < R + 2.5) {
    damagePlayer(Math.round((1 - pd / (R + 2.5)) * 16), 'explosion');
    player.vy += 6;
    player.vx += (player.x - bx) / (pd || 1) * 8;
    player.vz += (player.z - bz) / (pd || 1) * 8;
  }
  for (let i = mobs.length - 1; i >= 0; i--) {
    const e = mobs[i];
    const md = Math.hypot(e.x - bx, (e.y + e.h * 0.5) - by, e.z - bz);
    if (md < R + 2.5) {
      if (hurtMob(e, Math.round((1 - md / (R + 2.5)) * 16), (e.x - bx) / (md || 1), (e.z - bz) / (md || 1))) mobs.splice(i, 1);
    }
  }
}

/* ---------- Kampf & Aktionen ---------- */
let tracers = [];
let gunCd = 0, meleeCd = 0;

function playerDir() {
  const cp = Math.cos(player.pitch);
  return [-Math.sin(player.yaw) * cp, Math.sin(player.pitch), -Math.cos(player.yaw) * cp];
}
function eyePos() { return [player.x, player.y + player.eye, player.z]; }

function raycastMobs(o, d, maxDist) {
  let best = null;
  for (const e of mobs) {
    const t = rayBox(o[0], o[1], o[2], d[0], d[1], d[2],
      e.x - e.w - 0.1, e.y - 0.05, e.z - e.w - 0.1,
      e.x + e.w + 0.1, e.y + e.h + 0.1, e.z + e.w + 0.1);
    if (t < maxDist && (!best || t < best.t)) best = { e, t };
  }
  return best;
}

let grenades = [];
let hungerT = 0, starveT = 0, drownT = 0, lavaT = 0;
function throwGrenade() {
  if (!takeItem(GRENADE, 1)) {
    hooks.toast('Keine Granaten! (Crafting: 1 Eisen + 2 Munition = 2)');
    hooks.sfx('empty');
    return;
  }
  const o = eyePos(), d = playerDir();
  grenades.push({
    x: o[0] + d[0] * 0.6, y: o[1] + d[1] * 0.6 - 0.1, z: o[2] + d[2] * 0.6,
    vx: d[0] * 14 + player.vx, vy: d[1] * 14 + 2 + player.vy, vz: d[2] * 14 + player.vz,
    fuse: 2.2,
  });
  hooks.sfx('throw');
}

function updateGrenades(dt) {
  for (let i = grenades.length - 1; i >= 0; i--) {
    const g = grenades[i];
    g.vy -= GRAVITY * 0.7 * dt;
    g.x += g.vx * dt; g.y += g.vy * dt; g.z += g.vz * dt;
    g.fuse -= dt;
    const bx = Math.floor(g.x), by = Math.floor(g.y), bz = Math.floor(g.z);
    const hit = by >= 0 && by < HEIGHT && isSolid(getBlock(bx, by, bz));
    if (hit || g.fuse <= 0) {
      grenades.splice(i, 1);
      explode(bx, by, bz);
    }
  }
}

function shootGun(item) {
  if (gunCd > 0) return;
  const def = ITEMS[item];
  const ammoUse = def.ammoUse || 1;
  const ammoId = def.ammo || AMMO;
  if (!takeItem(ammoId, ammoUse)) {
    hooks.toast('Keine Munition! (' + itemName(ammoId) + ' benoetigt)');
    hooks.sfx('empty');
    gunCd = 0.3;
    return;
  }
  gunCd = def.cd;
  const o = eyePos(), d0 = playerDir();
  if (def.projectile) {
    grenades.push({
      x: o[0] + d0[0] * 0.7, y: o[1] + d0[1] * 0.7 - 0.1, z: o[2] + d0[2] * 0.7,
      vx: d0[0] * 24 + player.vx, vy: d0[1] * 24 + 1.5 + player.vy, vz: d0[2] * 24 + player.vz,
      fuse: 5,
    });
    hooks.sfx('rpg');
    return;
  }
  const spread = def.spread;
  const pellets = def.pellets || 1;
  let hitAny = false;
  for (let pi = 0; pi < pellets; pi++) {
    const d = [
      d0[0] + (Math.random() - 0.5) * spread * 2,
      d0[1] + (Math.random() - 0.5) * spread * 2,
      d0[2] + (Math.random() - 0.5) * spread * 2,
    ];
    const bl = raycastBlocks(o[0], o[1], o[2], d[0], d[1], d[2], 80);
    const maxD = bl ? bl.dist : 80;
    const mb = raycastMobs(o, d, maxD);
    let end;
    if (mb) {
      const e = mb.e;
      const l = Math.hypot(d[0], d[2]) || 1;
      if (hurtMob(e, def.dmg, d[0] / l, d[2] / l)) removeMob(e);
      end = [o[0] + d[0] * mb.t, o[1] + d[1] * mb.t, o[2] + d[2] * mb.t];
      hitAny = true;
    } else if (bl) {
      end = [o[0] + d[0] * bl.dist, o[1] + d[1] * bl.dist, o[2] + d[2] * bl.dist];
      if (bl.id === TNT) explode(bl.x, bl.y, bl.z);
    } else {
      end = [o[0] + d[0] * 80, o[1] + d[1] * 80, o[2] + d[2] * 80];
    }
    tracers.push({ a: o.slice(), b: end, ttl: 0.07 });
  }
  if (hitAny) hooks.hitmark();
  hooks.sfx(item === SHOTGUN ? 'shotgun' : (item === RIFLE ? 'rifle' : 'pistol'));
}

function meleeAttack(dmg, range) {
  if (meleeCd > 0) return false;
  meleeCd = 0.35;
  dmg += ench.sharp * 2;
  const o = eyePos(), d = playerDir();
  const mb = raycastMobs(o, d, range);
  if (mb) {
    const e = mb.e;
    const l = Math.hypot(d[0], d[2]) || 1;
    if (hurtMob(e, dmg, d[0] / l, d[2] / l)) removeMob(e);
    hooks.hitmark();
    return true;
  }
  return false;
}

function tryBreak() {
  const o = eyePos(), d = playerDir();
  const hit = raycastBlocks(o[0], o[1], o[2], d[0], d[1], d[2], REACH);
  if (!hit || hit.y <= 0) return;
  const id = hit.id;
  setBlock(hit.x, hit.y, hit.z, AIR);
  if (!mods.creative && ORE_XP[id]) addXp(ORE_XP[id]);
  const tileAvg = dropColor(id);
  spawnParticles(hit.x + 0.5, hit.y + 0.5, hit.z + 0.5, tileAvg, 8, 3);
  if (id === CHEST) chestContentsToPlayer(hit.x, hit.y, hit.z);
  if (!mods.creative && BLOCKS[id] && BLOCKS[id].drop) {
    if (id === LEAVES && Math.random() < 0.15) {
      addItem(APPLE, 1);
      hooks.toast('+ 1x ' + itemName(APPLE));
    } else {
      addItem(BLOCKS[id].drop, 1);
    }
  }
  if (!mods.creative) {
    if (id === GRASS && Math.random() < 0.3) { addItem(SEEDS, 1); hooks.toast('+ 1x ' + itemName(SEEDS)); }
    if (id === WHEAT1 || id === WHEAT2) { addItem(SEEDS, 1); hooks.toast('+ 1x ' + itemName(SEEDS)); }
    if (id === WHEAT3) {
      const w = 1 + Math.floor(Math.random() * 2), s2 = 1 + Math.floor(Math.random() * 2);
      addItem(WHEAT, w); addItem(SEEDS, s2);
      hooks.toast('+ ' + w + 'x ' + itemName(WHEAT) + ', + ' + s2 + 'x ' + itemName(SEEDS));
    }
  }
  hooks.sfx('break');
}

function tryPlace() {
  const item = hotbar[sel];
  if (!item) return;
  if (itemKind(item) === 'food') { eat(); return; }
  const o = eyePos(), d = playerDir();
  if (item === SEEDS) {
    const sh = raycastBlocks(o[0], o[1], o[2], d[0], d[1], d[2], REACH);
    if (sh) plantSeeds(sh);
    return;
  }
  if (itemKind(item) !== 'block') return;
  const hit = raycastBlocks(o[0], o[1], o[2], d[0], d[1], d[2], REACH);
  if (!hit) return;
  const tx = hit.x + hit.nx, ty = hit.y + hit.ny, tz = hit.z + hit.nz;
  const cur = getBlock(tx, ty, tz);
  if (cur !== AIR && cur !== WATER) return;
  if (tx + 1 > player.x - player.w && tx < player.x + player.w &&
      ty + 1 > player.y && ty < player.y + player.h &&
      tz + 1 > player.z - player.w && tz < player.z + player.w) return;
  for (const e of mobs) {
    if (tx + 1 > e.x - e.w && tx < e.x + e.w &&
        ty + 1 > e.y && ty < e.y + e.h &&
        tz + 1 > e.z - e.w && tz < e.z + e.w) return;
  }
  if (!takeItem(item, 1)) { hooks.toast('Nicht mehr da: ' + itemName(item)); return; }
  setBlock(tx, ty, tz, item);
  hooks.sfx('place');
}

function plantSeeds(hit) {
  if (hit.ny !== 1) return;
  if (hit.id !== GRASS && hit.id !== DIRT) return;
  const above = getBlock(hit.x, hit.y + 1, hit.z);
  if (above !== AIR && above !== WATER) return;
  if (!takeItem(SEEDS, 1)) { hooks.toast('Keine Samen mehr'); return; }
  setBlock(hit.x, hit.y, hit.z, FARMLAND);
  setBlock(hit.x, hit.y + 1, hit.z, WHEAT1);
  crops.push({ x: hit.x, y: hit.y + 1, z: hit.z, stage: 1, t: 0 });
  hooks.sfx('place');
}

function eat() {
  const item = hotbar[sel];
  if (itemKind(item) !== 'food') return;
  if (player.hp >= player.maxHp && player.hunger >= 20) { hooks.toast('Kein Hunger, keine Wunden'); return; }
  if (!takeItem(item, 1)) return;
  player.hp = Math.min(player.maxHp, player.hp + ITEMS[item].heal);
  player.hunger = Math.min(20, player.hunger + Math.ceil(ITEMS[item].heal / 2));
  hooks.sfx('eat');
}

function primaryAction() {
  const item = hotbar[sel];
  if (item && itemKind(item) === 'gun') { shootGun(item); return; }
  if (item && itemKind(item) === 'throw') { throwGrenade(); return; }
  if (item && itemKind(item) === 'tool') { meleeAttack(ITEMS[item].dmg, 3.2); tryBreak(); return; }
  meleeAttack(2, 2.2);
  tryBreak();
}

/* ---------- Wetter ---------- */
let weather = 'clear';
let weatherT = 90 + Math.random() * 120;
let thunderT = 0;
let rainSpawnT = 0;
let weatherDrops = [];
function isRaining() { return weather === 'rain'; }
function isSnowyAt(x, z) { return height(Math.floor(x), Math.floor(z)) >= 40; }
function updateWeather(dt) {
  if (dim === 1) { weatherDrops.length = 0; return; }
  weatherT -= dt;
  if (weatherT <= 0) {
    if (weather === 'clear') {
      weather = 'rain';
      weatherT = 40 + Math.random() * 60;
      hooks.toast(isSnowyAt(player.x, player.z) ? 'Es beginnt zu schneien!' : 'Es beginnt zu regnen!');
    } else {
      weather = 'clear';
      weatherT = 120 + Math.random() * 180;
    }
  }
  if (weather !== 'rain') { weatherDrops.length = 0; return; }
  thunderT -= dt;
  if (thunderT <= 0) { thunderT = 20 + Math.random() * 40; hooks.sfx('boom'); }
  const snow = isSnowyAt(player.x, player.z);
  rainSpawnT += dt * (snow ? 25 : 45);
  while (rainSpawnT >= 1) {
    rainSpawnT -= 1;
    weatherDrops.push({
      x: player.x + (Math.random() - 0.5) * 24,
      y: Math.min(HEIGHT + 4, player.y + 8 + Math.random() * 4),
      z: player.z + (Math.random() - 0.5) * 24,
      ttl: 4, snow,
    });
  }
}
function updateWeatherDrops(dt) {
  for (let i = weatherDrops.length - 1; i >= 0; i--) {
    const d = weatherDrops[i];
    d.ttl -= dt;
    if (d.ttl <= 0) { weatherDrops.splice(i, 1); continue; }
    let fall = (d.snow ? 4 : 20) * dt;
    let ny = d.y;
    let hit = false;
    while (fall > 0) {
      const step = Math.min(fall, 0.45);
      ny -= step;
      fall -= step;
      if (isSolid(getBlock(Math.floor(d.x), Math.floor(ny), Math.floor(d.z)))) { hit = true; break; }
    }
    if (hit) { weatherDrops.splice(i, 1); continue; }
    d.y = ny;
  }
}

/* ---------- Tag/Nacht ---------- */
let wasNight = false;
function updateDayNight(dt) {
  if (!mods.alwaysDay) dayT = (dayT + dt / DAY_LEN) % 1;
  const n = isNight();
  if (n && !wasNight) hooks.toast('Nacht bricht herein - Zombies kommen! (Mods: Immer Tag)');
  wasNight = n;
}

function findCaveSpot(px, pz) {
  for (let a = 0; a < 6; a++) {
    const ang = a * Math.PI / 3 + Math.random() * 0.5;
    const dist = 10 + Math.random() * 14;
    const x = Math.floor(px + Math.cos(ang) * dist);
    const z = Math.floor(pz + Math.sin(ang) * dist);
    const h = height(x, z);
    for (let y = Math.min(38, h - 7); y >= 5; y--) {
      const id = getBlock(x, y, z);
      const below = getBlock(x, y - 1, z);
      if (id === AIR && getBlock(x, y + 1, z) === AIR && isSolid(below) && below !== LAVA) {
        return { x: x + 0.5, y: y + 0.02, z: z + 0.5 };
      }
    }
  }
  return null;
}

/* ---------- Speichern / Laden ---------- */
const SAVE_KEY = 'voxelcraft_save_v1';
let editsDirty = false;
function saveEdits() { editsDirty = true; }
function flushEdits() {
  if (!editsDirty) return;
  editsDirty = false;
  try { localStorage.setItem(SAVE_KEY + '_edits', JSON.stringify(edits)); } catch (err) {}
}
function saveAll() {
  flushEdits();
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      inv, hotbar, sel, mods, settings, hp: player.hp,
      xp: player.xp, level: player.level, ench, dim,
      px: player.x, py: player.y, pz: player.z, yaw: player.yaw, pitch: player.pitch,
    }));
    localStorage.setItem(SAVE_KEY + '_chests', JSON.stringify(chests));
  } catch (err) {}
}
function loadAll() {
  try {
    const ch = JSON.parse(localStorage.getItem(SAVE_KEY + '_chests') || 'null');
    if (ch && typeof ch === 'object') chests = ch;
  } catch (err) {}
  try {
    const e = JSON.parse(localStorage.getItem(SAVE_KEY + '_edits') || 'null');
    if (e && typeof e === 'object') edits = e;
    if (!edits[0] || typeof edits[0] !== 'object') edits[0] = {};
    if (!edits[1] || typeof edits[1] !== 'object') edits[1] = {};
    crops.length = 0;
    for (const k in edits[0]) {
      const p = k.split(',');
      const wid = edits[0][k];
      if (wid === WHEAT1 || wid === WHEAT2 || wid === WHEAT3) {
        crops.push({ x: +p[0], y: +p[1], z: +p[2], stage: wid - WHEAT1 + 1, t: Math.random() * CROP_TIME });
      }
    }
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (s && typeof s === 'object') {
      if (s.inv && typeof s.inv === 'object') inv = s.inv;
      if (Array.isArray(s.hotbar) && s.hotbar.length === 9) hotbar = s.hotbar;
      if (typeof s.sel === 'number') sel = Math.max(0, Math.min(8, s.sel | 0));
      if (s.mods && typeof s.mods === 'object') {
        for (const d of MOD_DEFS) if (typeof s.mods[d.key] === 'boolean') mods[d.key] = s.mods[d.key];
      }
      if (s.settings && typeof s.settings === 'object') {
        if (typeof s.settings.fov === 'number') settings.fov = Math.max(60, Math.min(110, s.settings.fov));
        if (typeof s.settings.sens === 'number') settings.sens = Math.max(0.3, Math.min(3, s.settings.sens));
        if (typeof s.settings.sound === 'boolean') settings.sound = s.settings.sound;
        if (typeof s.settings.dist === 'number') settings.dist = Math.max(2, Math.min(6, s.settings.dist | 0));
      }
      if (typeof s.hp === 'number' && s.hp > 0) player.hp = Math.min(player.maxHp, s.hp);
      if (s.dim === 0 || s.dim === 1) dim = s.dim;
      if (typeof s.xp === 'number' && s.xp >= 0) player.xp = s.xp;
      if (typeof s.level === 'number' && s.level >= 0) player.level = s.level;
      if (s.ench && typeof s.ench === 'object') {
        for (const def of ENCH_DEFS) {
          const v = s.ench[def.key];
          if (typeof v === 'number' && v >= 0 && v <= def.max) ench[def.key] = v;
        }
      }
      if (typeof s.px === 'number') {
        player.x = s.px; player.y = s.py; player.z = s.pz;
        player.yaw = s.yaw || 0; player.pitch = s.pitch || 0;
      }
    }
  } catch (err) { edits = {}; }
}
function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem(SAVE_KEY + '_edits');
  } catch (err) {}
}

/* ============ VOXELCRAFT ============
   Teil 2: Browser (WebGL, Texturen, UI, Loop)
   ==================================== */

const FACES = [
  { dir: [-1, 0, 0], corners: [{ p: [0, 1, 0], uv: [0, 1] }, { p: [0, 0, 0], uv: [0, 0] }, { p: [0, 1, 1], uv: [1, 1] }, { p: [0, 0, 1], uv: [1, 0] }] },
  { dir: [1, 0, 0],  corners: [{ p: [1, 1, 1], uv: [0, 1] }, { p: [1, 0, 1], uv: [0, 0] }, { p: [1, 1, 0], uv: [1, 1] }, { p: [1, 0, 0], uv: [1, 0] }] },
  { dir: [0, -1, 0], corners: [{ p: [1, 0, 1], uv: [1, 0] }, { p: [0, 0, 1], uv: [0, 0] }, { p: [1, 0, 0], uv: [1, 1] }, { p: [0, 0, 0], uv: [0, 1] }] },
  { dir: [0, 1, 0],  corners: [{ p: [0, 1, 1], uv: [1, 1] }, { p: [1, 1, 1], uv: [0, 1] }, { p: [0, 1, 0], uv: [1, 0] }, { p: [1, 1, 0], uv: [0, 0] }] },
  { dir: [0, 0, -1], corners: [{ p: [1, 0, 0], uv: [0, 0] }, { p: [0, 0, 0], uv: [1, 0] }, { p: [1, 1, 0], uv: [0, 1] }, { p: [0, 1, 0], uv: [1, 1] }] },
  { dir: [0, 0, 1],  corners: [{ p: [0, 0, 1], uv: [0, 0] }, { p: [1, 0, 1], uv: [1, 0] }, { p: [0, 1, 1], uv: [0, 1] }, { p: [1, 1, 1], uv: [1, 1] }] },
];
const FACE_LIGHT = [0.8, 0.8, 0.5, 1.0, 0.68, 0.68];
const TILE = 16, COLS = 8, ROWS = 6;

let canvas, gl;
let ATLAS = null;
let texAtlas = null;
let progV, progL, progM, locV, locL, locM;
let cubeVAO, cubeCount, hlVAO, tracerVAO, tracerBuf;
let projMat = null, viewMat = null;
function projectPoint(x, y, z) {
  if (!projMat || !viewMat) return null;
  const m = mMul(projMat, viewMat);
  const cx = m[0] * x + m[4] * y + m[8] * z + m[12];
  const cy = m[1] * x + m[5] * y + m[9] * z + m[13];
  const cw = m[3] * x + m[7] * y + m[11] * z + m[15];
  if (cw <= 0.01) return null;
  return [(cx / cw * 0.5 + 0.5) * innerWidth, (1 - (cy / cw * 0.5 + 0.5)) * innerHeight];
}
let overlay, clickMsg, loadingEl, invPanel, modsPanel, chestPanel, deathScreen, tradePanel;
let heldItem = null;
function clearHeldItem() {
  heldItem = null;
  const el = document.getElementById('held-item');
  if (el) el.style.display = 'none';
}
function pickUpHeld(id) {
  heldItem = id;
  const el = document.getElementById('held-item');
  if (!el) return;
  const cv = el.querySelector('canvas');
  drawSlotIcon(cv.getContext('2d'), id);
  el.style.display = 'block';
  toast(itemName(id) + ' aufgenommen - klicke einen Hotbar-Slot');
}
function clickInvHotbar(i) {
  if (heldItem === null) {
    sel = i;
    refreshHotbar();
    refreshInv();
    toast('Slot ' + (i + 1) + ' gewaehlt');
    return;
  }
  hotbar[i] = heldItem;
  hooks.sfx('place');
  clearHeldItem();
  refreshInv();
  refreshHotbar();
  saveAll();
}
let hotbarEl, healthEl, hungerEl, airEl, armorEl, ammoEl, infoEl, toastEl, waterEl, crossEl;
let xpEl, xpFill, xpLvl;
let mouseBtn = -1, actT = 0, toastT = 0, hitT = 0, saveT = 6;
let last = 0, fps = 0, fpsC = 0, fpsT = 0, infoT = 0;
const keys = {};

/* ---------- Texturatlas (prozedural gezeichnet) ---------- */
function makeAtlas() {
  const cv = document.createElement('canvas');
  cv.width = COLS * TILE; cv.height = ROWS * TILE;
  const g = cv.getContext('2d');
  const img = g.createImageData(COLS * TILE, ROWS * TILE);
  const put = (tile, x, y, r, gr, b, a) => {
    const tx = (tile % COLS) * TILE + x, ty = Math.floor(tile / COLS) * TILE + y;
    const i = (ty * COLS * TILE + tx) * 4;
    img.data[i] = Math.max(0, Math.min(255, r));
    img.data[i + 1] = Math.max(0, Math.min(255, gr));
    img.data[i + 2] = Math.max(0, Math.min(255, b));
    img.data[i + 3] = a === undefined ? 255 : a;
  };
  const rnd = (t, x, y) => hash2(t * 61 + x * 7 + 1, y * 13 + t * 3 + 2);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    let n;
    n = rnd(0, x, y) * 24 - 12;
    put(0, x, y, 98 + n, 160 + n, 60 + n * 0.6);
    const gh = 3 + Math.floor(rnd(1, x, 0) * 2);
    if (y < gh) { n = rnd(1, x, y) * 24 - 12; put(1, x, y, 98 + n, 160 + n, 60 + n * 0.6); }
    else { n = rnd(1, x, y) * 20 - 10; put(1, x, y, 134 + n, 96 + n, 67 + n); }
    n = rnd(2, x, y) * 22 - 11;
    put(2, x, y, 134 + n, 96 + n, 67 + n);
    n = rnd(3, x, y) * 18 - 9;
    const sp = rnd(3, x, y * 3) < 0.08 ? -22 : 0;
    put(3, x, y, 127 + n + sp, 127 + n + sp, 130 + n + sp);
    n = rnd(4, x, y) * 14 - 7;
    put(4, x, y, 219 + n, 205 + n, 158 + n);
    n = rnd(5, x, y) * 12 - 6;
    const st = (x % 4 === 0 || x % 4 === 3) ? -18 : 0;
    put(5, x, y, 104 + n + st, 82 + n + st, 50 + n * 0.5 + st);
    const dx = x - 7.5, dy = y - 7.5, rr = Math.sqrt(dx * dx + dy * dy);
    n = rnd(6, x, y) * 10 - 5;
    const ring = (Math.floor(rr) % 2 === 0) ? 12 : -8;
    put(6, x, y, 160 + n + ring, 130 + n + ring, 84 + n * 0.5 + ring);
    n = rnd(7, x, y) * 30 - 15;
    const dk = rnd(7, x * 2, y) < 0.15 ? -30 : 0;
    put(7, x, y, 52 + n * 0.4 + dk, 118 + n + dk, 42 + n * 0.4 + dk);
    n = rnd(8, x, y) * 10 - 5;
    put(8, x, y, 46 + n, 104 + n, 190 + n, 185);
    n = rnd(9, x, y) * 10 - 5;
    const pl = (y % 4 === 3) ? -26 : 0;
    const px2 = (((y < 8 ? x : x + 4) % 8) === 0 && y % 4 !== 3) ? -14 : 0;
    put(9, x, y, 172 + n + pl + px2, 136 + n + pl + px2, 88 + n * 0.5 + pl + px2);
    const row = Math.floor(y / 4), off = (row % 2) * 4;
    const mortar = (y % 4 === 0) || (((x + off) % 8) === 0);
    n = rnd(10, x, y) * 10 - 5;
    if (mortar) put(10, x, y, 178, 172, 168);
    else put(10, x, y, 150 + n, 74 + n * 0.5, 60 + n * 0.5);
    const border = (x === 0 || x === 15 || y === 0 || y === 15);
    const shine = (x + y === 10 || x + y === 11);
    if (border) put(11, x, y, 220, 235, 240, 200);
    else if (shine) put(11, x, y, 255, 255, 255, 90);
    else put(11, x, y, 180, 220, 230, 45);
    n = rnd(3, x, y) * 18 - 9;
    put(12, x, y, 127 + n, 127 + n, 130 + n);
    if (rnd(12, x, y) < 0.22) {
      const gold = rnd(12, x + 3, y + 7) < 0.5;
      put(12, x, y, gold ? 216 : 186, gold ? 176 : 142, gold ? 130 : 106);
    }
    n = rnd(13, x, y) * 12 - 6;
    put(13, x, y, 118 + n, 116 + n, 74 + n);
    if (y === 5 || y === 10) put(13, x, y, 90, 88, 56);
    if (y === 0 || y === 15 || x === 0 || x === 15) put(13, x, y, 100, 98, 62);
    n = rnd(14, x, y) * 14 - 7;
    if (y >= 6 && y <= 9) put(14, x, y, 238, 232, 218);
    else put(14, x, y, 172 + n, 42 + n * 0.4, 32 + n * 0.3);
    n = rnd(15, x, y) * 10 - 5;
    put(15, x, y, 238 + n, 242 + n, 250);
    const cx2 = (x % 8) - 3.5, cy2 = (y % 8) - 3.5, cr = Math.sqrt(cx2 * cx2 + cy2 * cy2);
    const cob = (cr > 3.4 || (x === 0 && y % 8 === 0)) ? -26 : (rnd(16, x, y) * 16 - 8);
    put(16, x, y, 118 + cob, 118 + cob, 120 + cob);
    n = rnd(3, x, y) * 18 - 9;
    put(17, x, y, 127 + n, 127 + n, 130 + n);
    if (rnd(17, x, y) < 0.2) {
      const gl2 = rnd(17, x + 5, y + 9) < 0.5;
      put(17, x, y, gl2 ? 250 : 212, gl2 ? 208 : 170, gl2 ? 90 : 60);
    }
    const be = (x === 0 || x === 15 || y === 0 || y === 15) ? -30 : 0;
    n = rnd(18, x, y) * 12 - 6;
    put(18, x, y, 235 + n + be, 196 + n * 0.8 + be, 50 + n * 0.4 + be);
    const lampR = Math.sqrt((x - 7.5) * (x - 7.5) + (y - 7.5) * (y - 7.5));
    if (lampR < 5) put(19, x, y, 255, 244, 180);
    else put(19, x, y, 150, 120, 70);
    n = rnd(20, x, y) * 16 - 8;
    put(20, x, y, 240 + n, 240 + n, 238 + n);
    n = rnd(3, x, y) * 18 - 9;
    put(21, x, y, 127 + n, 127 + n, 130 + n);
    if (rnd(21, x, y) < 0.16) {
      const dc = rnd(21, x + 7, y + 3) < 0.5;
      put(21, x, y, dc ? 120 : 90, dc ? 235 : 200, dc ? 225 : 205);
    }
    const brow = Math.floor(y / 4), boff = (brow % 2) * 4;
    const bmortar = (y % 4 === 0) || (((x + boff) % 8) === 0);
    n = rnd(22, x, y) * 12 - 6;
    if (bmortar) put(22, x, y, 110, 110, 112);
    else put(22, x, y, 140 + n, 140 + n, 144 + n);
    n = rnd(23, x, y) * 16 - 8;
    const rib = (x % 4 === 0) ? -20 : 0;
    put(23, x, y, 214 + n + rib, 122 + n * 0.6 + rib, 30 + n * 0.3 + rib);
    n = rnd(24, x, y) * 8 - 4;
    const iceShine = (x + y === 9 || x + y === 10) ? 30 : 0;
    put(24, x, y, 160 + n + iceShine, 205 + n + iceShine, 240 + n + iceShine, 220);
    n = rnd(25, x, y) * 10 - 5;
    const chFrame = (x < 2 || x > 13 || y < 2 || y > 13) ? -22 : 0;
    put(25, x, y, 150 + n + chFrame, 108 + n * 0.7 + chFrame, 62 + n * 0.5 + chFrame);
    if (x >= 7 && x <= 8 && y >= 7 && y <= 9) put(25, x, y, 190, 190, 196);
    n = rnd(26, x, y) * 10 - 5;
    const dPanel = (x === 0 || x === 15 || (x === 7 && (y < 6 || y > 9)) || y === 5 || y === 10) ? -20 : 0;
    put(26, x, y, 168 + n + dPanel, 122 + n * 0.7 + dPanel, 72 + n * 0.5 + dPanel);
    if (x >= 12 && x <= 13 && y >= 7 && y <= 8) put(26, x, y, 210, 210, 215);
    const dEdge = (x === 0 || x === 15);
    if (dEdge) put(27, x, y, 168, 122, 72, 255);
    else if (y === 0 || y === 15) put(27, x, y, 150, 108, 62, 255);
    else put(27, x, y, 0, 0, 0, 0);
    n = rnd(28, x, y) * 10 - 5;
    const bFrame = (y < 2 || y > 13);
    if (bFrame) put(28, x, y, 150 + n, 108 + n, 62 + n);
    else if (y < 6) put(28, x, y, 238 + n, 238 + n, 232 + n);
    else put(28, x, y, 178 + n, 32 + n * 0.4, 38 + n * 0.3);
    if (!bFrame && y === 6) put(28, x, y, 150, 24, 30);
    n = rnd(3, x, y) * 18 - 9;
    put(29, x, y, 127 + n, 127 + n, 130 + n);
    if (rnd(29, x, y) < 0.14) {
      const cb = rnd(29, x + 3, y + 9) < 0.5;
      put(29, x, y, cb ? 20 : 45, cb ? 20 : 45, cb ? 22 : 48);
    }
    const rib2 = (x % 4 === 2) ? -26 : 0;
    n = rnd(30, x, y) * 14 - 7;
    const spine = (rnd(30, x + 5, y + 2) < 0.06) ? 60 : 0;
    put(30, x, y, 58 + n * 0.4 + rib2 + spine, 128 + n + rib2 + spine, 48 + n * 0.4 + rib2);
    const tx = Math.abs(x - 7.5), ty = Math.abs(y - 7.5);
    const flame = (tx < 2.5 && ty < 2.5) ? 1 : ((tx < 4 && ty < 4) ? 0.6 : 0);
    if (flame > 0) put(31, x, y, 255, 200 + flame * 40, 60 + flame * 120);
    else put(31, x, y, 96, 66, 40);
    if (ty > 5.5) put(31, x, y, 255, 235, 170);
    n = rnd(32, x, y) * 30 - 15;
    const lavaBlob = rnd(32, x + 9, y + 4) < 0.12 ? -40 : 0;
    put(32, x, y, 245 + n * 0.3 + lavaBlob, 110 + n * 0.5 + lavaBlob, 20 + lavaBlob);
    n = rnd(33, x, y) * 14 - 7;
    const obShine = (x + y === 8 || x + y === 9) ? 22 : 0;
    put(33, x, y, 28 + n + obShine, 20 + n + obShine, 40 + n + obShine);
    n = rnd(34, x, y) * 10 - 5;
    const furrow = (y % 4 < 2) ? -26 : 0;
    put(34, x, y, 96 + n + furrow, 66 + n + furrow, 40 + n * 0.5 + furrow);
    put(35, x, y, 130, 190, 75);
    if (x % 5 === 2 && y > 9) put(35, x, y, 165, 215, 95);
    put(36, x, y, 105, 160, 55);
    if (x % 3 === 1) put(36, x, y, 140, 195, 80);
    put(37, x, y, 200, 165, 55);
    if (x % 3 !== 1 && y < 6) put(37, x, y, 225, 195, 90);
    n = rnd(38, x, y) * 40 - 20;
    put(38, x, y, 105 + n, 32 + n * 0.4, 30 + n * 0.4);
    const glow = rnd(39, x, y);
    if (glow < 0.3) put(39, x, y, 235, 205, 120);
    else put(39, x, y, 120 + glow * 60, 95 + glow * 40, 55);
    n = rnd(40, x, y) * 50 - 25;
    const swirl = Math.sin((x + y) * 0.9) * 25;
    put(40, x, y, 130 + n * 0.5 + swirl, 30 + n * 0.2, 190 + n * 0.5 + swirl, 220);
  }
  g.putImageData(img, 0, 0);
  return cv;
}

/* ---------- Item-Icons (32x32 Canvas-Zeichnungen) ---------- */
function drawItemIcon(g, id) {
  g.clearRect(0, 0, 32, 32);
  switch (id) {
    case STICK:
      g.strokeStyle = '#8a6b3f'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(8, 26); g.lineTo(24, 7); g.stroke();
      break;
    case IRON:
      g.fillStyle = '#c8c8ce';
      g.beginPath(); g.moveTo(6, 22); g.lineTo(10, 14); g.lineTo(24, 14); g.lineTo(28, 22); g.closePath(); g.fill();
      g.fillStyle = '#eceff2'; g.fillRect(10, 14, 14, 3);
      break;
    case AMMO:
      g.fillStyle = '#d9b23a';
      for (let i = 0; i < 3; i++) {
        g.fillRect(7 + i * 7, 14, 5, 12);
        g.beginPath(); g.arc(9.5 + i * 7, 14, 2.5, Math.PI, 0); g.fill();
      }
      break;
    case PISTOL:
      g.fillStyle = '#3a3f46'; g.fillRect(5, 12, 20, 6); g.fillRect(8, 18, 6, 9);
      g.fillStyle = '#22262b'; g.fillRect(23, 13, 4, 4);
      break;
    case RIFLE:
      g.fillStyle = '#3a3f46'; g.fillRect(3, 14, 26, 4); g.fillRect(9, 18, 5, 8); g.fillRect(2, 12, 6, 3);
      g.fillStyle = '#5a4632'; g.fillRect(22, 18, 7, 3);
      break;
    case SWORD:
      g.fillStyle = '#c9ced6';
      g.beginPath(); g.moveTo(9, 23); g.lineTo(22, 6); g.lineTo(26, 10); g.lineTo(13, 27); g.closePath(); g.fill();
      g.fillStyle = '#7a5a34'; g.fillRect(6, 22, 7, 7);
      break;
    case MEAT:
      g.fillStyle = '#d96a5f';
      g.beginPath(); g.ellipse(15, 17, 10, 7, 0.6, 0, 7); g.fill();
      g.fillStyle = '#f2c9b8';
      g.beginPath(); g.arc(24, 10, 4, 0, 7); g.fill();
      break;
    case GOLD:
      g.fillStyle = '#e0b429';
      g.beginPath(); g.moveTo(6, 22); g.lineTo(10, 14); g.lineTo(24, 14); g.lineTo(28, 22); g.closePath(); g.fill();
      g.fillStyle = '#f7dd6e'; g.fillRect(10, 14, 14, 3);
      break;
    case SHOTGUN:
      g.fillStyle = '#4a3426'; g.fillRect(3, 15, 10, 4);
      g.fillStyle = '#3a3f46'; g.fillRect(12, 14, 18, 4); g.fillRect(22, 17, 4, 5);
      g.fillStyle = '#22262b'; g.fillRect(27, 14, 3, 4);
      break;
    case GRENADE:
      g.fillStyle = '#3d5a35';
      g.beginPath(); g.ellipse(16, 19, 8, 9, 0, 0, 7); g.fill();
      g.fillStyle = '#777'; g.fillRect(13, 6, 6, 5);
      g.strokeStyle = '#999'; g.lineWidth = 2;
      g.beginPath(); g.arc(21, 7, 3, 0.5, 4); g.stroke();
      break;
    case MEDKIT:
      g.fillStyle = '#e8e8e8'; g.fillRect(5, 8, 22, 18);
      g.fillStyle = '#c62828'; g.fillRect(14, 11, 4, 12); g.fillRect(10, 15, 12, 4);
      break;
    case DIAMOND:
      g.fillStyle = '#4dd8e6';
      g.beginPath(); g.moveTo(16, 5); g.lineTo(26, 14); g.lineTo(16, 27); g.lineTo(6, 14); g.closePath(); g.fill();
      g.fillStyle = '#b0f4fa'; g.beginPath(); g.moveTo(16, 5); g.lineTo(26, 14); g.lineTo(16, 14); g.closePath(); g.fill();
      break;
    case DIAMOND_SWORD:
      g.fillStyle = '#4dd8e6';
      g.beginPath(); g.moveTo(9, 23); g.lineTo(22, 6); g.lineTo(26, 10); g.lineTo(13, 27); g.closePath(); g.fill();
      g.fillStyle = '#7a5a34'; g.fillRect(6, 22, 7, 7);
      break;
    case SNIPER:
      g.fillStyle = '#2f3338'; g.fillRect(2, 15, 27, 3); g.fillRect(20, 18, 4, 7);
      g.fillStyle = '#1a1d20'; g.fillRect(10, 10, 9, 3);
      g.fillStyle = '#5a4632'; g.fillRect(23, 18, 6, 3);
      break;
    case VEST:
      g.fillStyle = '#4a5d3a';
      g.beginPath(); g.moveTo(8, 8); g.lineTo(24, 8); g.lineTo(27, 14); g.lineTo(24, 27); g.lineTo(8, 27); g.lineTo(5, 14); g.closePath(); g.fill();
      g.fillStyle = '#333f28'; g.fillRect(14, 8, 4, 19);
      break;
    case APPLE:
      g.fillStyle = '#c62828';
      g.beginPath(); g.arc(13, 18, 8, 0, 7); g.fill();
      g.beginPath(); g.arc(20, 18, 8, 0, 7); g.fill();
      g.strokeStyle = '#5d4037'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(16, 10); g.lineTo(17, 5); g.stroke();
      g.fillStyle = '#66bb6a';
      g.beginPath(); g.ellipse(21, 7, 4, 2, 0.6, 0, 7); g.fill();
      break;
    case BOW:
      g.strokeStyle = '#7a5a34'; g.lineWidth = 3;
      g.beginPath(); g.arc(12, 16, 11, -1.1, 1.1); g.stroke();
      g.strokeStyle = '#ddd'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(17, 5.5); g.lineTo(17, 26.5); g.stroke();
      break;
    case ARROW:
      g.strokeStyle = '#8a6b3f'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(6, 26); g.lineTo(24, 8); g.stroke();
      g.fillStyle = '#bbb';
      g.beginPath(); g.moveTo(24, 8); g.lineTo(27, 5); g.lineTo(26, 11); g.closePath(); g.fill();
      g.fillStyle = '#e8e8e8';
      g.beginPath(); g.moveTo(6, 26); g.lineTo(9, 21); g.lineTo(11, 23); g.closePath(); g.fill();
      break;
    case MG:
      g.fillStyle = '#2f3338'; g.fillRect(2, 13, 27, 4); g.fillRect(8, 17, 4, 6);
      g.fillStyle = '#1a1d20'; g.fillRect(14, 17, 6, 5);
      g.fillStyle = '#5a4632'; g.fillRect(23, 17, 6, 3);
      break;
    case RPG:
      g.fillStyle = '#3d5a35'; g.fillRect(4, 14, 24, 5);
      g.fillStyle = '#2c422a'; g.fillRect(2, 12, 6, 9);
      g.fillStyle = '#c62828'; g.beginPath(); g.moveTo(26, 16.5); g.lineTo(30, 13); g.lineTo(30, 20); g.closePath(); g.fill();
      break;
    case ROCKET:
      g.fillStyle = '#c62828';
      g.beginPath(); g.moveTo(16, 3); g.lineTo(21, 12); g.lineTo(11, 12); g.closePath(); g.fill();
      g.fillStyle = '#777'; g.fillRect(13, 12, 6, 12);
      g.fillStyle = '#e06000';
      g.beginPath(); g.moveTo(13, 24); g.lineTo(16, 30); g.lineTo(19, 24); g.closePath(); g.fill();
      break;
    case SEEDS:
      g.fillStyle = '#3f9b2f';
      for (let i = 0; i < 6; i++) {
        const sx = 8 + (i % 3) * 8, sy = 10 + Math.floor(i / 3) * 9;
        g.beginPath(); g.ellipse(sx, sy, 3, 4.5, 0.5, 0, 7); g.fill();
      }
      break;
    case WHEAT:
      g.strokeStyle = '#d4b13a'; g.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        g.beginPath(); g.moveTo(9 + i * 7, 28); g.lineTo(9 + i * 7, 10); g.stroke();
        g.fillStyle = '#e8c954';
        g.beginPath(); g.ellipse(9 + i * 7, 8, 3, 5, 0, 0, 7); g.fill();
      }
      break;
    case BREAD:
      g.fillStyle = '#b8813c';
      g.beginPath(); g.ellipse(16, 18, 11, 7, 0, 0, 7); g.fill();
      g.fillStyle = '#d9a55e';
      g.beginPath(); g.ellipse(16, 16, 10, 5, 0, 0, 7); g.fill();
      break;
  }
}

function drawSlotIcon(g, id) {
  g.clearRect(0, 0, 32, 32);
  if (!id) return;
  if (id < 100 && BLOCKS[id]) {
    const tile = BLOCKS[id].tiles[0];
    const sx = (tile % COLS) * TILE, sy = Math.floor(tile / COLS) * TILE;
    g.imageSmoothingEnabled = false;
    g.drawImage(ATLAS, sx, sy, TILE, TILE, 0, 0, 32, 32);
  } else {
    drawItemIcon(g, id);
  }
}

/* ---------- Matrix-Helfer (Column-Major) ---------- */
function mIdent() { return [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]; }
function frustumPlanes(m) {
  const row = i => [m[i], m[4 + i], m[8 + i], m[12 + i]];
  const r0 = row(0), r1 = row(1), r2 = row(2), r3 = row(3);
  const comb = (a, s, b) => [b[0] + s * a[0], b[1] + s * a[1], b[2] + s * a[2], b[3] + s * a[3]];
  return [comb(r0, 1, r3), comb(r0, -1, r3), comb(r1, 1, r3), comb(r1, -1, r3), comb(r2, 1, r3), comb(r2, -1, r3)];
}
function boxInFrustum(pl, x0, y0, z0, x1, y1, z1) {
  for (const P of pl) {
    const px = P[0] > 0 ? x1 : x0, py = P[1] > 0 ? y1 : y0, pz = P[2] > 0 ? z1 : z0;
    if (P[0] * px + P[1] * py + P[2] * pz + P[3] < 0) return false;
  }
  return true;
}
function mMul(a, b) {
  const o = new Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  }
  return o;
}
function mPersp(fov, asp, n, f) {
  const t = 1 / Math.tan(fov / 2), nf = 1 / (n - f);
  return [t / asp,0,0,0, 0,t,0,0, 0,0,(f + n) * nf,-1, 0,0,2 * f * n * nf,0];
}
function mTrans(x, y, z) { return [1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1]; }
function mScale(x, y, z) { return [x,0,0,0, 0,y,0,0, 0,0,z,0, 0,0,0,1]; }
function mRotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]; }
function mRotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]; }

function viewMatrix() {
  const o = eyePos();
  return mMul(mMul(mRotX(-player.pitch), mRotY(-player.yaw)), mTrans(-o[0], -o[1], -o[2]));
}

/* ---------- WebGL-Init ---------- */
function makeProgram(vsSrc, fsSrc, attribs) {
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('Shader: ' + gl.getShaderInfoLog(s));
    return s;
  };
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl.VERTEX_SHADER, vsSrc));
  gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fsSrc));
  attribs.forEach((a, i) => gl.bindAttribLocation(p, i, a));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Link: ' + gl.getProgramInfoLog(p));
  return p;
}

const VS_VOX = [
'attribute vec3 aPos;','attribute vec2 aUV;','attribute float aLight;',
'uniform mat4 uProj;','uniform mat4 uView;','uniform vec3 uOffset;','uniform vec3 uCam;',
'uniform float uFogNear;','uniform float uFogFar;',
'varying vec2 vUV;','varying float vLight;','varying float vFog;',
'void main(){',
'  vec3 w = aPos + uOffset;',
'  gl_Position = uProj * uView * vec4(w, 1.0);',
'  vUV = aUV; vLight = aLight;',
'  float d = distance(w, uCam);',
'  vFog = clamp((d - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);',
'}'].join('\n');
const FS_VOX = [
'precision mediump float;',
'varying vec2 vUV;','varying float vLight;','varying float vFog;',
'uniform sampler2D uTex;','uniform vec3 uFogColor;','uniform float uDay;',
'void main(){',
'  vec4 c = texture2D(uTex, vUV);',
'  if(c.a < 0.1) discard;',
'  vec3 col = c.rgb * (vLight * uDay);',
'  gl_FragColor = vec4(mix(col, uFogColor, vFog), c.a);',
'}'].join('\n');
const VS_LINE = [
'attribute vec3 aPos;',
'uniform mat4 uProj;','uniform mat4 uView;','uniform vec3 uOffset;',
'void main(){ gl_Position = uProj * uView * vec4(aPos + uOffset, 1.0); }'].join('\n');
const FS_LINE = [
'precision mediump float;','uniform vec4 uColor;',
'void main(){ gl_FragColor = uColor; }'].join('\n');
const VS_MOB = [
'attribute vec3 aPos;','attribute float aLight;',
'uniform mat4 uProj;','uniform mat4 uView;','uniform mat4 uMat;',
'varying float vLight;',
'void main(){ gl_Position = uProj * uView * uMat * vec4(aPos, 1.0); vLight = aLight; }'].join('\n');
const FS_MOB = [
'precision mediump float;','varying float vLight;',
'uniform vec3 uColor;','uniform float uDay;',
'void main(){ gl_FragColor = vec4(uColor * (vLight * uDay), 1.0); }'].join('\n');

function setAttrBuf(data, loc, size, bufs) {
  const b = gl.createBuffer(); bufs.push(b);
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
}

function makeVAO(B) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const bufs = [];
  setAttrBuf(new Float32Array(B.p), 0, 3, bufs);
  if (B.u) setAttrBuf(new Float32Array(B.u), 1, 2, bufs);
  if (B.l) setAttrBuf(new Float32Array(B.l), B.u ? 2 : 1, 1, bufs);
  let count = B.p.length / 3;
  if (B.i) {
    const eb = gl.createBuffer(); bufs.push(eb);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(B.i), gl.STATIC_DRAW);
    count = B.i.length;
  }
  gl.bindVertexArray(null);
  return { vao, bufs, count };
}

function freeChunkMesh(c) {
  for (const m of [c.meshO, c.meshT]) {
    if (m) {
      gl.deleteVertexArray(m.vao);
      for (const b of m.bufs) gl.deleteBuffer(b);
    }
  }
  c.meshO = null; c.meshT = null;
}

function buildMesh(c) {
  const O = { p: [], u: [], l: [], i: [] }, T = { p: [], u: [], l: [], i: [] };
  const blocks = c.blocks;
  const grids = [];
  for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
    grids[(dz + 1) * 3 + (dx + 1)] = getChunk(c.cx + dx, c.cz + dz).blocks;
  }
  const gb = (lx, y, lz) => {
    if (y < 0) return STONE;
    if (y >= HEIGHT) return AIR;
    const gx = lx < 0 ? -1 : (lx >= CHUNK ? 1 : 0);
    const gz = lz < 0 ? -1 : (lz >= CHUNK ? 1 : 0);
    return grids[(gz + 1) * 3 + (gx + 1)][idx3(lx - gx * CHUNK, y, lz - gz * CHUNK)];
  };
  for (let y = 0; y < HEIGHT; y++) for (let lz = 0; lz < CHUNK; lz++) for (let lx = 0; lx < CHUNK; lx++) {
    const id = blocks[idx3(lx, y, lz)];
    if (id === AIR) continue;
    const trans = (id === WATER || id === GLASS || id === DOOR_OPEN);
    const B = trans ? T : O;
    const tiles = BLOCKS[id].tiles;
    for (let f = 0; f < 6; f++) {
      const face = FACES[f];
      const nb = gb(lx + face.dir[0], y + face.dir[1], lz + face.dir[2]);
      const draw = trans ? (nb !== id && !isOpaque(nb)) : !isOpaque(nb);
      if (!draw) continue;
      const tile = tiles[f];
      const tu = tile % COLS, tv = Math.floor(tile / COLS);
      const base = B.p.length / 3;
      for (const cn of face.corners) {
        let py = cn.p[1];
        if (id === WATER && f === 3 && cn.p[1] === 1) py = 0.86;
        B.p.push(lx + cn.p[0], y + py, lz + cn.p[2]);
        const eps = 0.02;
        const u = (tu + eps + cn.uv[0] * (1 - 2 * eps)) / COLS;
        const vTop = 1 - (tv + eps) / ROWS, vBot = 1 - (tv + 1 - eps) / ROWS;
        B.u.push(u, vBot + cn.uv[1] * (vTop - vBot));
        B.l.push(id === TORCH || id === GLOWSTONE ? 1.3 : (id === PORTAL ? 1.2 : FACE_LIGHT[f]));
      }
      B.i.push(base, base + 1, base + 2, base + 2, base + 1, base + 3);
    }
  }
  return { O, T };
}

function buildAndUpload(c) {
  freeChunkMesh(c);
  const m = buildMesh(c);
  if (m.O.i.length) c.meshO = makeVAO(m.O);
  if (m.T.i.length) c.meshT = makeVAO(m.T);
  c.dirty = false;
}

function initGL() {
  gl = canvas.getContext('webgl2', { antialias: true, alpha: false });
  if (!gl) throw new Error('WebGL2 wird von diesem Browser nicht unterstuetzt');
  progV = makeProgram(VS_VOX, FS_VOX, ['aPos', 'aUV', 'aLight']);
  progL = makeProgram(VS_LINE, FS_LINE, ['aPos']);
  progM = makeProgram(VS_MOB, FS_MOB, ['aPos', 'aLight']);
  const uni = (p, names) => { const o = {}; for (const n of names) o[n] = gl.getUniformLocation(p, n); return o; };
  locV = uni(progV, ['uProj', 'uView', 'uOffset', 'uCam', 'uFogNear', 'uFogFar', 'uFogColor', 'uDay', 'uTex']);
  locL = uni(progL, ['uProj', 'uView', 'uOffset', 'uColor']);
  locM = uni(progM, ['uProj', 'uView', 'uMat', 'uColor', 'uDay']);

  ATLAS = makeAtlas();
  try {
    const actx2 = ATLAS.getContext('2d');
    const aimg = actx2.getImageData(0, 0, ATLAS.width, ATLAS.height).data;
    for (let t = 0; t < COLS * ROWS; t++) {
      let r = 0, g2 = 0, b2 = 0, c2 = 0;
      const ox = (t % COLS) * TILE, oy = Math.floor(t / COLS) * TILE;
      for (let yy = 0; yy < TILE; yy++) for (let xx = 0; xx < TILE; xx++) {
        const pi = ((oy + yy) * ATLAS.width + (ox + xx)) * 4;
        if (aimg[pi + 3] < 40) continue;
        r += aimg[pi]; g2 += aimg[pi + 1]; b2 += aimg[pi + 2]; c2++;
      }
      TILE_AVG[t] = c2 ? [r / c2 / 255, g2 / c2 / 255, b2 / c2 / 255] : [0.7, 0.7, 0.7];
    }
  } catch (err) {}
  texAtlas = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texAtlas);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ATLAS);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.cullFace(gl.BACK);

  const HLC = [[0,0,0],[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,0,1],[0,1,1],[1,1,1]];
  const HLE = [[0,1],[0,2],[0,3],[1,4],[1,5],[2,4],[2,6],[3,5],[3,6],[4,7],[5,7],[6,7]];
  const hl = [];
  for (const pr of HLE) for (const ci of pr) {
    hl.push(HLC[ci][0] * 1.004 - 0.002, HLC[ci][1] * 1.004 - 0.002, HLC[ci][2] * 1.004 - 0.002);
  }
  hlVAO = makeVAO({ p: hl });

  const cube = { p: [], l: [] };
  for (let f = 0; f < 6; f++) {
    const cs = FACES[f].corners;
    for (const ci of [0, 1, 2, 2, 1, 3]) {
      const cn = cs[ci];
      cube.p.push(cn.p[0] - 0.5, cn.p[1] - 0.5, cn.p[2] - 0.5);
      cube.l.push(FACE_LIGHT[f]);
    }
  }
  const cubeVaoData = makeVAO(cube);
  cubeVAO = cubeVaoData.vao;
  cubeCount = cubeVaoData.count;

  tracerVAO = gl.createVertexArray();
  tracerBuf = gl.createBuffer();
  gl.bindVertexArray(tracerVAO);
  gl.bindBuffer(gl.ARRAY_BUFFER, tracerBuf);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  resize();
}

/* ---------- Chunk-Streaming ---------- */
function updateChunks() {
  const pcx = Math.floor(player.x / CHUNK), pcz = Math.floor(player.z / CHUNK);
  for (const [k, c] of chunks) {
    if (Math.max(Math.abs(c.cx - pcx), Math.abs(c.cz - pcz)) > settings.dist + 2) {
      freeChunkMesh(c);
      chunks.delete(k);
    }
  }
  let built = 0;
  const budget = state === 'playing' ? 2 : 6;
  for (let ring = 0; ring <= settings.dist && built < budget; ring++) {
    for (let dx = -ring; dx <= ring && built < budget; dx++) {
      for (let dz = -ring; dz <= ring && built < budget; dz++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== ring) continue;
        const c = getChunk(pcx + dx, pcz + dz);
        if (c.dirty) { buildAndUpload(c); built++; }
      }
    }
  }
}

/* ---------- Rendering ---------- */
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.floor(canvas.clientWidth * dpr), h = Math.floor(canvas.clientHeight * dpr);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w; canvas.height = h;
    gl.viewport(0, 0, w, h);
  }
}

function render() {
  resize();
  const wMul = isRaining() ? 0.72 : 1;
  const light = daylight() * wMul;
  const dayMix = Math.max(0, (light - 0.42) / 0.58);
  const sky = [0.03 + 0.44 * dayMix, 0.05 + 0.62 * dayMix, 0.09 + 0.91 * dayMix];
  let fogC = sky, fogNear = settings.dist * 16 * 0.55, fogFar = (settings.dist * 16 - 6) * (isRaining() ? 0.65 : 1);
  if (underwater) { fogC = [0.05, 0.18, 0.42]; fogNear = 2; fogFar = 20; }
  if (dim === 1) { fogC = [0.22, 0.04, 0.04]; fogNear = 8; fogFar = Math.min(fogFar, 60); }
  gl.clearColor(fogC[0], fogC[1], fogC[2], 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  const proj = mPersp(settings.fov * Math.PI / 180, canvas.width / Math.max(1, canvas.height), 0.1, 400);
  const view = viewMatrix();
  projMat = proj; viewMat = view;
  const cam = eyePos();

  const pcx = Math.floor(player.x / CHUNK), pcz = Math.floor(player.z / CHUNK);
  const planes = frustumPlanes(mMul(proj, view));
  const list = [];
  for (const c of chunks.values()) {
    if (!c.meshO && !c.meshT) continue;
    const d = Math.max(Math.abs(c.cx - pcx), Math.abs(c.cz - pcz));
    if (d > settings.dist) continue;
    const wx = c.cx * CHUNK, wz = c.cz * CHUNK;
    if (!boxInFrustum(planes, wx, 0, wz, wx + CHUNK, HEIGHT, wz + CHUNK)) continue;
    list.push({ c, d });
  }

  gl.useProgram(progM);
  gl.uniformMatrix4fv(locM.uProj, false, proj);
  gl.uniformMatrix4fv(locM.uView, false, view);
  gl.uniform1f(locM.uDay, 1);
  gl.bindVertexArray(cubeVAO);
  gl.depthMask(false);
  const skyD = 90;
  const th = (dayT / 0.7) * Math.PI;
  const moonTh = th + Math.PI;
  const body = (a, s, col) => {
    gl.uniform3f(locM.uColor, col[0], col[1], col[2]);
    gl.uniformMatrix4fv(locM.uMat, false, mMul(mTrans(
      player.x + Math.cos(a) * skyD, player.y + Math.sin(a) * skyD, player.z - skyD * 0.35), mScale(s, s, s)));
    gl.drawArrays(gl.TRIANGLES, 0, cubeCount);
  };
  if (dim === 0) {
    if (th > -0.3 && th < Math.PI + 0.3) body(th, 7, [1, 0.95, 0.55]);
    if (moonTh > -0.3 && moonTh < Math.PI + 0.3) body(moonTh, 4.5, [0.85, 0.87, 0.95]);
  }
  const nightF = (dim === 0) ? Math.max(0, Math.min(1, (0.62 - light) / 0.2)) : 0;
  if (nightF > 0) {
    for (let i = 0; i < 42; i++) {
      const a1 = hash2(i * 17 + 3, i * 31 + 7) * Math.PI * 2;
      const a2 = hash2(i * 13 + 11, i * 7 + 29) * Math.PI * 0.45;
      const sr = skyD * 0.92;
      gl.uniform3f(locM.uColor, nightF, nightF, nightF * 1.05);
      gl.uniformMatrix4fv(locM.uMat, false, mMul(mTrans(
        player.x + Math.cos(a1) * Math.cos(a2) * sr,
        player.y + Math.sin(a2) * sr + 8,
        player.z + Math.sin(a1) * Math.cos(a2) * sr), mScale(0.5, 0.5, 0.5)));
      gl.drawArrays(gl.TRIANGLES, 0, cubeCount);
    }
  }
  gl.depthMask(true);

  gl.useProgram(progV);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texAtlas);
  gl.uniform1i(locV.uTex, 0);
  gl.uniformMatrix4fv(locV.uProj, false, proj);
  gl.uniformMatrix4fv(locV.uView, false, view);
  gl.uniform3f(locV.uCam, cam[0], cam[1], cam[2]);
  gl.uniform1f(locV.uFogNear, fogNear);
  gl.uniform1f(locV.uFogFar, fogFar);
  gl.uniform3f(locV.uFogColor, fogC[0], fogC[1], fogC[2]);
  gl.uniform1f(locV.uDay, light);

  for (const it of list) {
    if (!it.c.meshO) continue;
    gl.uniform3f(locV.uOffset, it.c.cx * CHUNK, 0, it.c.cz * CHUNK);
    gl.bindVertexArray(it.c.meshO.vao);
    gl.drawElements(gl.TRIANGLES, it.c.meshO.count, gl.UNSIGNED_INT, 0);
  }

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);
  list.sort((a, b) => b.d - a.d);
  for (const it of list) {
    if (!it.c.meshT) continue;
    gl.uniform3f(locV.uOffset, it.c.cx * CHUNK, 0, it.c.cz * CHUNK);
    gl.bindVertexArray(it.c.meshT.vao);
    gl.drawElements(gl.TRIANGLES, it.c.meshT.count, gl.UNSIGNED_INT, 0);
  }
  gl.depthMask(true);
  gl.disable(gl.BLEND);

  gl.useProgram(progL);
  gl.uniformMatrix4fv(locL.uProj, false, proj);
  gl.uniformMatrix4fv(locL.uView, false, view);
  if (state === 'playing' && !player.dead) {
    const o = eyePos(), d = playerDir();
    const hit = raycastBlocks(o[0], o[1], o[2], d[0], d[1], d[2], REACH);
    if (hit) {
      gl.uniform3f(locL.uOffset, hit.x - 0.002, hit.y - 0.002, hit.z - 0.002);
      gl.uniform4f(locL.uColor, 0, 0, 0, 0.85);
      gl.bindVertexArray(hlVAO.vao);
      gl.drawArrays(gl.LINES, 0, hlVAO.count);
    }
  }
  if (tracers.length) {
    const arr = new Float32Array(tracers.length * 6);
    tracers.forEach((t, i) => {
      arr.set(t.a, i * 6);
      arr.set(t.b, i * 6 + 3);
    });
    gl.bindVertexArray(tracerVAO);
    gl.bindBuffer(gl.ARRAY_BUFFER, tracerBuf);
    gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW);
    gl.uniform3f(locL.uOffset, 0, 0, 0);
    gl.uniform4f(locL.uColor, 1, 0.9, 0.4, 0.9);
    gl.drawArrays(gl.LINES, 0, tracers.length * 2);
  }

  gl.useProgram(progM);
  gl.uniformMatrix4fv(locM.uProj, false, proj);
  gl.uniformMatrix4fv(locM.uView, false, view);
  gl.uniform1f(locM.uDay, light);
  gl.bindVertexArray(cubeVAO);
  for (const e of mobs) {
    const swing = Math.sin((e.animT || 0) * 8) * 0.7;
    const bob = Math.abs(Math.sin((e.animT || 0) * 8)) * 0.04;
    const base = mMul(mTrans(e.x, e.y + bob, e.z), mRotY(e.yaw));
    for (const part of MOB_PARTS[e.type]) {
      let col = part.c;
      if (e.hurtT > 0) col = [col[0] + (1 - col[0]) * 0.65, col[1] + (1 - col[1]) * 0.65, col[2] + (1 - col[2]) * 0.65];
      gl.uniform3f(locM.uColor, col[0], col[1], col[2]);
      let M = mMul(base, mTrans(part.o[0], part.o[1], part.o[2]));
      if (part.leg) {
        M = mMul(M, mTrans(0, part.s[1] / 2, 0));
        M = mMul(M, mRotX(swing * part.leg));
        M = mMul(M, mTrans(0, -part.s[1] / 2, 0));
      }
      M = mMul(M, mScale(part.s[0], part.s[1], part.s[2]));
      gl.uniformMatrix4fv(locM.uMat, false, M);
      gl.drawArrays(gl.TRIANGLES, 0, cubeCount);
    }
  }
  for (const d of drops) {
    const bob = Math.sin(gameT * 3 + d.phase) * 0.06;
    const col = dropColor(d.id);
    gl.uniform3f(locM.uColor, col[0], col[1], col[2]);
    const M = mMul(mMul(mTrans(d.x, d.y + 0.18 + bob, d.z), mRotY(gameT * 1.5 + d.phase)), mScale(0.24, 0.24, 0.24));
    gl.uniformMatrix4fv(locM.uMat, false, M);
    gl.drawArrays(gl.TRIANGLES, 0, cubeCount);
  }
  for (const o of orbs) {
    const bob = Math.sin(gameT * 4 + o.phase) * 0.05;
    gl.uniform3f(locM.uColor, 0.35, 0.9, 0.2);
    gl.uniformMatrix4fv(locM.uMat, false, mMul(mTrans(o.x, o.y + 0.1 + bob, o.z), mScale(0.13, 0.13, 0.13)));
    gl.drawArrays(gl.TRIANGLES, 0, cubeCount);
  }
  for (const d of weatherDrops) {
    if (d.snow) {
      gl.uniform3f(locM.uColor, 0.95, 0.95, 1);
      gl.uniformMatrix4fv(locM.uMat, false, mMul(mTrans(d.x, d.y, d.z), mScale(0.08, 0.08, 0.08)));
    } else {
      gl.uniform3f(locM.uColor, 0.45, 0.55, 0.8);
      gl.uniformMatrix4fv(locM.uMat, false, mMul(mTrans(d.x, d.y, d.z), mScale(0.03, 0.22, 0.03)));
    }
    gl.drawArrays(gl.TRIANGLES, 0, cubeCount);
  }
  for (const p of particles) {
    gl.uniform3f(locM.uColor, p.col[0], p.col[1], p.col[2]);
    gl.uniformMatrix4fv(locM.uMat, false, mMul(mTrans(p.x, p.y, p.z), mScale(0.09, 0.09, 0.09)));
    gl.drawArrays(gl.TRIANGLES, 0, cubeCount);
  }
  gl.bindVertexArray(null);
}

/* ---------- Spieler-Update ---------- */
function updatePlayer(dt) {
  if (player.dead) return;
  const fx = Math.floor(player.x), fz = Math.floor(player.z);
  player.inWater = getBlock(fx, Math.floor(player.y + 0.4), fz) === WATER;
  underwater = getBlock(fx, Math.floor(player.y + player.eye), fz) === WATER;

  const f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
  const s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
  let mx = 0, mz = 0;
  if (f || s) {
    const sy = Math.sin(player.yaw), cy = Math.cos(player.yaw);
    mx = -sy * f + cy * s;
    mz = -cy * f - sy * s;
    const l = Math.hypot(mx, mz);
    mx /= l; mz /= l;
  }
  let speed = (keys.ShiftLeft || keys.ShiftRight) ? SPRINT : WALK;
  if (mods.fly) speed *= 2.2;
  if (player.inWater && !mods.fly) speed *= 0.55;
  const acc = (player.onGround || mods.fly) ? 14 : 5;
  player.vx += (mx * speed - player.vx) * Math.min(1, acc * dt);
  player.vz += (mz * speed - player.vz) * Math.min(1, acc * dt);

  const shift = keys.ShiftLeft || keys.ShiftRight;
  if (mods.fly) {
    const up = (keys.Space ? 1 : 0) - (shift ? 1 : 0);
    player.vy += (up * 10 - player.vy) * Math.min(1, 10 * dt);
  } else if (player.inWater) {
    player.vy -= 10 * dt;
    player.vy = Math.max(player.vy, -3.2);
    if (keys.Space) player.vy = Math.min(player.vy + 26 * dt, 3.6);
  } else {
    player.vy -= GRAVITY * dt;
    player.vy = Math.max(player.vy, -42);
    if (keys.Space && player.onGround) player.vy = JUMP_V;
  }

  const wasVy = player.vy, wasGround = player.onGround;
  collideEntity(player, dt);
  if (!wasGround && player.onGround && !mods.fly && !player.inWater && wasVy < -13) {
    if (!mods.noFall) damagePlayer(Math.floor((-wasVy - 13) / 3) + 1, 'fall');
    hooks.sfx('land');
  }
  if (player.y < -12) {
    if (mods.creative || mods.fly) {
      player.x = spawnPoint.x; player.y = spawnPoint.y + 2; player.z = spawnPoint.z;
      player.vx = player.vy = player.vz = 0;
    } else {
      damagePlayer(100, 'void');
    }
  }
  if (!mods.creative && player.hunger >= 18 && player.hp < player.maxHp && gameT - player.lastDmg > 6) {
    player.hp = Math.min(player.maxHp, player.hp + dt * 0.6);
  }
  const feetId = getBlock(fx, Math.floor(player.y + 0.2), fz);
  if (feetId === PORTAL && portalCd <= 0) {
    inPortalT += dt;
    if (inPortalT >= 1.2) { inPortalT = 0; switchDim(); }
  } else inPortalT = 0;
  portalCd = Math.max(0, portalCd - dt);
  if (getBlock(fx, Math.floor(player.y + 0.1), fz) === LAVA) {
    lavaT += dt;
    if (lavaT >= 0.5) { lavaT = 0; damagePlayer(3, 'lava'); }
  } else lavaT = 0;
  if (!mods.creative) {
    hungerT += dt;
    if (hungerT >= 25) { hungerT = 0; player.hunger = Math.max(0, player.hunger - 1); }
    if (player.hunger <= 0) {
      starveT += dt;
      if (starveT >= 4) { starveT = 0; if (player.hp > 2) damagePlayer(1, 'hunger'); }
    }
    if (underwater) {
      player.air = Math.max(0, player.air - dt);
      if (player.air <= 0) {
        drownT += dt;
        if (drownT >= 1) { drownT = 0; damagePlayer(2, 'drown'); }
      }
    } else {
      player.air = Math.min(10, player.air + dt * 4);
      drownT = 0;
    }
  } else {
    player.hunger = 20;
    player.air = 10;
  }
}

/* ---------- Audio ---------- */
let actx = null;
function ensureAudio() {
  if (!actx) {
    try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (err) {}
  }
  if (actx && actx.state === 'suspended') actx.resume();
}
function sfx(name) {
  if (!actx || !settings.sound) return;
  const t = actx.currentTime;
  const mk = (type, f0, f1, dur, vol) => {
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(actx.destination);
    o.start(t); o.stop(t + dur + 0.02);
  };
  switch (name) {
    case 'break': mk('square', 110, 60, 0.08, 0.18); break;
    case 'place': mk('square', 190, 140, 0.06, 0.15); break;
    case 'pistol': mk('sawtooth', 300, 60, 0.12, 0.3); break;
    case 'rifle': mk('sawtooth', 380, 80, 0.09, 0.25); break;
    case 'empty': mk('square', 700, 700, 0.03, 0.08); break;
    case 'eat': mk('sine', 300, 180, 0.12, 0.2); break;
    case 'craft': mk('sine', 520, 660, 0.1, 0.18); break;
    case 'hurt': mk('sawtooth', 160, 70, 0.2, 0.3); break;
    case 'mobhit': mk('square', 260, 140, 0.07, 0.2); break;
    case 'mobdie': mk('sawtooth', 200, 50, 0.25, 0.25); break;
    case 'land': mk('square', 90, 55, 0.07, 0.15); break;
    case 'zombie': mk('sawtooth', 85, 60, 0.4, 0.12); break;
    case 'boom': mk('sawtooth', 120, 25, 0.5, 0.45); mk('square', 70, 20, 0.6, 0.3); break;
    case 'shotgun': mk('sawtooth', 180, 40, 0.3, 0.4); mk('square', 90, 30, 0.35, 0.3); break;
    case 'throw': mk('sine', 500, 200, 0.15, 0.12); break;
    case 'fuse': mk('sawtooth', 900, 1400, 0.5, 0.08); break;
    case 'pick': mk('sine', 660, 880, 0.08, 0.14); break;
    case 'door': mk('square', 140, 90, 0.12, 0.18); break;
    case 'rpg': mk('sawtooth', 220, 60, 0.35, 0.4); mk('square', 110, 40, 0.3, 0.3); break;
  }
}

/* ---------- UI ---------- */
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.style.opacity = 1;
  toastT = 2.2;
}
function hitmark() {
  crossEl.classList.add('hit');
  hitT = 0.14;
}

const hotbarCanvases = [];
function buildHotbarDOM() {
  for (let i = 0; i < 9; i++) {
    const slot = document.createElement('div');
    slot.className = 'slot';
    const num = document.createElement('span');
    num.className = 'num'; num.textContent = (i + 1);
    const cv = document.createElement('canvas');
    cv.width = 32; cv.height = 32;
    const cnt = document.createElement('span');
    cnt.className = 'cnt';
    slot.appendChild(cv); slot.appendChild(num); slot.appendChild(cnt);
    slot.addEventListener('click', () => { sel = i; refreshHotbar(); });
    hotbarEl.appendChild(slot);
    hotbarCanvases.push({ slot, cv, cnt });
  }
}
function refreshHotbar() {
  for (let i = 0; i < 9; i++) {
    const { slot, cv, cnt } = hotbarCanvases[i];
    slot.classList.toggle('selected', i === sel);
    const g = cv.getContext('2d');
    drawSlotIcon(g, hotbar[i]);
    const id = hotbar[i];
    if (!id) cnt.textContent = '';
    else if (mods.creative && id < 100) cnt.textContent = '\u221E';
    else cnt.textContent = countOf(id) > 0 ? countOf(id) : '';
  }
}

function refreshInv() {
  const grid = document.getElementById('inv-grid');
  grid.innerHTML = '';
  const ids = Object.keys(inv).map(Number).filter(id => inv[id] > 0);
  ids.sort((a, b) => a - b);
  for (const id of ids) {
    const div = document.createElement('div');
    div.className = 'inv-item';
    const cv = document.createElement('canvas');
    cv.width = 32; cv.height = 32;
    drawSlotIcon(cv.getContext('2d'), id);
    const cnt = document.createElement('span');
    cnt.className = 'cnt'; cnt.textContent = inv[id];
    div.appendChild(cv); div.appendChild(cnt);
    div.title = itemName(id);
    div.addEventListener('click', () => { pickUpHeld(id); });
    grid.appendChild(div);
  }
  if (ids.length === 0) grid.innerHTML = '<i style="color:#5a5a5a">Inventar leer. Bloecke abbauen!</i>';

  const hb = document.getElementById('inv-hotbar');
  if (hb) {
    hb.innerHTML = '';
    for (let i = 0; i < 9; i++) {
      const div = document.createElement('div');
      div.className = 'inv-item' + (i === sel ? ' sel' : '');
      if (hotbar[i]) {
        const cv = document.createElement('canvas');
        cv.width = 32; cv.height = 32;
        drawSlotIcon(cv.getContext('2d'), hotbar[i]);
        div.appendChild(cv);
        div.title = itemName(hotbar[i]) + ' (Slot ' + (i + 1) + ')';
      } else {
        div.title = 'Slot ' + (i + 1) + ' (leer)';
      }
      div.addEventListener('click', () => { clickInvHotbar(i); });
      hb.appendChild(div);
    }
  }

  const list = document.getElementById('craft-list');
  list.innerHTML = '';
  for (const r of RECIPES) {
    const row = document.createElement('div');
    row.className = 'craft-row';
    const out = document.createElement('div');
    out.className = 'out';
    const ocv = document.createElement('canvas');
    ocv.width = 32; ocv.height = 32;
    drawSlotIcon(ocv.getContext('2d'), r.out);
    const oname = document.createElement('span');
    oname.textContent = itemName(r.out) + (r.n > 1 ? ' x' + r.n : '');
    out.appendChild(ocv); out.appendChild(oname);
    const ing = document.createElement('div');
    ing.className = 'ing';
    for (const pair of r.in) {
      const sp = document.createElement('span');
      const have = countOf(pair[0]);
      const icv = document.createElement('canvas');
      icv.width = 16; icv.height = 16;
      drawSlotIcon(icv.getContext('2d'), pair[0]);
      icv.style.width = '16px'; icv.style.height = '16px'; icv.style.imageRendering = 'pixelated';
      sp.appendChild(icv);
      sp.appendChild(document.createTextNode(' ' + have + '/' + pair[1]));
      sp.title = itemName(pair[0]);
      if (have < pair[1] && !mods.creative) sp.className = 'lack';
      ing.appendChild(sp);
    }
    const btn = document.createElement('button');
    btn.textContent = 'Herstellen';
    btn.disabled = !canCraft(r);
    btn.addEventListener('click', () => {
      if (tryCraft(r)) {
        hooks.sfx('craft');
        toast(itemName(r.out) + ' hergestellt');
        refreshInv(); refreshHotbar(); saveAll();
      }
    });
    row.appendChild(out); row.appendChild(ing); row.appendChild(btn);
    list.appendChild(row);
  }

  const romans = ['I', 'II', 'III'];
  for (const def of ENCH_DEFS) {
    const row = document.createElement('div');
    row.className = 'craft-row';
    const out = document.createElement('div');
    out.className = 'out';
    const lvlSpan = document.createElement('span');
    lvlSpan.textContent = def.name + ' ' + (ench[def.key] > 0 ? romans[ench[def.key] - 1] : '') + (ench[def.key] < def.max ? ' -> ' + romans[ench[def.key]] : ' (max)');
    lvlSpan.title = def.desc;
    out.appendChild(lvlSpan);
    const ing = document.createElement('div');
    ing.className = 'ing';
    const cost = document.createElement('span');
    cost.textContent = ench[def.key] < def.max ? (enchCost(def) + ' Level') : '-';
    if (!canEnchant(def) && ench[def.key] < def.max) cost.className = 'lack';
    ing.appendChild(cost);
    const btn = document.createElement('button');
    btn.textContent = 'Verzaubern';
    btn.disabled = !canEnchant(def);
    btn.addEventListener('click', () => {
      if (tryEnchant(def.key)) {
        toast(def.name + ' ' + ench[def.key] + ' aktiv');
        refreshInv(); saveAll();
      }
    });
    row.appendChild(out); row.appendChild(ing); row.appendChild(btn);
    list.appendChild(row);
  }
}

function refreshMods() {
  const list = document.getElementById('mods-list');
  list.innerHTML = '';
  for (const d of MOD_DEFS) {
    const row = document.createElement('div');
    row.className = 'mod-row';
    const label = document.createElement('div');
    label.innerHTML = d.name + '<small>' + d.desc + '</small>';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = !!mods[d.key];
    cb.addEventListener('change', () => {
      mods[d.key] = cb.checked;
      saveAll();
      toast(d.name + ': ' + (cb.checked ? 'an' : 'aus'));
    });
    row.appendChild(label); row.appendChild(cb);
    list.appendChild(row);
  }

  const sl = document.getElementById('settings-list');
  sl.innerHTML = '';
  const addSlider = (name, min, max, step, get, set, fmt) => {
    const row = document.createElement('div');
    row.className = 'mod-row';
    const label = document.createElement('div');
    label.innerHTML = name + '<small></small>';
    const right = document.createElement('div');
    right.style.cssText = 'display:flex;align-items:center;gap:8px';
    const rng = document.createElement('input');
    rng.type = 'range'; rng.min = min; rng.max = max; rng.step = step;
    rng.value = get();
    rng.style.width = '110px';
    const val = document.createElement('span');
    val.style.cssText = 'font-size:12px;color:#9cf;min-width:70px;text-align:right';
    val.textContent = fmt(+get());
    rng.addEventListener('input', () => {
      set(+rng.value);
      val.textContent = fmt(+rng.value);
      saveAll();
    });
    right.appendChild(rng); right.appendChild(val);
    row.appendChild(label); row.appendChild(right);
    sl.appendChild(row);
  };
  addSlider('Sichtweite', 2, 6, 1,
    () => settings.dist, v => { settings.dist = v; }, v => v + ' Chunks');
  addSlider('Blickfeld (FOV)', 60, 110, 1,
    () => settings.fov, v => { settings.fov = v; }, v => v + '\u00B0');
  addSlider('Maus-Empfindlichkeit', 0.3, 3, 0.1,
    () => settings.sens, v => { settings.sens = Math.round(v * 10) / 10; }, v => 'x' + v.toFixed(1));
  addSlider('Tageszeit', 0, 100, 1,
    () => Math.round(dayT * 100), v => { dayT = v / 100; }, v => {
      const p = v / 100;
      return p < 0.15 ? 'Morgen' : p < 0.35 ? 'Mittag' : p < 0.55 ? 'Nachmittag' : p < 0.7 ? 'Abend' : 'Nacht';
    });

  const srow = document.createElement('div');
  srow.className = 'mod-row';
  const slabel = document.createElement('div');
  slabel.innerHTML = 'Sound<small>Effekte an/aus</small>';
  const scb = document.createElement('input');
  scb.type = 'checkbox';
  scb.checked = settings.sound;
  scb.addEventListener('change', () => {
    settings.sound = scb.checked;
    saveAll();
  });
  srow.appendChild(slabel); srow.appendChild(scb);
  sl.appendChild(srow);
}

function setState(s) {
  state = s;
  if (typeof document === 'undefined' || !overlay) return;
  overlay.style.display = (s === 'menu' || s === 'loading') ? 'flex' : 'none';
  clickMsg.style.display = s === 'menu' ? '' : 'none';
  invPanel.style.display = s === 'inv' ? 'flex' : 'none';
  modsPanel.style.display = s === 'mods' ? 'flex' : 'none';
  chestPanel.style.display = s === 'chest' ? 'flex' : 'none';
  tradePanel.style.display = s === 'trade' ? 'flex' : 'none';
  deathScreen.style.display = s === 'dead' ? 'flex' : 'none';
  if (s !== 'inv' && heldItem !== null) clearHeldItem();
  if (s === 'inv') refreshInv();
  if (s === 'trade') refreshTrade();
  if (s === 'mods') refreshMods();
  if (s === 'chest') refreshChest();
  if (s === 'playing') refreshHotbar();
}

/* ---------- Kisten-UI ---------- */
let chestKey = null;
function openChestUI(x, y, z) {
  chestKey = chestKeyOf(x, y, z);
  chestGet(x, y, z);
  setState('chest');
  document.exitPointerLock();
}
function refreshChest() {
  if (!chestKey) return;
  const c = chests[chestKey];
  const grid = document.getElementById('chest-grid');
  grid.innerHTML = '';
  for (let i = 0; i < 9; i++) {
    const div = document.createElement('div');
    div.className = 'inv-item';
    if (c[i]) {
      const cv = document.createElement('canvas');
      cv.width = 32; cv.height = 32;
      drawSlotIcon(cv.getContext('2d'), c[i].id);
      const cnt = document.createElement('span');
      cnt.className = 'cnt'; cnt.textContent = c[i].n;
      div.appendChild(cv); div.appendChild(cnt);
      div.title = itemName(c[i].id);
      const p = chestKey.split(',');
      div.addEventListener('click', () => {
        chestTakeToPlayer(+p[0], +p[1], +p[2], i);
        hooks.sfx('pick');
        refreshChest(); refreshHotbar(); saveAll();
      });
    }
    grid.appendChild(div);
  }
  const invGrid = document.getElementById('chest-inv');
  invGrid.innerHTML = '';
  const ids = Object.keys(inv).map(Number).filter(id => inv[id] > 0);
  ids.sort((a, b) => a - b);
  for (const id of ids) {
    const div = document.createElement('div');
    div.className = 'inv-item';
    const cv = document.createElement('canvas');
    cv.width = 32; cv.height = 32;
    drawSlotIcon(cv.getContext('2d'), id);
    const cnt = document.createElement('span');
    cnt.className = 'cnt'; cnt.textContent = inv[id];
    div.appendChild(cv); div.appendChild(cnt);
    div.title = itemName(id);
    const p = chestKey.split(',');
    div.addEventListener('click', () => {
      chestPutFromPlayer(+p[0], +p[1], +p[2], id);
      hooks.sfx('place');
      refreshChest(); refreshHotbar(); saveAll();
    });
    invGrid.appendChild(div);
  }
  if (ids.length === 0) invGrid.innerHTML = '<i style="color:#5a5a5a">Inventar leer.</i>';
}

/* ---------- Handels-UI ---------- */
let tradeMob = null;
function openTradeUI(e) {
  tradeMob = e;
  setState('trade');
  document.exitPointerLock();
}
function refreshTrade() {
  const list = document.getElementById('trade-list');
  if (!list) return;
  list.innerHTML = '';
  TRADES.forEach((t, i) => {
    const row = document.createElement('div');
    row.className = 'craft-row';
    const give = document.createElement('div');
    give.className = 'out';
    const gcv = document.createElement('canvas');
    gcv.width = 32; gcv.height = 32;
    drawSlotIcon(gcv.getContext('2d'), t.give[0]);
    const gname = document.createElement('span');
    gname.textContent = itemName(t.give[0]) + ' x' + t.give[1];
    give.appendChild(gcv); give.appendChild(gname);
    const arrow = document.createElement('span');
    arrow.className = 'ing';
    arrow.textContent = '->';
    const get = document.createElement('div');
    get.className = 'out';
    const ocv = document.createElement('canvas');
    ocv.width = 32; ocv.height = 32;
    drawSlotIcon(ocv.getContext('2d'), t.get[0]);
    const oname = document.createElement('span');
    oname.textContent = itemName(t.get[0]) + ' x' + t.get[1];
    get.appendChild(ocv); get.appendChild(oname);
    const btn = document.createElement('button');
    btn.textContent = 'Handeln';
    btn.disabled = countOf(t.give[0]) < t.give[1];
    btn.addEventListener('click', () => {
      if (doTrade(i)) { refreshTrade(); refreshHotbar(); saveAll(); }
    });
    row.appendChild(give); row.appendChild(arrow); row.appendChild(get); row.appendChild(btn);
    list.appendChild(row);
  });
}

function lock() {
  try {
    const r = canvas.requestPointerLock();
    if (r && r.catch) r.catch(() => {});
  } catch (err) {}
}
function closePanels() {
  setState('playing');
  lock();
}
function respawn() {
  player.dead = false;
  player.hp = player.maxHp;
  player.x = spawnPoint.x; player.y = spawnPoint.y + 1; player.z = spawnPoint.z;
  player.vx = player.vy = player.vz = 0;
  setState('playing');
  lock();
}

/* ---------- Eingaben ---------- */
function doAction(btn) {
  const item = hotbar[sel];
  if (btn === 0) {
    if (item && itemKind(item) === 'gun') { shootGun(item); return; }
    if (item && itemKind(item) === 'throw') { throwGrenade(); return; }
    if (item && itemKind(item) === 'tool') { meleeAttack(ITEMS[item].dmg, 3.2); tryBreak(); return; }
    meleeAttack(2, 2.2);
    tryBreak();
  } else if (btn === 2) {
    const eye = eyePos(), dir = playerDir();
    const mb = raycastMobs(eye, dir, 3.5);
    if (mb && mb.e.type === 'villager') { mouseBtn = -1; openTradeUI(mb.e); return; }
    const hit = raycastBlocks(eye[0], eye[1], eye[2], dir[0], dir[1], dir[2], REACH);
    if (hit && hit.id === DOOR) { setBlock(hit.x, hit.y, hit.z, DOOR_OPEN); hooks.sfx('door'); mouseBtn = -1; return; }
    if (hit && hit.id === DOOR_OPEN) { setBlock(hit.x, hit.y, hit.z, DOOR); hooks.sfx('door'); mouseBtn = -1; return; }
    if (hit && hit.id === CHEST) { mouseBtn = -1; openChestUI(hit.x, hit.y, hit.z); return; }
    if (item === TORCH && hit && hit.id === OBSIDIAN) {
      if (lightPortal(hit.x + hit.nx, hit.y + hit.ny, hit.z + hit.nz)) { mouseBtn = -1; return; }
    }
    if (hit && hit.id === BED) {
      mouseBtn = -1;
      if (isNight()) {
        dayT = 0.06;
        hooks.sfx('door');
        hooks.toast('Du hast geschlafen - Guten Morgen!');
        saveAll();
      } else {
        hooks.toast('Du kannst nur nachts schlafen');
      }
      return;
    }
    if (item && itemKind(item) === 'gun') { shootGun(item); return; }
    if (item && itemKind(item) === 'throw') { throwGrenade(); return; }
    if (item && itemKind(item) === 'food') { eat(); return; }
    tryPlace();
  }
}

function initInput() {
  document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement === canvas) {
      if (state === 'menu' || state === 'inv' || state === 'mods' || state === 'chest' || state === 'trade') setState('playing');
    } else if (state === 'playing') {
      setState('menu');
    }
  });
  overlay.addEventListener('click', () => { if (state === 'menu') lock(); });
  document.getElementById('btn-respawn').addEventListener('click', respawn);
  document.getElementById('btn-reset').addEventListener('click', () => {
    if (window.confirm('Wirklich Spielstand und Welt zuruecksetzen? Alle Aenderungen gehen verloren.')) {
      clearSave();
      window.location.reload();
    }
  });
  document.getElementById('btn-military').addEventListener('click', () => {
    addItem(PISTOL, 1); addItem(RIFLE, 1); addItem(SHOTGUN, 1); addItem(SNIPER, 1); addItem(MG, 1); addItem(RPG, 1); addItem(AMMO, 128); addItem(ROCKET, 4); addItem(TNT, 8); addItem(GRENADE, 4); addItem(MEDKIT, 2); addItem(VEST, 1); addItem(DIAMOND_SWORD, 1); addItem(BOW, 1); addItem(ARROW, 16);
    if (hotbar.indexOf(PISTOL) === -1) hotbar[6] = PISTOL;
    if (hotbar.indexOf(SHOTGUN) === -1) hotbar[7] = SHOTGUN;
    if (hotbar.indexOf(RIFLE) === -1) hotbar[8] = RIFLE;
    refreshHotbar(); refreshMods(); saveAll();
    toast('Militaer-Ausruestung erhalten!');
  });

  addEventListener('keydown', e => {
    keys[e.code] = true;
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    if (e.repeat) return;
    if (e.code === 'KeyE') {
      if (state === 'playing') { setState('inv'); document.exitPointerLock(); }
      else if (state === 'inv' || state === 'trade') closePanels();
    } else if (e.code === 'KeyM') {
      if (state === 'playing') { setState('mods'); document.exitPointerLock(); }
      else if (state === 'mods') closePanels();
    } else if (e.code === 'KeyE' && (state === 'chest' || state === 'trade')) {
      closePanels();
    } else if (e.code === 'KeyF' && state === 'playing') {
      mods.fly = !mods.fly;
      toast('Flugmodus: ' + (mods.fly ? 'an' : 'aus'));
      saveAll();
    } else if (e.code === 'Escape' && (state === 'inv' || state === 'mods' || state === 'chest' || state === 'trade')) {
      closePanels();
    } else if (state === 'playing' && e.code.startsWith('Digit')) {
      const d = +e.code.slice(5);
      if (d >= 1 && d <= 9) { sel = d - 1; refreshHotbar(); }
    }
  });
  addEventListener('keyup', e => { keys[e.code] = false; });
  addEventListener('mousemove', e => {
    const el = document.getElementById('held-item');
    if (el && el.style.display === 'block') {
      el.style.left = (e.clientX + 8) + 'px';
      el.style.top = (e.clientY + 8) + 'px';
    }
  });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouseBtn = -1; });

  addEventListener('mousemove', e => {
    if (document.pointerLockElement !== canvas || state !== 'playing') return;
    player.yaw -= e.movementX * 0.0023 * settings.sens;
    player.pitch -= e.movementY * 0.0023 * settings.sens;
    const lim = Math.PI / 2 - 0.01;
    player.pitch = Math.max(-lim, Math.min(lim, player.pitch));
  });
  canvas.addEventListener('mousedown', e => {
    ensureAudio();
    if (state !== 'playing') { if (state === 'menu') lock(); return; }
    if (document.pointerLockElement !== canvas) { lock(); return; }
    mouseBtn = e.button;
    actT = 0.28;
    doAction(e.button);
  });
  addEventListener('mouseup', () => { mouseBtn = -1; });
  addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('wheel', e => {
    if (state !== 'playing') return;
    sel = (sel + (e.deltaY > 0 ? 1 : -1) + 9) % 9;
    refreshHotbar();
  }, { passive: true });
  addEventListener('resize', resize);
}

/* ---------- HUD ---------- */
const HEART = [
  [0, 1, 1, 0, 0, 0, 1, 1, 0],
  [1, 2, 2, 1, 0, 1, 2, 2, 1],
  [1, 2, 2, 2, 1, 2, 2, 2, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 1],
  [0, 1, 2, 2, 2, 2, 2, 1, 0],
  [0, 0, 1, 2, 2, 2, 1, 0, 0],
  [0, 0, 0, 1, 2, 1, 0, 0, 0],
  [0, 0, 0, 0, 1, 0, 0, 0, 0],
];
const DRUM = [
  [0, 1, 1, 1, 1, 1, 0, 0, 0],
  [1, 2, 2, 2, 2, 2, 1, 0, 0],
  [1, 2, 3, 2, 2, 2, 1, 0, 0],
  [1, 2, 2, 2, 2, 2, 1, 0, 0],
  [0, 1, 2, 2, 2, 1, 0, 0, 0],
  [0, 0, 1, 2, 3, 1, 0, 0, 0],
  [0, 0, 1, 3, 3, 1, 0, 0, 0],
  [0, 0, 0, 1, 3, 1, 0, 0, 0],
  [0, 0, 0, 1, 1, 0, 0, 0, 0],
];
const BUBBLE = [
  [0, 0, 0, 1, 1, 1, 0, 0, 0],
  [0, 1, 1, 2, 2, 2, 1, 0, 0],
  [0, 1, 2, 3, 2, 2, 2, 1, 0],
  [0, 1, 2, 2, 2, 2, 2, 1, 0],
  [0, 1, 2, 2, 2, 2, 2, 1, 0],
  [0, 1, 2, 2, 2, 2, 2, 1, 0],
  [0, 1, 2, 2, 2, 2, 2, 1, 0],
  [0, 1, 1, 2, 2, 2, 1, 1, 0],
  [0, 0, 0, 1, 1, 1, 0, 0, 0],
];
const ARMOR = [
  [1, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 1, 0, 0, 0, 0, 0, 1, 1],
  [1, 2, 1, 1, 1, 1, 1, 2, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 1],
  [0, 1, 2, 2, 2, 2, 2, 1, 0],
  [0, 1, 2, 2, 2, 2, 2, 1, 0],
  [0, 0, 1, 2, 2, 2, 1, 0, 0],
  [0, 0, 0, 1, 1, 1, 0, 0, 0],
];
const ICON_PALETTES = {
  heart: { 1: '#1b0b0b', 2: '#e02222', 3: '#ff8a80' },
  drum: { 1: '#3a2410', 2: '#b5651d', 3: '#e8e8e8' },
  bubble: { 1: '#3a6fb8', 2: '#7fb2ff', 3: '#ffffff' },
  armor: { 1: '#3a3a3a', 2: '#c8c8ce', 3: '#ffffff' },
};
let heartCvs = [], drumCvs = [], bubbleCvs = [], armorCvs = [];
let lastHpShown = -1, lastHungerShown = -1, lastAirShown = -1, lastArmorShown = -1;
function drawIcon(cv, pat, pal, mode, offColor) {
  if (!cv) return;
  const g = cv.getContext('2d');
  g.clearRect(0, 0, 9, 9);
  for (let y = 0; y < pat.length; y++) {
    for (let x = 0; x < 9; x++) {
      const v = pat[y][x];
      if (!v) continue;
      let col = pal[v] || pal[2];
      if (v === 2 || v === 3) {
        if (mode === 0 || (mode === 1 && x > 4)) col = offColor;
      }
      g.fillStyle = col;
      g.fillRect(x, y, 1, 1);
    }
  }
}
function drawHeart(cv, mode) {
  drawIcon(cv, HEART, ICON_PALETTES.heart, mode, '#4a3030');
}
function buildIconRow(el, n, cls, store) {
  el.innerHTML = '';
  store.length = 0;
  for (let i = 0; i < n; i++) {
    const cv = document.createElement('canvas');
    cv.width = 9; cv.height = 9;
    cv.className = cls;
    el.appendChild(cv);
    store.push(cv);
  }
}
function buildHearts() {
  buildIconRow(healthEl, 10, 'heart', heartCvs);
  buildIconRow(hungerEl, 10, 'heart', drumCvs);
  buildIconRow(airEl, 10, 'heart', bubbleCvs);
  buildIconRow(armorEl, 10, 'heart', armorCvs);
  lastHpShown = -1; lastHungerShown = -1; lastAirShown = -1; lastArmorShown = -1;
}
function updateHUD(dt) {
  toastT -= dt;
  if (toastT <= 0) toastEl.style.opacity = 0;
  hitT -= dt;
  if (hitT <= 0) crossEl.classList.remove('hit');

  if (player.hp !== lastHpShown) {
    lastHpShown = player.hp;
    for (let i = 0; i < 10; i++) {
      const mode = player.hp >= (i + 1) * 2 ? 2 : (player.hp === i * 2 + 1 ? 1 : 0);
      drawHeart(heartCvs[i], mode);
    }
  }
  const hunger = Math.floor(player.hunger);
  if (hunger !== lastHungerShown) {
    lastHungerShown = hunger;
    for (let i = 0; i < 10; i++) {
      const mode = hunger >= (i + 1) * 2 ? 2 : (hunger === i * 2 + 1 ? 1 : 0);
      drawIcon(drumCvs[i], DRUM, ICON_PALETTES.drum, mode, '#4a3a30');
    }
  }
  const showAir = underwater || player.air < 9.9;
  airEl.style.display = showAir ? 'flex' : 'none';
  const air = Math.ceil(player.air);
  if (showAir && air !== lastAirShown) {
    lastAirShown = air;
    for (let i = 0; i < 10; i++) {
      const mode = air >= (i + 1) * 1 ? 2 : 0;
      drawIcon(bubbleCvs[9 - i], BUBBLE, ICON_PALETTES.bubble, mode, 'rgba(0,0,0,0)');
    }
  }
  const armor = (inv[VEST] || 0) > 0 ? 20 : 0;
  armorEl.style.display = armor > 0 ? 'flex' : 'none';
  if (armor !== lastArmorShown) {
    lastArmorShown = armor;
    for (let i = 0; i < 10; i++) drawIcon(armorCvs[i], ARMOR, ICON_PALETTES.armor, armor > 0 ? 2 : 0, 'rgba(0,0,0,0)');
  }
  if (xpFill && xpLvl) {
    xpFill.style.width = Math.min(100, player.xp / xpToNext() * 100) + '%';
    const lvlTxt = player.level > 0 ? String(player.level) : '';
    if (xpLvl.textContent !== lvlTxt) xpLvl.textContent = lvlTxt;
  }

  const layer = document.getElementById('dmg-layer');
  if (layer) {
    layer.innerHTML = '';
    for (const d of dmgTexts) {
      const sc = projectPoint(d.x, d.y, d.z);
      if (!sc) continue;
      const div = document.createElement('div');
      div.className = 'dmg-text';
      div.textContent = d.t;
      div.style.left = Math.round(sc[0]) + 'px';
      div.style.top = Math.round(sc[1]) + 'px';
      div.style.opacity = Math.min(1, d.ttl * 2);
      layer.appendChild(div);
    }
  }

  const item = hotbar[sel];
  if (item && itemKind(item) === 'gun') {
    const am = ITEMS[item].ammo || AMMO;
    ammoEl.textContent = itemName(item) + ' | Munition: ' + countOf(am);
  } else if (item) {
    ammoEl.textContent = itemName(item);
  } else {
    ammoEl.textContent = '';
  }
  waterEl.style.display = underwater ? 'block' : 'none';

  infoT -= dt;
  if (infoT <= 0) {
    infoT = 0.25;
    const dirs = ['N', 'NO', 'O', 'SO', 'S', 'SW', 'W', 'NW'];
    let yawN = (-player.yaw * 180 / Math.PI) % 360; if (yawN < 0) yawN += 360;
    const dir = dirs[Math.round(yawN / 45) % 8];
    infoEl.innerHTML = 'FPS: ' + fps +
      ' | XYZ: ' + player.x.toFixed(0) + ' ' + player.y.toFixed(0) + ' ' + player.z.toFixed(0) +
      ' | Blick: ' + dir +
      ' | ' + (dim === 1 ? 'Nether' : (isNight() ? 'Nacht' : 'Tag')) +
      ' | Mobs: ' + mobs.length +
      ' | Kills: ' + (player.kills || 0) +
      (mods.creative ? ' | Kreativ' : '') + (mods.fly ? ' | Flug' : '');
  }
}

/* ---------- Hauptschleife ---------- */
function loop(ts) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.06, (ts - last) / 1000 || 0.016);
  last = ts;
  gameT += dt;
  updateDayNight(dt);
  updateWeather(dt);
  updateWeatherDrops(dt);
  gunCd = Math.max(0, gunCd - dt);
  meleeCd = Math.max(0, meleeCd - dt);

  if (state === 'playing') {
    updatePlayer(dt);
    if (mouseBtn >= 0) {
      actT -= dt;
      if (actT <= 0) { doAction(mouseBtn); actT = 0.22; }
    }
  }
  updateChunks();
  updateSpawns(dt);
  updateDespawn();
  updateGrenades(dt);
  updateDrops(dt);
  updateOrbs(dt);
  updateCrops(dt);
  updateWater(dt);
  updateParticles(dt);
  updateDmgTexts(dt);
  for (let i = mobs.length - 1; i >= 0; i--) {
    if (!updateMob(mobs[i], dt)) mobs.splice(i, 1);
  }
  for (let i = tracers.length - 1; i >= 0; i--) {
    tracers[i].ttl -= dt;
    if (tracers[i].ttl <= 0) tracers.splice(i, 1);
  }
  render();
  updateHUD(dt);
  saveT -= dt;
  if (saveT <= 0) { saveT = 5; saveAll(); flushEdits(); }

  fpsC++; fpsT += dt;
  if (fpsT >= 0.5) { fps = Math.round(fpsC / fpsT); fpsC = 0; fpsT = 0; }
}

/* ---------- Vorbereitung / Start ---------- */
function preload() {
  loadAll();
  const isDefault = player.x === 8.5 && player.y === 40 && player.z === 8.5;
  if (isDefault) {
    spawnPoint = findSpawn();
    player.x = spawnPoint.x; player.y = spawnPoint.y; player.z = spawnPoint.z;
  } else {
    spawnPoint = { x: player.x, y: player.y, z: player.z };
  }
  const pcx = Math.floor(player.x / CHUNK), pcz = Math.floor(player.z / CHUNK);
  const PRELOAD = 2;
  const jobs = [];
  for (let dx = -PRELOAD; dx <= PRELOAD; dx++) {
    for (let dz = -PRELOAD; dz <= PRELOAD; dz++) jobs.push([pcx + dx, pcz + dz, dx * dx + dz * dz]);
  }
  jobs.sort((a, b) => a[2] - b[2]);
  let i = 0;
  function step() {
    const t0 = performance.now();
    while (i < jobs.length && performance.now() - t0 < 30) {
      const c = getChunk(jobs[i][0], jobs[i][1]);
      if (c.dirty) buildAndUpload(c);
      i++;
    }
    loadingEl.textContent = 'Welt wird generiert ... ' + Math.round(100 * i / jobs.length) + '% (bitte kurz warten)';
    if (i < jobs.length) setTimeout(step, 0);
    else {
      loadingEl.style.display = 'none';
      setState('menu');
    }
  }
  requestAnimationFrame(step);
}

function boot() {
  canvas = document.getElementById('game');
  overlay = document.getElementById('overlay');
  clickMsg = document.getElementById('click-msg');
  loadingEl = document.getElementById('loading');
  invPanel = document.getElementById('inv-panel');
  modsPanel = document.getElementById('mods-panel');
  chestPanel = document.getElementById('chest-panel');
  tradePanel = document.getElementById('trade-panel');
  deathScreen = document.getElementById('death-screen');
  hotbarEl = document.getElementById('hotbar');
  healthEl = document.getElementById('health');
  hungerEl = document.getElementById('hunger');
  airEl = document.getElementById('air');
  armorEl = document.getElementById('armor');
  xpEl = document.getElementById('xp');
  xpFill = document.getElementById('xp-fill');
  xpLvl = document.getElementById('xp-lvl');
  ammoEl = document.getElementById('ammo-hud');
  infoEl = document.getElementById('info');
  toastEl = document.getElementById('toast');
  waterEl = document.getElementById('water-overlay');
  crossEl = document.getElementById('crosshair');

  hooks.toast = toast;
  hooks.sfx = sfx;
  hooks.hitmark = hitmark;
  hooks.death = () => { setState('dead'); document.exitPointerLock(); };

  buildHotbarDOM();
  buildHearts();
  initGL();
  initInput();
  addEventListener('beforeunload', flushEdits);
  refreshHotbar();
  setState('loading');
  preload();
  requestAnimationFrame(loop);

  window.__vc = {
    state: () => state,
    setState,
    player,
    mobs,
    mods,
    inv: () => inv,
    hotbar: () => hotbar,
    addItem,
    spawnMob,
    tp: (x, y, z) => { player.x = x; player.y = y; player.z = z; player.vx = player.vy = player.vz = 0; },
  };
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  window.addEventListener('error', ev => {
    if (loadingEl) {
      loadingEl.style.display = 'block';
      loadingEl.style.color = '#ff7777';
      loadingEl.textContent = 'Fehler: ' + (ev.message || 'unbekannt');
    }
  });
  try {
    boot();
  } catch (err) {
    loadingEl.style.display = 'block';
    loadingEl.style.color = '#ff7777';
    loadingEl.textContent = 'Fehler beim Start: ' + err.message;
  }
}
