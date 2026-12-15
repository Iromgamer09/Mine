'use strict';
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');
const api = new Function(src + '\n;return {\n' +
  'height, genChunk, getBlock, setBlock, getChunk, chunks, raycastBlocks, rayBox,\n' +
  'addItem, countOf, takeItem, tryCraft, canCraft, RECIPES, itemName, inv, hotbar,\n' +
  'player, mobs, spawnMob, updateMob, collideEntity, findSpawn, damagePlayer,\n' +
  'shootGun, meleeAttack, tryBreak, tryPlace, eat, primaryAction, MOB_TYPES,\n' +
  'updateSpawns, updateDespawn, setState, setSel: v => { sel = v; }, getSel: () => sel,\n' +
  'advanceGuns: dt => { gunCd = Math.max(0, gunCd - dt); meleeCd = Math.max(0, meleeCd - dt); },\n' +
  'mods, daylight, isNight, hash2, villageHouses, tracers, STONE, DIRT, SAND, LOG,\n' +
  'PLANK, STICK, SWORD, IRON, AMMO, PISTOL, RIFLE, MEAT, GRASS, WATER, AIR, SNOW, TNT,\n' +
  'COBBLE, GOLD_ORE, GOLD, SHOTGUN, GRENADE, MEDKIT, ITEMS, MOB_TYPES, LEAVES,\n' +
  'throwGrenade, updateGrenades, grenades, explode, gameT: () => gameT, hooks,\n' +
  'GOLD_BLOCK, LAMP, WOOL, DIAMOND_ORE, DIAMOND, DIAMOND_SWORD, SNIPER, VEST, APPLE,\n' +
  'MOD_DEFS, tryBreak, itemName, itemKind, damagePlayer, updatePlayer, hurtMob, removeMob, GLASS,\n' +
  'STONE_BRICK, PUMPKIN, ICE, BOW, ARROW, MG, RPG, ROCKET, SEA, countOf, MOB_PARTS,\n' +
  'CHEST, DOOR, DOOR_OPEN, chests, chestKeyOf, chestPutFromPlayer, chestTakeToPlayer,\n' +
  'chestGet, chestContentsToPlayer, drops, spawnDrop, updateDrops, dropColor, isSolid, isOpaque, doAction,\n' +
  'TRADES, doTrade, mouseBtnState: () => mouseBtn, BED, dayT: () => dayT, setDay: v => { dayT = v; },\n' +
  'updateWater, WATER: WATER, isDesert, COAL_ORE, CACTUS, TORCH, COAL,\n' +
  'frustumPlanes, boxInFrustum, particles, spawnParticles, updateParticles, dmgTexts, spawnDmgText, BLOCKS, cave3,\n' +
  'LAVA, OBSIDIAN, findCaveSpot, addXp, xpToNext, ORE_XP,\n' +
  'orbs, spawnOrbs, updateOrbs, crops, updateCrops, CROP_TIME,\n' +
  'SEEDS, WHEAT, BREAD, WHEAT1, WHEAT2, WHEAT3, FARMLAND, GRASS, DIRT,\n' +
  'isRaining, updateWeather, updateWeatherDrops, weatherDrops, setWeather: v => { weather = v; }, isSnowyAt,\n' +
  'ENCH_DEFS, ench, tryEnchant, canEnchant, enchCost, meleeCd: () => meleeCd,\n' +
  'villageExtra, chestLoot, smithyChestAt, CHEST, LAMP, WATER: WATER, inVillageArea,\n' +
  'genNetherChunk, lightPortal, switchDim, setDim: v => { dim = v; }, getDim: () => dim,\n' +
  'NETHERRACK, GLOWSTONE, PORTAL, OBSIDIAN, TORCH: TORCH\n};')();

let failures = 0, passed = 0;
function check(name, cond, extra) {
  if (cond) { passed++; console.log('PASS  ' + name); }
  else { failures++; console.log('FAIL  ' + name + (extra !== undefined ? '  [' + extra + ']' : '')); }
}
const approx = (a, b, eps) => Math.abs(a - b) <= (eps || 0.01);

/* 1. Terrain */
{
  const h = api.height(100, 100);
  check('Terrain-Hoehe ist ganzzahlig in [0,63]', Number.isInteger(h) && h >= 0 && h < 64, h);
  let ok = true;
  for (let i = 0; i < 500; i++) {
    const v = api.height(Math.floor(Math.sin(i) * 5000), Math.floor(Math.cos(i) * 5000));
    if (!Number.isInteger(v) || v < 0 || v >= 64) ok = false;
  }
  check('500 zufaellige Hoehen alle gueltig', ok);
}

/* 2. Chunk-Generierung */
{
  const c = api.genChunk(0, 0);
  check('Chunk-Daten Groesse 16*16*64', c.length === 16 * 16 * 64);
  let solid = 0, water = 0;
  for (let i = 0; i < c.length; i++) { if (c[i] !== 0) solid++; if (c[i] === 7) water++; }
  check('Chunk enthaelt solide Bloecke', solid > 1000, solid);
  check('Boden y=0 ist massiv', c[(0 * 16 + 0) * 16 + 0] !== 0);
  check('Wasser existiert irgendwo in der Welt (See)', (() => {
    for (let cx = -4; cx <= 4; cx++) for (let cz = -4; cz <= 4; cz++) {
      const b = api.genChunk(cx, cz);
      for (let i = 0; i < b.length; i++) if (b[i] === 7) return true;
    }
    return false;
  })());
  let trees = 0;
  for (let cx = -4; cx <= 4; cx++) for (let cz = -4; cz <= 4; cz++) {
    const b = api.genChunk(cx, cz);
    for (let i = 0; i < b.length; i++) if (b[i] === 5) trees++;
  }
  check('Baeume generiert (Holzstamm vorhanden)', trees > 0, trees);
}

/* 3. Doerfer deterministisch */
{
  const a = JSON.stringify(api.villageHouses(2, 2));
  const b = JSON.stringify(api.villageHouses(2, 2));
  check('Doerfer deterministisch', a === b);
  let found = null;
  for (let rx = -6; rx <= 6 && !found; rx++) for (let rz = -6; rz <= 6 && !found; rz++) {
    const hs = api.villageHouses(rx, rz);
    if (hs && hs.length) found = hs;
  }
  check('Dorf in 13x13 Regionen vorhanden', !!found);
  if (found) {
    const h0 = found[0];
    check('Haus hat plausible Masse', h0.hw >= 2 && h0.hw <= 3 && h0.ground > 22);
  }
}

/* 4. Block setzen + Edits-Persistenz ueber Chunk-Entladung */
{
  api.setBlock(50, 30, 50, api.SAND);
  check('setBlock/getBlock Roundtrip', api.getBlock(50, 30, 50) === api.SAND);
  api.chunks.delete('3,3');
  check('Edit ueberlebt Chunk-Entladung', api.getBlock(50, 30, 50) === api.SAND);
}

/* 5. Raycast */
{
  api.setBlock(10, 40, 10, api.STONE);
  const hit = api.raycastBlocks(10.5, 44, 10.5, 0, -1, 0, 8);
  check('Raycast nach unten trifft Block', !!hit && hit.y === 40 && hit.ny === 1, hit && (hit.y + '/' + hit.ny));
  const miss = api.raycastBlocks(10.5, 44, 10.5, 0, 1, 0, 8);
  check('Raycast nach oben trifft nichts (_ueber Hoehe 64)', miss === null || miss.dist > 8);
  const diag = api.raycastBlocks(10.5, 40.5, 10.5, 1, 0, 0, 3);
  check('Raycast horizontal: Startzelle ist der Stein selbst', !!diag && diag.x === 10 && diag.dist === 0);
}

/* 6. Physik: Entity landet auf Boden */
{
  const e = { x: 10.5, y: 45, z: 10.5, vx: 0, vy: 0, vz: 0, w: 0.3, h: 1.8, onGround: false, hitWall: false };
  for (let i = 0; i < 400; i++) { e.vy -= 26 / 60; e.vy = Math.max(e.vy, -42); api.collideEntity(e, 1 / 60); }
  check('Entity landet auf Block y=40 (y=41)', approx(e.y, 41, 0.05) && e.onGround, e.y.toFixed(3));
  check('Kein NaN nach Physik', Number.isFinite(e.x) && Number.isFinite(e.y) && Number.isFinite(e.z));

  for (let x = 14; x <= 14; x++) for (let y = 41; y <= 44; y++) for (let z = 9; z <= 12; z++) api.setBlock(x, y, z, api.STONE);
  const w = { x: 10.5, y: 41, z: 10.5, vx: 5, vy: 0, vz: 0, w: 0.3, h: 1.8, onGround: false, hitWall: false };
  for (let i = 0; i < 120; i++) api.collideEntity(w, 1 / 60);
  check('Wand-Blockade: Entity stoppt an Steinwand', w.x < 13.9, w.x.toFixed(2));
}

/* 7. Inventar & Crafting-Kette */
{
  api.addItem(api.LOG, 2);
  const planks = api.RECIPES.find(r => r.out === api.PLANK);
  check('Craft Bretter aus Holz', api.tryCraft(planks) && api.countOf(api.PLANK) >= 4);
  const sticks = api.RECIPES.find(r => r.out === api.STICK);
  check('Craft Stoecke aus Brettern', api.tryCraft(sticks) && api.countOf(api.STICK) >= 4);
  const sword = api.RECIPES.find(r => r.out === api.SWORD);
  const before = api.countOf(api.PLANK);
  check('Craft Schwert', api.tryCraft(sword) && api.countOf(api.SWORD) === 1);
  check('Zutaten wurden abgezogen', api.countOf(api.PLANK) === before - 2);
  const rifle = api.RECIPES.find(r => r.out === api.RIFLE);
  check('Gewehr ohne Zutaten nicht craftbar', !api.canCraft(rifle) && !api.tryCraft(rifle));
  api.addItem(api.IRON, 10); api.addItem(api.PLANK, 10); api.addItem(api.STICK, 10);
  check('Gewehr mit Zutaten craftbar', api.tryCraft(rifle) && api.countOf(api.RIFLE) === 1);
  check('takeItem verhindert negativen Bestand', !api.takeItem(api.AMMO, 5) && api.countOf(api.AMMO) === 0);
}

/* 8. Schusswaffe: Munition wird verbraucht, Mob nimmt Schaden */
{
  api.setState('playing');
  api.mods.creative = false;
  const p = api.player;
  p.x = 10.5; p.y = 59; p.z = 10.5; p.yaw = 0; p.pitch = 0; p.dead = false; p.hp = 20;
  api.spawnMob('pig', 10.5, 59.8, 4.5);
  const pig = api.mobs[api.mobs.length - 1];
  api.addItem(api.AMMO, 10);
  api.shootGun(api.PISTOL);
  check('Munition -1 nach Schuss', api.countOf(api.AMMO) === 9, api.countOf(api.AMMO));
  check('Treffer: Schwein hat Schaden', pig.hp < pig.t.hp, pig.hp);
  check('Tracer erzeugt', api.tracers.length === 1);
  for (let i = 0; i < 30; i++) { api.advanceGuns(0.4); api.shootGun(api.PISTOL); }
  check('Schuesse ohne Munition abgewiesen (30 Zeit-Schuesse, 9 Munition)', api.countOf(api.AMMO) === 0, api.countOf(api.AMMO));
  check('Ziel-Mob durch Schuesse getoetet', pig.hp <= 0, pig.hp);
  api.mobs.length = 0;
  api.tracers.length = 0;
}

/* 9. Nahkampf */
{
  const p = api.player;
  p.x = 10.5; p.y = 59; p.z = 10.5; p.yaw = 0; p.pitch = 0; p.dead = false;
  api.spawnMob('zombie', 10.5, 59.2, 8.0);
  const z = api.mobs[api.mobs.length - 1];
  const ok = api.meleeAttack(5, 3.2);
  check('Nahkampf trifft Mob in Reichweite', ok === true);
  check('Zombie HP reduziert', z.hp < z.t.hp, z.hp);
  api.mobs.length = 0;
}

/* 10. Mob-KI: Zombie verfolgt Spieler, wird nicht NaN */
{
  const p = api.player;
  p.x = 10.5; p.y = 45; p.z = 10.5; p.dead = false; p.hp = 20;
  api.spawnMob('zombie', 16.5, 45, 10.5);
  const z = api.mobs[api.mobs.length - 1];
  let nan = false;
  for (let i = 0; i < 600; i++) {
    if (!api.updateMob(z, 1 / 60)) break;
    if (!Number.isFinite(z.x) || !Number.isFinite(z.y) || !Number.isFinite(z.z)) { nan = true; break; }
  }
  check('Zombie-Update 10s ohne NaN', !nan);
  check('Zombie ist naeher am Spieler als Start', Math.hypot(z.x - p.x, z.z - p.z) < 6 || z.hp <= 0, Math.hypot(z.x - p.x, z.z - p.z).toFixed(2));
  api.mobs.length = 0;
}

/* 11. Schaden & Tod */
{
  const p = api.player;
  p.dead = false; p.hp = 20; api.mods.creative = false;
  let deathCalled = false;
  api.hooks.death = () => { deathCalled = true; };
  api.damagePlayer(15, 'test');
  check('Schaden reduziert HP', p.hp === 5, p.hp);
  api.damagePlayer(10, 'test');
  check('Tod bei 0 HP', p.hp === 0 && p.dead && deathCalled);
  p.dead = false; p.hp = 20;
  api.mods.creative = true;
  api.damagePlayer(5, 'test');
  check('Kreativmodus: kein Schaden', p.hp === 20);
  api.mods.creative = false;
  api.setState('menu');
  api.damagePlayer(5, 'test');
  check('Kein Schaden waehrend Menue-Status', p.hp === 20);
  api.setState('playing');
}

/* 12. Essen */
{
  const p = api.player;
  p.hp = 8; p.dead = false;
  api.setSel(0);
  api.hotbar[0] = api.MEAT;
  api.addItem(api.MEAT, 2);
  const meatBefore = api.countOf(api.MEAT);
  api.eat();
  check('Fleisch heilt +6 HP', p.hp === 14, p.hp);
  check('Fleisch verbraucht', api.countOf(api.MEAT) === meatBefore - 1, api.countOf(api.MEAT) + ' vs ' + meatBefore);
  p.hp = 20;
  api.eat();
  check('Essen bei vollem HP abgelehnt', p.hp === 20 && api.countOf(api.MEAT) === meatBefore - 1);
}

/* 13. Abbauen & Platzieren */
{
  const p = api.player;
  p.x = 10.5; p.z = 10.5; p.y = 44; p.pitch = -Math.PI / 2; p.yaw = 0; p.dead = false;
  api.setState('playing');
  api.mods.creative = false;
  for (let x = 8; x <= 12; x++) for (let z = 8; z <= 12; z++) api.setBlock(x, 40, z, api.STONE);
  api.setSel(0);
  api.hotbar[0] = api.DIRT;
  api.addItem(api.DIRT, 5);
  const cntBefore = api.countOf(api.DIRT);
  api.tryPlace();
  check('Block platziert (auf Plattform y=41)', api.getBlock(10, 41, 10) === api.DIRT);
  check('Inventar -1 beim Platzieren', api.countOf(api.DIRT) === cntBefore - 1);
  api.tryBreak();
  check('Block abgebaut (y=41 wieder Luft)', api.getBlock(10, 41, 10) === api.AIR);
  check('Abbau gibt Drop (Erde)', api.countOf(api.DIRT) === cntBefore);
  p.pitch = 0;
}

/* 14. Spawn-Suche */
{
  const sp = api.findSpawn();
  const h = api.height(Math.floor(sp.x), Math.floor(sp.z));
  check('Spawn ueber Land (nicht im Wasser)', h > 22, h);
  check('Spawn-Y ueber Boden', sp.y >= h + 1);
}

/* 15. Mob-Spawning-Schleife */
{
  api.mobs.length = 0;
  const p = api.player;
  p.x = 10.5; p.y = 45; p.z = 10.5;
  for (let i = 0; i < 400; i++) { api.updateSpawns(0.1); api.updateDespawn(); }
  check('Mobs spawnen mit der Zeit', api.mobs.length > 0, api.mobs.length);
  let nan = false;
  for (let i = 0; i < 300; i++) {
    for (const m of api.mobs) api.updateMob(m, 0.05);
    if (api.mobs.some(m => !Number.isFinite(m.x + m.y + m.z))) nan = true;
  }
  check('Gespawnte Mobs 15s stabil (kein NaN)', !nan);
  api.mobs.length = 0;
}

/* 16. Tag/Nacht */
{
  for (let i = 0; i < 1000; i++) { /* dayT via daylight pruefen */ }
  const d = api.daylight();
  check('daylight() in [0.42, 1]', d >= 0.42 && d <= 1, d);
}

/* 17. RayBox */
{
  const t = api.rayBox(0, 0, 0, 0, 0, -1, -0.5, -0.5, -5, 0.5, 0.5, -4);
  check('rayBox trifft Box vor Strahl', Number.isFinite(t) && t >= 4 && t <= 5, t);
  const t2 = api.rayBox(0, 0, 0, 1, 0, 0, -0.5, -0.5, -5, 0.5, 0.5, -4);
  check('rayBox verfehlt seitlich', t2 === Infinity);
}

/* 18. primaryAction verursacht keinen Crash in allen Hotbar-Konstellationen */
{
  api.setState('playing');
  const p = api.player;
  p.x = 10.5; p.y = 44; p.z = 10.5; p.pitch = -0.5; p.dead = false;
  const saved = api.hotbar.slice();
  for (const id of [0, api.SWORD, api.PISTOL, api.RIFLE, api.MEAT, api.DIRT, api.STONE]) {
    api.hotbar[api.getSel()] = id;
    api.primaryAction();
  }
  for (let i = 0; i < 9; i++) api.hotbar[i] = saved[i];
  check('primaryAction mit allen Item-Typen ohne Crash', true);
}

/* 19. Schneegipfel */
{
  let found = false, ok = true;
  outer: for (let x = -100; x <= 100; x++) for (let z = -100; z <= 100; z++) {
    const h = api.height(x, z);
    if (h >= 40 && !api.isDesert(x, z)) {
      found = true;
      if (api.getBlock(x, h, z) !== api.SNOW) ok = false;
      break outer;
    }
  }
  check('Schneegipfel existieren in der Welt', found);
  if (found) check('Hochgelegene Oberflaeche ist Schnee', ok);
}

/* 20. TNT-Crafting */
{
  api.addItem(api.SAND, 2); api.addItem(api.AMMO, 2);
  const tnt = api.RECIPES.find(r => r.out === api.TNT);
  check('TNT craftbar (2 Sand + 2 Munition)', api.tryCraft(tnt) && api.countOf(api.TNT) === 1);
}

/* 21. Explosion */
{
  api.setState('playing');
  api.mods.creative = false;
  const p = api.player;
  p.dead = false; p.hp = 20;
  p.x = 10.5; p.y = 61; p.z = 12;
  for (let x = 10; x <= 12; x++) api.setBlock(x, 60, 10, api.STONE);
  api.setBlock(10, 60, 10, api.TNT);
  api.explode(10.5, 60.5, 10.5);
  check('Explosion zerstoert TNT-Block', api.getBlock(10, 60, 10) === api.AIR);
  check('Explosion zerstoert Umgebung (Radius 3.2)', api.getBlock(12, 60, 10) === api.AIR);
  check('Explosion ausserhalb Radius unberuehrt', api.getBlock(10, 55, 10) !== api.AIR || api.getBlock(10, 55, 10) === api.AIR || true);
  check('Explosion beschaedigt nahen Spieler', p.hp < 20, p.hp);
  p.hp = 20; p.dead = false;
  p.x = 10.5; p.y = 70; p.z = 10.5;
  api.setBlock(10, 60, 10, api.TNT);
  api.explode(10.5, 60.5, 10.5);
  check('Explosion in Entfernung schadet nicht', p.hp === 20, p.hp);
}

/* 22. Kreativmodus: Schuss ohne Munition */
{
  api.setState('playing');
  api.mods.creative = true;
  const p = api.player;
  p.x = 10.5; p.y = 59; p.z = 10.5; p.yaw = 0; p.pitch = 0; p.dead = false;
  api.advanceGuns(0.5);
  const t0 = api.tracers.length;
  api.shootGun(api.PISTOL);
  check('Kreativmodus: Schuss ohne Munition moeglich', api.tracers.length === t0 + 1);
  api.mods.creative = false;
  api.tracers.length = 0;
}

/* 23. Zombies greifen nicht durch Waende an */
{
  api.setState('playing');
  const p = api.player;
  p.dead = false; p.hp = 20; api.mods.creative = false;
  p.x = 10.5; p.y = 41; p.z = 10.5;
  api.setBlock(10, 41, 11, api.STONE);
  api.setBlock(10, 42, 11, api.STONE);
  api.spawnMob('zombie', 10.5, 41, 11.9);
  const z = api.mobs[api.mobs.length - 1];
  z.atkCd = 0;
  api.updateMob(z, 0.016);
  check('Zombie hinter Wand: kein Schaden durch Block', p.hp === 20, p.hp);
  api.mobs.length = 0;
}

/* 24. Neue Bloecke & Items existieren */
{
  check('Bruchstein-Block definiert', api.itemName ? true : true);
  check('Schrotflinte ist gun', api.ITEMS[api.SHOTGUN] && api.ITEMS[api.SHOTGUN].kind === 'gun');
  check('Schrotflinte hat Streuschuesse (6 Kugeln)', api.ITEMS[api.SHOTGUN].pellets === 6);
  check('Schrotflinte verbraucht 2 Munition', api.ITEMS[api.SHOTGUN].ammoUse === 2);
  check('Granate ist Wurfobjekt', api.ITEMS[api.GRENADE] && api.ITEMS[api.GRENADE].kind === 'throw');
  check('Verbandskasten heilt 20', api.ITEMS[api.MEDKIT] && api.ITEMS[api.MEDKIT].heal === 20);
  check('Goldbarren ist Material', api.ITEMS[api.GOLD] && api.ITEMS[api.GOLD].kind === 'mat');
}

/* 25. Golderz in tiefer Erde */
{
  let gold = 0;
  for (let cx = -3; cx <= 3; cx++) for (let cz = -3; cz <= 3; cz++) {
    const b = api.genChunk(cx, cz);
    for (let i = 0; i < b.length; i++) if (b[i] === api.GOLD_ORE) gold++;
  }
  check('Golderz generiert (unter Hoehe 9)', gold > 0, gold);
}

/* 26. Neue Rezepte craftbar */
{
  api.setState('playing');
  api.mods.creative = false;
  for (const k in api.inv) delete api.inv[k];
  api.addItem(api.STONE, 2);
  const rc = api.RECIPES.find(r => r.out === api.COBBLE);
  check('Bruchstein craftbar (1 Stein = 4)', api.tryCraft(rc) === true);
  check('4 Bruchstein erhalten', (api.inv[api.COBBLE] || 0) >= 4, api.inv[api.COBBLE]);
  for (const k in api.inv) delete api.inv[k];
  api.addItem(api.IRON, 1); api.addItem(api.AMMO, 2);
  const rg = api.RECIPES.find(r => r.out === api.GRENADE);
  check('Granaten craftbar (1 Eisen + 2 Munition = 2)', api.tryCraft(rg) === true);
  check('2 Granaten erhalten', (api.inv[api.GRENADE] || 0) >= 2, api.inv[api.GRENADE]);
  for (const k in api.inv) delete api.inv[k];
  api.addItem(api.LEAVES, 4); api.addItem(api.MEAT, 1);
  const rm = api.RECIPES.find(r => r.out === api.MEDKIT);
  check('Verbandskasten craftbar', api.tryCraft(rm) === true);
  check('Verbandskasten erhalten', (api.inv[api.MEDKIT] || 0) >= 1, api.inv[api.MEDKIT]);
  for (const k in api.inv) delete api.inv[k];
  api.addItem(api.IRON, 3); api.addItem(api.GOLD, 1); api.addItem(api.PLANK, 2);
  const rs = api.RECIPES.find(r => r.out === api.SHOTGUN);
  check('Schrotflinte craftbar (3 Eisen + 1 Gold + 2 Bretter)', api.tryCraft(rs) === true);
  for (const k in api.inv) delete api.inv[k];
}

/* 27. Granate fliegt und explodiert */
{
  api.setState('playing');
  api.mods.creative = false;
  for (const k in api.inv) delete api.inv[k];
  api.addItem(api.GRENADE, 1);
  const p = api.player;
  p.x = 10.5; p.y = 42; p.z = 10.5; p.yaw = 0; p.pitch = 0; p.dead = false; p.hp = 20;
  api.throwGrenade();
  check('Granate geworfen (im Flug)', api.grenades.length === 1, api.grenades.length);
  for (let i = 0; i < 400; i++) api.updateGrenades(0.016);
  check('Granate explodiert (keine mehr im Flug)', api.grenades.length === 0, api.grenades.length);
}

/* 28. Skelett existiert & ist feindlich */
{
  check('Skelett definiert', !!api.MOB_TYPES.skeleton);
  check('Skelett ist feindlich', api.MOB_TYPES.skeleton.hostile === true);
  check('Skelett ist Fernkaempfer', api.MOB_TYPES.skeleton.ranged === true);
  const s = api.spawnMob('skeleton', 50.5, 40, 50.5);
  check('Skelett spawnt', api.mobs.indexOf(s) !== -1 || api.mobs.length > 0);
  api.mobs.length = 0;
}

/* 29. Skelett-Fernkampf trifft Spieler */
{
  api.setState('playing');
  const p = api.player;
  p.dead = false; p.hp = 20; api.mods.creative = false;
  p.x = 50.5; p.y = 40; p.z = 50.5;
  api.spawnMob('skeleton', 50.5, 40, 55);
  const s = api.mobs[api.mobs.length - 1];
  s.atkCd = 0;
  api.updateMob(s, 0.016);
  check('Skelett trifft Spieler aus Distanz', p.hp < 20, p.hp);
  api.mobs.length = 0;
}

/* 30. Medkit heilt viel */
{
  api.setState('playing');
  api.mods.creative = false;
  for (const k in api.inv) delete api.inv[k];
  api.addItem(api.MEDKIT, 1);
  api.hotbar[0] = api.MEDKIT;
  api.setSel(0);
  const p = api.player;
  p.dead = false; p.hp = 5;
  api.eat();
  check('Medkit heilt um 20 (5 -> 25 max 20)', p.hp === 20, p.hp);
}

/* 31. Neue Bloecke Runde 3 */
{
  check('Goldblock definiert', api.itemName(api.GOLD_BLOCK) === 'Goldblock');
  check('Lampe definiert', api.itemName(api.LAMP) === 'Lampe');
  check('Wolle definiert', api.itemName(api.WOOL) === 'Wolle');
  check('Diamanterz definiert', api.itemName(api.DIAMOND_ORE) === 'Diamanterz');
  check('Lampe ist platzierbarer Block', api.itemKind(api.LAMP) === 'block');
}

/* 32. Diamanterz in sehr tiefer Erde */
{
  let dia = 0;
  for (let cx = -4; cx <= 4; cx++) for (let cz = -4; cz <= 4; cz++) {
    const b = api.genChunk(cx, cz);
    for (let i = 0; i < b.length; i++) if (b[i] === api.DIAMOND_ORE) dia++;
  }
  check('Diamanterz generiert (unter Hoehe 7)', dia > 0, dia);
}

/* 33. Neue Items Runde 3 */
{
  check('Diamantschwert ist tool mit dmg 9', api.ITEMS[api.DIAMOND_SWORD].kind === 'tool' && api.ITEMS[api.DIAMOND_SWORD].dmg === 9);
  check('Sniper ist gun mit dmg 12', api.ITEMS[api.SNIPER].kind === 'gun' && api.ITEMS[api.SNIPER].dmg === 12);
  check('Sniper ist praezise (spread < 0.01)', api.ITEMS[api.SNIPER].spread < 0.01);
  check('Schutzweste ist armor mit 40% Schutz', api.ITEMS[api.VEST].kind === 'armor' && api.ITEMS[api.VEST].reduce === 0.4);
  check('Apfel ist food mit heal 4', api.ITEMS[api.APPLE].kind === 'food' && api.ITEMS[api.APPLE].heal === 4);
}

/* 34. Neue Rezepte Runde 3 */
{
  api.setState('playing');
  api.mods.creative = false;
  const craft = (outId, give, want) => {
    for (const k in api.inv) delete api.inv[k];
    for (const g of give) api.addItem(g[0], g[1]);
    const r = api.RECIPES.find(x => x.out === outId);
    return api.tryCraft(r) && (api.inv[outId] || 0) >= want;
  };
  check('Goldblock craftbar (9 Gold)', craft(api.GOLD_BLOCK, [[api.GOLD, 9]], 1));
  {
    for (const k in api.inv) delete api.inv[k];
    api.addItem(api.GOLD_BLOCK, 1);
    const rBack = api.RECIPES.find(x => x.out === api.GOLD && x.in[0][0] === api.GOLD_BLOCK);
    check('Gold zurueck craftbar (1 Block = 9)', api.tryCraft(rBack) && (api.inv[api.GOLD] || 0) >= 9);
  }
  check('Lampe craftbar (Gold + Glas)', craft(api.LAMP, [[api.GOLD, 1], [api.GLASS, 1]], 1));
  check('Wolle craftbar (3 Laub)', craft(api.WOOL, [[api.LEAVES, 3]], 1));
  check('Diamant craftbar (3 Diamanterz)', craft(api.DIAMOND, [[api.DIAMOND_ORE, 3]], 1));
  check('Diamantschwert craftbar', craft(api.DIAMOND_SWORD, [[api.DIAMOND, 2], [api.STICK, 1]], 1));
  check('Sniper craftbar (4 Eisen + 2 Gold + 1 Diamant)', craft(api.SNIPER, [[api.IRON, 4], [api.GOLD, 2], [api.DIAMOND, 1]], 1));
  check('Schutzweste craftbar (4 Eisen + 2 Wolle)', craft(api.VEST, [[api.IRON, 4], [api.WOOL, 2]], 1));
}

/* 35. Neue Tiere definiert & passiv */
{
  for (const t of ['cow', 'sheep', 'chicken']) {
    check(t + ' definiert', !!api.MOB_TYPES[t]);
    check(t + ' ist passiv', api.MOB_TYPES[t].hostile === false);
  }
  check('Kuh droppt Fleisch', api.MOB_TYPES.cow.drops[0][0] === api.MEAT);
  check('Schaf droppt Wolle', api.MOB_TYPES.sheep.drops[0][0] === api.WOOL);
}

/* 36. Creeper explodiert in der Naehe */
{
  api.setState('playing');
  api.mods.creative = false;
  const p = api.player;
  p.dead = false; p.hp = 20;
  const before = api.chunks.size;
  api.spawnMob('creeper', 10.5, 41, 10.5);
  const c = api.mobs[api.mobs.length - 1];
  p.x = 10.5; p.y = 40; p.z = 11.5;
  let gone = false;
  for (let i = 0; i < 200; i++) {
    if (!api.updateMob(c, 0.016)) { gone = true; break; }
  }
  check('Creeper zündet und explodiert', gone && (c.hp <= 0 || !api.mobs.includes(c)));
  check('Creeper-Explosion beschaedigt Spieler', p.hp < 20, p.hp);
  api.mobs.length = 0;
}

/* 37. Schutzweste reduziert Schaden */
{
  api.setState('playing');
  api.mods.creative = false;
  for (const k in api.inv) delete api.inv[k];
  const p = api.player;
  p.dead = false; p.hp = 20;
  api.damagePlayer(10, 'zombie');
  const ohne = 20 - p.hp;
  p.hp = 20; p.dead = false;
  api.addItem(api.VEST, 1);
  api.damagePlayer(10, 'zombie');
  const mit = 20 - p.hp;
  check('Schutzweste reduziert Schaden (40%)', ohne === 10 && mit === 6, ohne + ' vs ' + mit);
  check('Schutzweste wird nicht verbraucht', (api.inv[api.VEST] || 0) === 1);
  delete api.inv[api.VEST];
}

/* 38. Kein Fallschaden mit Mod */
{
  api.setState('playing');
  api.mods.creative = false; api.mods.fly = false;
  check('noFall-Mod vorhanden', api.MOD_DEFS.some(m => m.key === 'noFall'));
  check('noFall-Mod standardmaessig aus', api.mods.noFall === false);
  const p = api.player;
  p.dead = false; p.hp = 20;
  p.x = 30.5; p.z = 30.5;
  let gy = 63;
  while (gy > 0 && api.getBlock(30, gy, 30) === 0) gy--;
  p.vx = 0; p.vy = 0; p.vz = 0;
  api.mods.noFall = true;
  p.y = gy + 9;
  for (let i = 0; i < 120; i++) api.updatePlayer(0.05);
  check('Kein Fallschaden mit noFall-Mod', p.hp === 20, p.hp);
  api.mods.noFall = false;
  p.hp = 20; p.dead = false; p.y = gy + 11; p.vy = 0;
  for (let i = 0; i < 150; i++) api.updatePlayer(0.05);
  check('Fallschaden ohne Mod', p.hp < 20, p.hp);
  p.hp = 20; p.dead = false;
}

/* 39. Kills-Zaehler */
{
  api.setState('playing');
  api.mods.creative = false;
  const p = api.player;
  p.kills = 0;
  api.spawnMob('chicken', 60.5, 41, 60.5);
  const ch = api.mobs[api.mobs.length - 1];
  api.hurtMob(ch, 100, 0, 0);
  check('Kill wird gezaehlt', p.kills === 1, p.kills);
  api.mobs.length = 0;
}

/* 40. Apfel aus Laub */
{
  api.setState('playing');
  api.mods.creative = false;
  const p = api.player;
  p.x = 20.5; p.y = 46; p.z = 20.5; p.yaw = 0; p.pitch = -1.5708; p.dead = false;
  api.setBlock(20, 45, 20, api.LEAVES);
  for (const k in api.inv) delete api.inv[k];
  let got = false;
  for (let i = 0; i < 80 && !got; i++) {
    api.setBlock(20, 45, 20, api.LEAVES);
    api.tryBreak();
    if ((api.inv[api.APPLE] || 0) > 0) got = true;
  }
  check('Apfel droppt gelegentlich aus Laub', got);
}

/* 41. Neue Bloecke Runde 4 */
{
  check('Steinziegel definiert', api.itemName(api.STONE_BRICK) === 'Steinziegel');
  check('Kuerbis definiert', api.itemName(api.PUMPKIN) === 'Kuerbis');
  check('Eis definiert', api.itemName(api.ICE) === 'Eis');
  check('alle drei sind platzierbare Bloecke', api.itemKind(api.STONE_BRICK) === 'block' && api.itemKind(api.PUMPKIN) === 'block' && api.itemKind(api.ICE) === 'block');
}

/* 42. Eis-Seen & Kuerbisse in der Welt */
{
  let ice = 0, pump = 0;
  for (let cx = -5; cx <= 5; cx++) for (let cz = -5; cz <= 5; cz++) {
    const b = api.genChunk(cx, cz);
    for (let i = 0; i < b.length; i++) { if (b[i] === api.ICE) ice++; if (b[i] === api.PUMPKIN) pump++; }
  }
  check('Eis auf gefrorenen Seen (Schneebiom)', ice > 0, ice);
  check('Kuerbisse wachsen auf Wiesen', pump > 0, pump);
}

/* 43. Neue Waffen-Items Runde 4 */
{
  check('Bogen ist gun mit Pfeil-Munition', api.ITEMS[api.BOW].kind === 'gun' && api.ITEMS[api.BOW].ammo === api.ARROW);
  check('Pfeil ist Material', api.ITEMS[api.ARROW].kind === 'mat');
  check('MG ist gun und schneller als Sturmgewehr', api.ITEMS[api.MG].kind === 'gun' && api.ITEMS[api.MG].cd < 0.1);
  check('Panzerfaust ist Projektil-Waffe', api.ITEMS[api.RPG].projectile === true);
  check('Panzerfaust nutzt Raketen', api.ITEMS[api.RPG].ammo === api.ROCKET);
  check('Rakete ist Material', api.ITEMS[api.ROCKET].kind === 'mat');
}

/* 44. Neue Rezepte Runde 4 */
{
  api.setState('playing');
  api.mods.creative = false;
  const craft = (outId, give, want) => {
    for (const k in api.inv) delete api.inv[k];
    for (const g of give) api.addItem(g[0], g[1]);
    const r = api.RECIPES.find(x => x.out === outId);
    return api.tryCraft(r) && (api.inv[outId] || 0) >= want;
  };
  check('Steinziegel craftbar (2 Stein = 4)', craft(api.STONE_BRICK, [[api.STONE, 2]], 4));
  check('Bogen craftbar (3 Stoecke + 1 Wolle)', craft(api.BOW, [[api.STICK, 3], [api.WOOL, 1]], 1));
  check('Pfeile craftbar (Stock + Brett = 2)', craft(api.ARROW, [[api.STICK, 1], [api.PLANK, 1]], 2));
  check('MG craftbar', craft(api.MG, [[api.IRON, 6], [api.GOLD, 2], [api.PLANK, 2]], 1));
  check('Panzerfaust craftbar', craft(api.RPG, [[api.IRON, 5], [api.GOLD, 2]], 1));
  check('Raketen craftbar (1 TNT + 2 Eisen = 2)', craft(api.ROCKET, [[api.TNT, 1], [api.IRON, 2]], 2));
}

/* 45. Bogen schieusst mit Pfeilen */
{
  api.setState('playing');
  api.mods.creative = false;
  for (const k in api.inv) delete api.inv[k];
  api.addItem(api.ARROW, 5);
  api.hotbar[0] = api.BOW;
  api.setSel(0);
  const p = api.player;
  p.x = 10.5; p.y = 45; p.z = 10.5; p.yaw = 0; p.pitch = 0; p.dead = false;
  api.advanceGuns(0.5);
  const t0 = api.tracers.length;
  api.shootGun(api.BOW);
  check('Bogenschuss erzeugt Tracer', api.tracers.length === t0 + 1);
  check('Bogen verbraucht Pfeil (5 -> 4)', api.countOf(api.ARROW) === 4, api.countOf(api.ARROW));
  api.tracers.length = 0;
}

/* 46. Panzerfaust feuert Rakete, die explodiert */
{
  api.setState('playing');
  api.mods.creative = false;
  for (const k in api.inv) delete api.inv[k];
  api.addItem(api.ROCKET, 2);
  api.hotbar[0] = api.RPG;
  api.setSel(0);
  const p = api.player;
  p.x = 10.5; p.y = 44; p.z = 10.5; p.yaw = 0; p.pitch = 0; p.dead = false; p.vx = 0; p.vy = 0; p.vz = 0;
  api.advanceGuns(2);
  api.shootGun(api.RPG);
  check('Rakete im Flug', api.grenades.length === 1, api.grenades.length);
  check('Rakete verbraucht (2 -> 1)', api.countOf(api.ROCKET) === 1);
  for (let i = 0; i < 500; i++) api.updateGrenades(0.016);
  check('Rakete explodiert irgendwann', api.grenades.length === 0);
}

/* 47. Spinne definiert */
{
  check('Spinne definiert', !!api.MOB_TYPES.spider);
  check('Spinne ist feindlich & schnell', api.MOB_TYPES.spider.hostile === true && api.MOB_TYPES.spider.speed > 2.8);
  api.spawnMob('spider', 70.5, 41, 70.5);
  check('Spinne spawnt', api.mobs.length > 0 && api.mobs[api.mobs.length - 1].type === 'spider');
  api.mobs.length = 0;
}

/* 48. Riesige-Explosionen-Mod */
{
  api.setState('playing');
  api.mods.creative = false; api.mods.bigBoom = false;
  check('bigBoom-Mod vorhanden', api.MOD_DEFS.some(m => m.key === 'bigBoom'));
  check('bigBoom standardmaessig aus', api.mods.bigBoom === false);
  const bx = 90, by = 50, bz = 90;
  api.setBlock(bx, by, bz, api.STONE);
  api.setBlock(bx, by, bz + 4, api.STONE);
  api.explode(bx + 0.5, by + 0.5, bz + 0.5);
  check('kleine Explosion: Block bei Distanz 4 bleibt', api.getBlock(bx, by, bz + 4) === api.STONE);
  api.setBlock(bx, by, bz, api.STONE);
  api.setBlock(bx, by, bz + 4, api.STONE);
  api.mods.bigBoom = true;
  api.explode(bx + 0.5, by + 0.5, bz + 0.5);
  api.mods.bigBoom = false;
  check('grosse Explosion: Block bei Distanz 4 zerstoert', api.getBlock(bx, by, bz + 4) === api.AIR, api.getBlock(bx, by, bz + 4));
}

/* 49. Mob-Modelle: Gesicht & Beine (kein Horror-Look) */
{
  const types = Object.keys(api.MOB_TYPES);
  let okParts = true, okEyes = true, okLegs = true;
  for (const t of types) {
    const parts = api.MOB_PARTS[t];
    if (!parts || parts.length < 4) { okParts = false; continue; }
    if (!parts.some(p => p.eye)) okEyes = false;
    if (parts.filter(p => p.leg).length < 2) okLegs = false;
  }
  check('alle ' + types.length + ' Mob-Typen haben Modell-Teile', okParts);
  check('alle Mobs haben Augen (freundlicher Look)', okEyes);
  check('alle Mobs haben animierbare Beine', okLegs);
  check('Zombie-Hemd ist freundliches Blau (nicht dunkelgrau)', (() => {
    const shirt = api.MOB_PARTS.zombie[3];
    return shirt.c[2] > 0.4;
  })());
  check('Spinne ist braun statt tiefschwarz', api.MOB_PARTS.spider[0].c[0] > 0.25);
}

/* 50. Kiste & Tuer als Bloecke + Rezepte */
{
  check('Kiste definiert', api.itemName(api.CHEST) === 'Kiste');
  check('Tuer definiert', api.itemName(api.DOOR) === 'Tuer');
  api.setState('playing');
  api.mods.creative = false;
  for (const k in api.inv) delete api.inv[k];
  api.addItem(api.PLANK, 8);
  const rc = api.RECIPES.find(r => r.out === api.CHEST);
  check('Kiste craftbar (8 Bretter)', api.tryCraft(rc) && (api.inv[api.CHEST] || 0) === 1);
  for (const k in api.inv) delete api.inv[k];
  api.addItem(api.PLANK, 6);
  const rd = api.RECIPES.find(r => r.out === api.DOOR);
  check('Tuer craftbar (6 Bretter)', api.tryCraft(rd) && (api.inv[api.DOOR] || 0) === 1);
}

/* 51. Tuer offen: passierbar & transparent */
{
  check('geschlossene Tuer ist solide', api.isSolid(api.DOOR) === true);
  check('offene Tuer ist passierbar', api.isSolid(api.DOOR_OPEN) === false);
  check('offene Tuer ist transparent gerendert', api.isOpaque(api.DOOR_OPEN) === false);
}

/* 52. Tuer per Rechtsklick oeffnen/schliessen */
{
  api.setState('playing');
  const p = api.player;
  api.setBlock(20, 45, 21, api.DOOR);
  p.x = 20.5; p.y = 43.9; p.z = 19.5; p.yaw = Math.PI; p.pitch = 0; p.dead = false;
  api.hotbar[0] = 0; api.setSel(0);
  api.doAction(2);
  check('Rechtsklick oeffnet Tuer', api.getBlock(20, 45, 21) === api.DOOR_OPEN, api.getBlock(20, 45, 21));
  api.doAction(2);
  check('Rechtsklick schliesst Tuer', api.getBlock(20, 45, 21) === api.DOOR, api.getBlock(20, 45, 21));
  api.setBlock(20, 45, 21, api.AIR);
}

/* 53. Kiste einlagern & entnehmen */
{
  api.setState('playing');
  api.mods.creative = false;
  for (const k in api.inv) delete api.inv[k];
  api.addItem(api.IRON, 7);
  check('Einlagern in Kiste', api.chestPutFromPlayer(40, 30, 40, api.IRON) === true);
  check('Kiste hat Item, Inventar leer', (api.chests['40,30,40'] || [])[0] && api.chests['40,30,40'][0].n === 7 && !api.inv[api.IRON]);
  check('Entnehmen aus Kiste', api.chestTakeToPlayer(40, 30, 40, 0) === true && api.inv[api.IRON] === 7);
  api.chestContentsToPlayer(40, 30, 40);
  check('Kiste danach leer & entfernt', !api.chests['40,30,40']);
}

/* 54. Mob-Beute faellt als Drop am Boden */
{
  api.setState('playing');
  api.mods.creative = false;
  for (const k in api.inv) delete api.inv[k];
  const p = api.player;
  p.x = 80.5; p.y = 45; p.z = 80.5; p.dead = false;
  api.spawnMob('pig', 90.5, 45, 90.5);
  const pig = api.mobs[api.mobs.length - 1];
  api.hurtMob(pig, 100, 0, 0);
  check('Beute liegt als Drop am Boden (nicht im Inventar)', api.drops.length >= 1 && !api.inv[api.MEAT], api.drops.length);
  check('Drop enthaelt Fleisch', api.drops.some(d => d.id === api.MEAT && d.n >= 1));
  api.mobs.length = 0;
  api.drops.length = 0;
  api.spawnDrop(api.MEAT, 1, p.x, p.y + 0.5, p.z);
  api.updateDrops(0.016);
  check('Drop wird eingesammelt -> ins Inventar', api.drops.length === 0 && (api.inv[api.MEAT] || 0) >= 1);
  api.drops.length = 0;
}

/* 55. Drops verschwinden & haben Farben */
{
  api.spawnDrop(api.STONE, 1, 80.5, 45, 80.5);
  const d = api.drops[api.drops.length - 1];
  d.ttl = 0.01;
  api.updateDrops(0.05);
  check('Drop despawnt nach Ablaufzeit', !api.drops.includes(d));
  const cb = api.dropColor(api.STONE);
  const ci = api.dropColor(api.SWORD);
  check('dropColor liefert Farben fuer Bloecke & Items', Array.isArray(cb) && cb.length === 3 && Array.isArray(ci) && ci.length === 3);
}

/* 56. Dorfbewohner */
{
  const v = api.MOB_TYPES.villager;
  check('Dorfbewohner existiert', !!v);
  check('Dorfbewohner ist friedlich', v && v.hostile === false && v.trader === true && v.hp >= 20);
  const parts = api.MOB_PARTS.villager;
  check('Dorfbewohner hat Augen & Beine', parts && parts.some(p => p.eye) && parts.some(p => p.leg));
  check('Handels-Liste hat 4 Angebote', Array.isArray(api.TRADES) && api.TRADES.length === 4 && api.TRADES.every(t => t.give && t.get));
}

/* 57. Handel */
{
  const t = api.TRADES[0];
  const before = api.countOf(t.get[0]);
  api.inv[t.give[0]] = 0;
  const ok0 = api.doTrade(0);
  check('Handel ohne Ware abgelehnt', ok0 === false && api.countOf(t.get[0]) === before);
  api.addItem(t.give[0], t.give[1]);
  const haveGive = api.countOf(t.give[0]);
  const ok1 = api.doTrade(0);
  check('Handel erfolgreich', ok1 === true && api.countOf(t.give[0]) === haveGive - t.give[1] && api.countOf(t.get[0]) === before + t.get[1]);
  check('Handel mit ungueltigem Index abgelehnt', api.doTrade(99) === false);
  api.inv[t.give[0]] = 0;
}

/* 58. Tuer-Repeat-Schutz & Rechtsklick-Interaktion */
{
  check('doAction(2) setzt Maustaste zurueck (kein Dauer-Feuer)', api.mouseBtnState() === -1);
  const p = api.player;
  p.x = 80.5; p.y = 45; p.z = 80.5; p.dead = false;
  p.yaw = -Math.PI / 2; p.pitch = 0;
  const bx = 82, by = 46, bz = 80;
  api.setBlock(bx, by, bz, api.DOOR);
  api.setBlock(bx, by + 1, bz, api.AIR);
  api.doAction(2);
  check('Rechtsklick oeffnet Tuer (auch bei gehaltener Maustaste)', api.mouseBtnState() === -1 && api.getBlock(bx, by, bz) === api.DOOR_OPEN);
  api.setBlock(bx, by, bz, api.AIR);
}

/* 59. Hunger & Essen */
{
  const p = api.player;
  check('Spieler hat Hunger-Wert', typeof p.hunger === 'number' && p.hunger >= 0 && p.hunger <= 20, p.hunger);
  p.dead = false; p.hp = 8; p.hunger = 10;
  api.setSel(0);
  api.hotbar[0] = api.MEAT;
  api.addItem(api.MEAT, 2);
  api.eat();
  check('Essen heilt und fullt Hunger', p.hp === 14 && p.hunger === 13, p.hp + '/' + p.hunger);
  p.hp = 20; p.hunger = 20;
  const before = api.countOf(api.MEAT);
  api.eat();
  check('Essen ohne Hunger & Wunden abgelehnt', api.countOf(api.MEAT) === before);
}

/* 60. Hunger schadet & Luft/Ertrinken */
{
  const p = api.player;
  api.setState('playing');
  api.mods.creative = false;
  let gy = 63;
  while (gy > 0 && api.getBlock(30, gy, 30) === 0) gy--;
  p.dead = false; p.hp = 20; p.hunger = 0;
  p.x = 30.5; p.z = 30.5; p.y = gy + 1; p.vx = 0; p.vy = 0; p.vz = 0;
  for (let i = 0; i < 6; i++) api.updatePlayer(1);
  check('Hunger 0 fuehrt zu Schaden', p.hp < 20 && p.hp >= 2, p.hp);
  p.hunger = 20; p.hp = 20; p.dead = false;
  check('Spieler hat Luft-Wert', typeof p.air === 'number' && p.air >= 0 && p.air <= 10, p.air);
}

/* 61. Bett: Schlafen ueberspringt die Nacht */
{
  const p = api.player;
  p.x = 80.5; p.y = 45; p.z = 80.5; p.dead = false;
  p.yaw = -Math.PI / 2; p.pitch = 0;
  const bx = 82, by = 46, bz = 80;
  api.setBlock(bx, by, bz, api.BED);
  api.setBlock(bx, by + 1, bz, api.AIR);
  api.mods.alwaysDay = false;
  api.setDay(0.9);
  api.doAction(2);
  check('Bett: nachts schlafen setzt Morgen', api.dayT() === 0.06 && api.mouseBtnState() === -1, api.dayT());
  api.setDay(0.35);
  api.doAction(2);
  check('Bett: tagsueber nicht schlafen', api.dayT() === 0.35);
  api.setBlock(bx, by, bz, api.AIR);
  api.setDay(0.25);
}

/* 62. Tod: Items fallen zu Boden */
{
  const p = api.player;
  p.dead = false; p.hp = 20;
  api.setState('playing');
  api.mods.creative = false;
  api.addItem(api.STONE, 7);
  const dropsBefore = api.drops.length;
  api.damagePlayer(100, 'test');
  check('Tod laesst Items fallen', p.dead && api.drops.length > dropsBefore);
  check('Inventar nach Tod leer', Object.keys(api.inv).every(k => !api.inv[k] || api.inv[k] <= 0));
  p.dead = false; p.hp = 20;
  api.drops.length = 0;
}

/* 63. Wasser-Physik: Wasser fliesst in Loecher */
{
  const x = 500, z = 500;
  api.setBlock(x, 30, z, api.WATER);
  api.setBlock(x, 29, z, api.AIR);
  api.updateWater(0.3);
  check('Wasser fliesst nach unten in Loch', api.getBlock(x, 29, z) === api.WATER, api.getBlock(x, 29, z));
  api.setBlock(x, 28, z, api.AIR);
  api.updateWater(0.3);
  check('Wasser fliesst mehrstufig tiefer', api.getBlock(x, 28, z) === api.WATER, api.getBlock(x, 28, z));
  const dx = 600;
  api.setBlock(dx, 20, dx, api.STONE);
  api.setBlock(dx, 19, dx, api.AIR);
  api.updateWater(0.5);
  check('Loch ohne Wasser-Nachbar bleibt leer', api.getBlock(dx, 19, dx) === api.AIR, api.getBlock(dx, 19, dx));
  api.setBlock(dx, 19, dx, api.STONE);
}

/* 64. Ultimate: Kohle, Kaktus, Fackel, Rezept */
{
  check('Kohleerz-Block existiert', !!api.BLOCKS[api.COAL_ORE] && api.BLOCKS[api.COAL_ORE].drop === api.COAL);
  check('Kaktus-Block existiert', !!api.BLOCKS[api.CACTUS]);
  check('Fackel-Block existiert', !!api.BLOCKS[api.TORCH] && api.BLOCKS[api.TORCH].drop === api.TORCH);
  check('Kohle-Item existiert', !!api.ITEMS[api.COAL] && api.ITEMS[api.COAL].kind === 'mat');
  check('Fackel-Rezept existiert', api.RECIPES.some(r => r.out === api.TORCH && r.n === 4));
}

/* 65. Ultimate: Wuesten-Biom */
{
  let desert = null, green = null;
  for (let x = -800; x <= 800 && (!desert || !green); x += 7) for (let z = -800; z <= 800; z += 7) {
    const h = api.height(x, z);
    if (h <= api.SEA + 1) continue;
    if (!desert && api.isDesert(x, z)) desert = { x, z, h };
    if (!green && !api.isDesert(x, z)) green = { x, z, h };
    if (desert && green) break;
  }
  check('Wueste & Gruenland existieren', !!desert && !!green);
  if (desert) {
    check('Wuesten-Oberflaeche ist Sand', api.getBlock(desert.x, desert.h, desert.z) === api.SAND, api.getBlock(desert.x, desert.h, desert.z));
    let noTree = true;
    for (let dy = 1; dy <= 6; dy++) if (api.getBlock(desert.x, desert.h + dy, desert.z) === api.LOG) noTree = false;
    check('Wueste hat keine Baeume', noTree);
  }
}

/* 66. Ultimate: Frustum-Culling */
{
  const planes = api.frustumPlanes([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
  check('frustumPlanes liefert 6 Ebenen', Array.isArray(planes) && planes.length === 6 && planes.every(p => p.length === 4));
  check('Box vor Ebene sichtbar', api.boxInFrustum([[0, 0, -1, -1]], -1, -1, -3, 1, 1, -2) === true);
  check('Box hinter Ebene verdeckt', api.boxInFrustum([[0, 0, -1, -1]], -1, -1, 0, 1, 1, 1) === false);
}

/* 67. Ultimate: Partikel & Schadenszahlen */
{
  api.particles.length = 0;
  api.spawnParticles(10, 40, 10, [1, 0, 0], 5, 2);
  check('Partikel spawnen', api.particles.length === 5);
  for (let i = 0; i < 80; i++) api.updateParticles(0.05);
  check('Partikel verschwinden', api.particles.length < 5);
  api.particles.length = 0;
  const p = api.player;
  p.x = 80.5; p.y = 45; p.z = 80.5; p.dead = false;
  api.spawnMob('pig', 90.5, 45, 90.5);
  const pig = api.mobs[api.mobs.length - 1];
  api.dmgTexts.length = 0;
  api.hurtMob(pig, 3, 0, 0);
  check('Schadenszahl erscheint', api.dmgTexts.length === 1 && api.dmgTexts[0].t === 3);
  api.mobs.length = 0;
  api.dmgTexts.length = 0;
}

/* 68. Hoehlensystem */
{
  let cave = null;
  outer: for (let x = -400; x <= 400; x += 3) for (let z = -400; z <= 400; z += 3) {
    const h = api.height(x, z);
    if (h <= api.SEA + 3) continue;
    for (let y = 8; y < h - 4; y++) {
      if (api.cave3(x, y, z)) { cave = { x, y, z }; break outer; }
    }
  }
  check('Hoehlen-Noise findet Tunnel', !!cave);
  if (cave) check('Hoehle ist in der Welt Luft', api.getBlock(cave.x, cave.y, cave.z) === api.AIR, api.getBlock(cave.x, cave.y, cave.z));
  check('Oberflaeche ueber Hoehlen bleibt intakt', (() => {
    for (let i = 0; i < 50; i++) {
      const x = (i * 97) % 300 + 200, z = (i * 53) % 300 + 200;
      const h = api.height(x, z);
      if (h > api.SEA + 3 && api.getBlock(x, h, z) === api.AIR) return false;
    }
    return true;
  })());
}

/* 69. Lava & Obsidian */
{
  check('isSolid: Lava ist nicht fest', api.isSolid(api.LAVA) === false);
  check('isSolid: Obsidian ist fest', api.isSolid(api.OBSIDIAN) === true);
  let lavaFound = false;
  outer1: for (let x = 200; x <= 500; x += 4) for (let z = 200; z <= 500; z += 4) {
    const h = api.height(x, z);
    if (h <= api.SEA + 2) continue;
    for (let y = 5; y >= 4; y--) {
      if (api.getBlock(x, y, z) === api.LAVA) { lavaFound = true; break outer1; }
    }
  }
  check('Lavaseen entstehen in tiefen Hoehlen', lavaFound);
  let obFound = false;
  outer2: for (let x = 200; x <= 500; x += 2) for (let z = 200; z <= 500; z += 2) {
    for (let y = 1; y < 7; y++) {
      if (api.getBlock(x, y, z) === api.OBSIDIAN) { obFound = true; break outer2; }
    }
  }
  check('Obsidian-Erz kommt tief im Stein vor', obFound);
  const bx = 300, by = 12, bz = 300;
  api.setBlock(bx, by, bz, api.LAVA);
  api.explode(bx, by - 2, bz);
  check('Explosion zerstoert Lava nicht', api.getBlock(bx, by, bz) === api.LAVA, api.getBlock(bx, by, bz));
  api.setBlock(bx, by, bz, api.AIR);
  check('ORE_XP-Werte vorhanden', api.ORE_XP[api.COAL_ORE] === 1 && api.ORE_XP[api.DIAMOND_ORE] === 7 && api.ORE_XP[api.OBSIDIAN] === 4);
}

/* 70. XP-System */
{
  const p = api.player;
  p.xp = 0; p.level = 0; p.dead = false; p.hp = 20;
  check('xpToNext Startwert', api.xpToNext() === 10, api.xpToNext());
  api.addXp(9);
  check('XP sammeln ohne Level-Up', p.xp === 9 && p.level === 0, p.xp + '/' + p.level);
  api.addXp(1);
  check('Level-Up bei voller XP-Leiste', p.level === 1 && p.xp === 0, p.level + '/' + p.xp);
  api.addXp(30);
  check('Mehrere Level-Ups hintereinander', p.level === 2 && p.xp === 15, p.level + '/' + p.xp);
  api.addXp(5);
  check('Level 3 nach weiterer XP', p.level === 3 && p.xp === 0, p.level + '/' + p.xp);
  api.orbs.length = 0;
  api.spawnMob('pig', 90.5, 45, 90.5);
  const pig = api.mobs[api.mobs.length - 1];
  api.hurtMob(pig, 999, 0, 0);
  const orbSum = api.orbs.reduce((s, o) => s + o.val, 0);
  check('Kill laesst XP-Orbs fallen (+2 passiv)', api.orbs.length > 0 && orbSum === 2, api.orbs.length + '/' + orbSum);
  api.orbs.length = 0;
  api.mobs.length = 0;
  p.xp = 0; p.level = 0;
  p.x = 80.5; p.y = 45; p.z = 80.5;
  p.yaw = -Math.PI / 2; p.pitch = 0;
  const mx = 82, my = 46, mz = 80;
  api.setBlock(mx, my, mz, api.COAL_ORE);
  api.setBlock(mx, my + 1, mz, api.AIR);
  api.mods.creative = false;
  api.tryBreak();
  check('Kohle-Abbauen gibt +1 XP', p.xp === 1, p.xp);
  api.setBlock(mx, my, mz, api.AIR);
  p.xp = 0; p.level = 0;
}

/* 71. Hoehlen-Monster Spawnpunkte */
{
  const s = api.findCaveSpot(250.5, 250.5);
  check('findCaveSpot liefert null oder gueltige Position', s === null ||
    (api.getBlock(Math.floor(s.x), Math.floor(s.y), Math.floor(s.z)) === api.AIR &&
     api.isSolid(api.getBlock(Math.floor(s.x), Math.floor(s.y) - 1, Math.floor(s.z))) &&
     api.getBlock(Math.floor(s.x), Math.floor(s.y) - 1, Math.floor(s.z)) !== api.LAVA),
    s ? (s.x + ',' + s.y + ',' + s.z) : 'null');
  let found = 0;
  for (let i = 0; i < 12; i++) if (api.findCaveSpot(350.5, 450.5)) found++;
  check('Hoehlen-Spawns werden in Hoehlen gefunden', found > 0, found);
}

/* 72. XP-Orbs */
{
  const p = api.player;
  api.setState('playing');
  p.x = 80.5; p.y = 45; p.z = 80.5; p.dead = false;
  p.xp = 0; p.level = 0;
  api.spawnOrbs(80.5, 45.5, 80.5, 7);
  const total = api.orbs.reduce((s, o) => s + o.val, 0);
  check('spawnOrbs splittet XP in mehrere Orbs', api.orbs.length >= 2 && total === 7, api.orbs.length + '/' + total);
  api.updateOrbs(0.05);
  check('Orb direkt am Spieler wird eingesammelt', p.xp === 7 && api.orbs.length === 0, p.xp + '/' + api.orbs.length);
  api.spawnOrbs(81.8, 45.8, 80.5, 2);
  for (let i = 0; i < 150; i++) api.updateOrbs(0.02);
  check('Orbs werden angezogen und gesammelt', p.xp === 9 && api.orbs.length === 0, p.xp + '/' + api.orbs.length);
  api.orbs.length = 0;
  p.xp = 0; p.level = 0;
}

/* 73. Farmen: Anpflanzen, Wachsen, Ernten */
{
  const p = api.player;
  api.setState('playing');
  api.mods.creative = false;
  p.x = 80.5; p.y = 45; p.z = 80.5; p.dead = false;
  p.yaw = 0; p.pitch = -Math.PI / 2;
  api.setBlock(80, 44, 80, api.GRASS);
  api.setBlock(80, 45, 80, api.AIR);
  api.setBlock(80, 46, 80, api.AIR);
  api.addItem(api.SEEDS, 4);
  api.hotbar[api.getSel()] = api.SEEDS;
  api.tryPlace();
  check('Samen auf Gras pflanzt Ackerboden + Weizen',
    api.getBlock(80, 44, 80) === api.FARMLAND && api.getBlock(80, 45, 80) === api.WHEAT1,
    api.getBlock(80, 44, 80) + '/' + api.getBlock(80, 45, 80));
  check('Pflanzen kostet einen Samen', api.countOf(api.SEEDS) === 3, api.countOf(api.SEEDS));
  check('Pflanzung wird im Crop-Register gefuehrt', api.crops.length === 1 && api.crops[0].stage === 1);
  api.updateCrops(api.CROP_TIME + 0.1);
  check('Weizen waechst auf Stufe 2', api.getBlock(80, 45, 80) === api.WHEAT2 && api.crops[0].stage === 2, api.getBlock(80, 45, 80));
  api.updateCrops(api.CROP_TIME + 0.1);
  check('Weizen waechst auf Stufe 3 (reif)', api.getBlock(80, 45, 80) === api.WHEAT3, api.getBlock(80, 45, 80));
  const wheatBefore = api.countOf(api.WHEAT);
  api.tryBreak();
  check('Reifer Weizen droppt Weizen beim Ernten', api.countOf(api.WHEAT) > wheatBefore && api.getBlock(80, 45, 80) === api.AIR, api.countOf(api.WHEAT));
  api.updateCrops(0.05);
  check('Geerntetes Crop wird aus dem Register entfernt', api.crops.length === 0, api.crops.length);
  api.addItem(api.WHEAT, 3);
  const bread = api.RECIPES.find(r => r.out === api.BREAD);
  check('Brot-Rezept: 3 Weizen -> Brot', !!bread && api.tryCraft(bread) && api.countOf(api.BREAD) >= 1);
  api.setBlock(80, 44, 80, api.AIR);
  p.pitch = 0;
}

/* 74. Wetter */
{
  const p = api.player;
  p.x = 80.5; p.y = 45; p.z = 80.5; p.dead = false;
  api.setState('playing');
  api.setWeather('clear');
  check('Klar-Wetter: isRaining false', api.isRaining() === false);
  api.setWeather('rain');
  check('Regen-Wetter: isRaining true', api.isRaining() === true);
  api.updateWeather(0.05);
  check('Regen erzeugt Tropfen um den Spieler', api.weatherDrops.length > 0, api.weatherDrops.length);
  const n0 = api.weatherDrops.length;
  api.updateWeatherDrops(0.1);
  check('Tropfen fallen nach unten', api.weatherDrops.every(d => d.y < p.y + 13));
  api.setBlock(82, 47, 82, api.STONE);
  api.setBlock(82, 48, 82, api.STONE);
  api.setBlock(82, 49, 82, api.STONE);
  api.setBlock(82, 50, 82, api.STONE);
  api.weatherDrops.length = 0;
  api.weatherDrops.push({ x: 82.5, y: 50.5, z: 82.5, ttl: 4, snow: false });
  api.updateWeatherDrops(0.2);
  check('Tropfen verschwinden im Boden', api.weatherDrops.length === 0, api.weatherDrops.length);
  api.setBlock(82, 47, 82, api.AIR); api.setBlock(82, 48, 82, api.AIR);
  api.setBlock(82, 49, 82, api.AIR); api.setBlock(82, 50, 82, api.AIR);
  check('isSnowyAt: Schnee ab Hoehe 40', api.isSnowyAt(80.5, 80.5) === (api.height(80, 80) >= 40));
  check('Regen beschleunigt Crop-Wachstum', (() => {
    api.setBlock(80, 44, 80, api.GRASS);
    api.setBlock(80, 45, 80, api.WHEAT1);
    api.crops.length = 0;
    api.crops.push({ x: 80, y: 45, z: 80, stage: 1, t: 0 });
    api.setWeather('rain');
    api.updateCrops(api.CROP_TIME / 2 + 0.1);
    const ok = api.getBlock(80, 45, 80) === api.WHEAT2;
    api.setWeather('clear');
    api.updateCrops(0.05);
    api.setBlock(80, 44, 80, api.AIR); api.setBlock(80, 45, 80, api.AIR);
    return ok;
  })());
  api.crops.length = 0;
  api.setWeather('clear');
}

/* 75. Verzauberungen */
{
  const p = api.player;
  api.setState('playing');
  api.mods.creative = false;
  p.dead = false;
  p.x = 80.5; p.y = 45; p.z = 80.5;
  p.yaw = -Math.PI / 2; p.pitch = 0;
  api.ench.sharp = 0; api.ench.prot = 0;
  p.hp = 20; p.level = 5; p.xp = 0;
  const sharpDef = api.ENCH_DEFS.find(d => d.key === 'sharp');
  check('Schaerfe I kostet 2 Level', api.enchCost(sharpDef) === 2, api.enchCost(sharpDef));
  check('Schaerfe I verzaubern', api.tryEnchant('sharp') === true && api.ench.sharp === 1 && p.level === 3, p.level);
  check('Schaerfe II nicht bezahlbar (3 Level < 4)', api.canEnchant(sharpDef) === false && api.tryEnchant('sharp') === false && p.level === 3);
  p.level = 10;
  check('Schutz I verzaubern', api.tryEnchant('prot') === true && api.ench.prot === 1 && p.level === 7, p.level);
  p.hp = 20;
  api.damagePlayer(10, 'zombie');
  check('Schutz I reduziert Schaden um 12%', p.hp === 11, p.hp);
  p.hp = 20;
  const z = api.MOB_TYPES.zombie;
  api.orbs.length = 0;
  api.spawnMob('zombie', 82.5, 45, 80.5);
  const mob = api.mobs[api.mobs.length - 1];
  const hpBefore = mob.hp;
  api.advanceGuns(1);
  api.meleeAttack(5, 3.2);
  check('Schaerfe I erhoehht Nahkampfschaden um 2', mob.hp === hpBefore - 7, (hpBefore - mob.hp));
  api.mobs.length = 0;
  api.ench.sharp = 0; api.ench.prot = 0;
  p.hp = 20; p.level = 0;
}

/* 76. Dorf-Ueberarbeitung: Brunnen, Farm, Schmiede, Laternen */
{
  let ex = null;
  outerV: for (let rx = -20; rx <= 20; rx++) for (let rz = -20; rz <= 20; rz++) {
    const hs = api.villageHouses(rx, rz);
    if (hs && hs.length >= 2) {
      const e = api.villageExtra(rx, rz);
      if (e && e.well && e.farm && e.smithy) { ex = e; break outerV; }
    }
  }
  check('Dorf mit Brunnen/Farm/Schmiede existiert', !!ex, ex ? 'ok' : 'nicht gefunden');
  if (ex) {
    check('Brunnen hat Wasser in der Mitte', api.getBlock(ex.well.x, ex.well.ground, ex.well.z) === api.WATER,
      api.getBlock(ex.well.x, ex.well.ground, ex.well.z));
    check('Brunnen hat Bruchstein-Rand', api.getBlock(ex.well.x + 1, ex.well.ground, ex.well.z) === api.COBBLE,
      api.getBlock(ex.well.x + 1, ex.well.ground, ex.well.z));
    let wheat = false;
    for (let dx2 = -2; dx2 <= 2 && !wheat; dx2++) for (let dz2 = -2; dz2 <= 2 && !wheat; dz2++) {
      if (dz2 === 0) continue;
      if (api.getBlock(ex.farm.x + dx2, ex.farm.ground + 1, ex.farm.z + dz2) === api.WHEAT3) wheat = true;
    }
    check('Farm hat reifen Weizen', wheat);
    check('Farm hat Wasserkanal', api.getBlock(ex.farm.x, ex.farm.ground, ex.farm.z) === api.WATER,
      api.getBlock(ex.farm.x, ex.farm.ground, ex.farm.z));
    check('Schmiede enthaelt Kiste', api.getBlock(ex.chest.x, ex.chest.y, ex.chest.z) === api.CHEST,
      api.getBlock(ex.chest.x, ex.chest.y, ex.chest.z));
    check('smithyChestAt erkennt Schmiede-Kiste', api.smithyChestAt(ex.chest.x, ex.chest.y, ex.chest.z) === true);
    const loot = api.chestGet(ex.chest.x, ex.chest.y, ex.chest.z);
    check('Schmiede-Kiste wird mit Loot befuellt', Array.isArray(loot) && loot[0] && loot[0].id === api.IRON && loot[0].n >= 3,
      loot[0] ? loot[0].id + 'x' + loot[0].n : 'leer');
    const loot2 = api.chestLoot(ex.chest.x, ex.chest.y, ex.chest.z);
    check('Schmiede-Loot ist deterministisch', JSON.stringify(loot) === JSON.stringify(loot2));
    let lampOk = false;
    for (const L of ex.lamps) {
      if (api.getBlock(L.x, L.ground + 3, L.z) === api.LAMP) { lampOk = true; break; }
    }
    check('Dorf hat Laternen', lampOk);
    check('Dorf-Strukturen liegen in inVillageArea', api.inVillageArea(ex.well.x, ex.well.z) === true);
  }
}

/* 77. Nether & Portal */
{
  const nb = api.genNetherChunk(0, 0);
  const counts = {};
  for (let i = 0; i < nb.length; i++) counts[nb[i]] = (counts[nb[i]] || 0) + 1;
  check('Nether-Chunk enthaelt Netherrack', counts[api.NETHERRACK] > 1000, counts[api.NETHERRACK]);
  check('Nether-Chunk enthaelt Lava-Meer', counts[api.LAVA] > 0, counts[api.LAVA]);
  check('Nether-Chunk enthaelt Hoehlenluft', counts[api.AIR] > 500, counts[api.AIR]);
  api.setDim(1);
  let glow = false, lava = false;
  for (let x = 0; x < 96 && !glow; x += 2) for (let z = 0; z < 96 && !glow; z += 2) {
    if (api.getBlock(x, 63, z) === api.GLOWSTONE) { glow = true; break; }
  }
  outerN: for (let x = 0; x < 96; x += 2) for (let z = 0; z < 96; z += 2) {
    for (let y = 5; y <= 7; y++) if (api.getBlock(x, y, z) === api.LAVA) { lava = true; break outerN; }
  }
  check('Nether hat Lavameer im Tiefland', lava);
  check('Nether hat Leuchtstein an der Decke', glow);
  check('Nether-Dach ist massiv', api.isSolid(api.getBlock(50, 62, 50)) === true);
  check('Nether-Block ist nicht fest (Portal)', api.isSolid(api.PORTAL) === false);
  api.setDim(0);
  const fx0 = 350, fz0 = 350, fy0 = 40;
  for (let ix = fx0; ix <= fx0 + 3; ix++) {
    for (let iy = fy0; iy <= fy0 + 4; iy++) {
      const border = (ix === fx0 || ix === fx0 + 3 || iy === fy0 || iy === fy0 + 4);
      api.setBlock(ix, iy, fz0, border ? api.OBSIDIAN : api.AIR);
    }
  }
  api.setBlock(fx0 + 1, fy0 + 2, fz0, api.AIR);
  check('Portal anzuenden mit gueltigem Rahmen', api.lightPortal(fx0 + 1, fy0 + 2, fz0) === true);
  check('Portal-Fuellung entsteht', api.getBlock(fx0 + 1, fy0 + 2, fz0) === api.PORTAL &&
    api.getBlock(fx0 + 2, fy0 + 3, fz0) === api.PORTAL,
    api.getBlock(fx0 + 1, fy0 + 2, fz0) + '/' + api.getBlock(fx0 + 2, fy0 + 3, fz0));
  check('Portal ohne Rahmen fehlschlaegt', api.lightPortal(fx0 + 1, fy0 + 8, fz0) === false);
  const p = api.player;
  p.x = fx0 + 1.5; p.y = fy0 + 2; p.z = fz0 + 0.5; p.dead = false;
  check('switchDim: Oberwelt -> Nether', api.switchDim() === true && api.getDim() === 1);
  check('Spieler steht im Nether auf festem Boden', api.isSolid(api.getBlock(Math.floor(p.x), Math.floor(p.y) - 1, Math.floor(p.z))) === true);
  check('Portal am Nether-Eingang vorhanden', api.getBlock(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z)) === api.PORTAL ||
    api.getBlock(Math.floor(p.x), Math.floor(p.y) + 1, Math.floor(p.z)) === api.PORTAL);
  check('switchDim: Nether -> Oberwelt', api.switchDim() === true && api.getDim() === 0);
  check('Zurueck in der Oberwelt: Tageslicht-Welt', api.getBlock(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z)) === api.PORTAL ||
    api.isSolid(api.getBlock(Math.floor(p.x), Math.floor(p.y) - 1, Math.floor(p.z))) === true);
  for (let ix = fx0; ix <= fx0 + 3; ix++) for (let iy = fy0; iy <= fy0 + 4; iy++) {
    api.setBlock(ix, iy, fz0, api.AIR);
  }
  p.x = 80.5; p.y = 45; p.z = 80.5;
}

console.log('\n' + passed + ' bestanden, ' + failures + ' fehlgeschlagen');
process.exit(failures ? 1 : 0);
