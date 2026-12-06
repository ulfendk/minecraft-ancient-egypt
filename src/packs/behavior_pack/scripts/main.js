import { BlockPermutation, BlockVolume, ItemStack, system, world } from '@minecraft/server';
import { BEINGS, BIG, CHARIOT, FLAGS, ITEMS, PLACES, SHIPS } from './data.js';
import { initial, step } from './sea.js';
import { sail, setupShips } from './ships.js';
import { rally, setupCrew } from './crew.js';
import { inFront, setupShields, testing as shieldTest, wouldBlock } from './shields.js';
import { buildKit, findLanding, raid, setupRaids } from './raids.js';
import { canBind, pickGift, setupGods, sunfire } from './gods.js';
import { setupChariot } from './chariot.js';
import { depth, rise, setupApophis } from './apophis.js';
import { settle, setupBlocks } from './blocks.js';
import { LOG, NS, safely } from './util.js';

setupShips();
setupCrew();
setupShields();
setupRaids();
setupGods();
setupChariot();
setupApophis();
setupBlocks();

// ---------------------------------------------------------------- self test

/**
 * Used by tools/bds-test.sh (`scriptevent egypt:selftest`), after it has summoned
 * one of every entity: every being, boat, banner and the chariot can be spawned and
 * every item exists; the royal barge sails; a shield blocks a blow from the front (and
 * not from behind); the Pharaoh rallies; a raid finds its landing and comes ashore; the
 * Pyramid Kit builds its pyramid with the doorway towards you; the gods give gifts; the
 * Chain of Ma'at holds Ammit only once she is weak; sunfire burns; the great blocks
 * take their corner from where they are.
 */
function selfTest() {
  const problems = [];
  const dim = world.getDimension('overworld');
  const at = { x: 0.5, y: -60, z: 20.5 };
  const spawned = {};
  for (const type of [...Object.keys(BEINGS), ...Object.keys(SHIPS), ...FLAGS, `${NS}:${CHARIOT.id}`]) {
    const e = safely(() => dim.spawnEntity(type, at));
    if (!e?.isValid) problems.push(`could not spawn ${type}`);
    else spawned[type] = e;
  }
  for (const id of ITEMS) {
    try {
      new ItemStack(id, 1);
    } catch {
      problems.push(`missing item ${id}`);
    }
  }
  // The water model: the royal barge with full sail picks up speed.
  let s = initial(0);
  const barge = SHIPS[`${NS}:royal_barge`];
  for (let t = 0; t < 100; t++) s = step(s, { fwd: 1, side: 0 }, barge.sea, { floating: true, inWater: false, grounded: false, wind: { yaw: 0, strength: 1 } }).state;
  if (!(s.speed > barge.sea.top * 0.5)) problems.push(`the royal barge only reached ${s.speed}`);

  // Shields: a Medjay facing south blocks (sometimes) a robber in front, never one behind.
  const guard = spawned[`${NS}:medjay`];
  const robber = spawned[`${NS}:tomb_robber`];
  if (guard && robber) {
    safely(() => {
      guard.teleport({ x: 0.5, y: -60, z: 30.5 }, { rotation: { x: 0, y: 0 } });
      robber.teleport({ x: 0.5, y: -60, z: 32.5 });
    });
    const src = { damagingEntity: robber };
    if (!inFront(guard, robber.location)) problems.push('the robber is not in front of the guard');
    if (!wouldBlock(guard, src, 0)) problems.push('the guard did not block a blow from the front');
    if (wouldBlock(guard, src, 0.99)) problems.push('the guard blocked beyond his chance');
    safely(() => robber.teleport({ x: 0.5, y: -60, z: 28.5 }));
    if (wouldBlock(guard, src, 0)) problems.push('the guard blocked a blow from behind');
  }
  if (shieldTest.mode === 'none') problems.push('shields are not set up');

  const pharaoh = spawned[`${NS}:pharaoh`];
  if (pharaoh && !(safely(() => rally(pharaoh)) >= 1)) problems.push('the Pharaoh did not rally');

  // A raid: a bay of water to the east of a strip of land.
  safely(() => dim.fillBlocks(new BlockVolume({ x: 30, y: -62, z: 40 }, { x: 50, y: -61, z: 60 }), 'minecraft:water'));
  const landing = safely(() => findLanding(dim, { x: 22, y: -60, z: 50 }, { near: 12, far: 24 }));
  if (!landing) problems.push('no raid landing found');
  else {
    const r = safely(() => raid(dim, landing));
    if (!r?.ship?.isValid || r.crew.filter((e) => e.isValid).length !== 4) problems.push('the raid did not come ashore');
    else for (const e of [r.ship, ...r.crew]) safely(() => e.remove());
  }

  // The kit: looking north from (-40, -60, -20), the doorway is 3 ahead at (-40, -60, -23),
  // and three blocks further in the passage runs between hieroglyph walls.
  const corner = safely(() => buildKit(dim, { x: -39.5, y: -60, z: -19.5 }, 180));
  if (!corner) problems.push('the Pyramid Kit built nothing');
  else {
    const door = dim.getBlock({ x: -40, y: -60, z: -23 })?.typeId;
    const wall = dim.getBlock({ x: -40, y: -58, z: -26 })?.typeId;
    if (door !== 'minecraft:air' || wall !== `${NS}:hieroglyph_wall`) problems.push(`the pyramid's doorway is not towards you (${door}, ${wall}; corner ${JSON.stringify(corner)})`);
    // Looking east: the doorway 3 ahead to the east.
    safely(() => buildKit(dim, { x: -39.5, y: -60, z: 30.5 }, 270));
    const east = dim.getBlock({ x: -37, y: -60, z: 30 })?.typeId, eastWall = dim.getBlock({ x: -34, y: -58, z: 30 })?.typeId;
    if (east !== 'minecraft:air' || eastWall !== `${NS}:hieroglyph_wall`) problems.push(`turned east, the pyramid's doorway is not towards you (${east}, ${eastWall})`);
  }

  // The gods give gifts from their lists; the Chain of Ma'at holds Ammit only once she is weakened.
  for (const [type, b] of Object.entries(BEINGS)) {
    if (!b.gift) continue;
    for (const roll of [0, 0.5, 0.999]) if (!pickGift(b.gift, roll)?.item) problems.push(`${type} gave nothing`);
  }
  const ammit = spawned[`${NS}:ammit`];
  if (ammit) {
    if (canBind(ammit)) problems.push('Ammit could be bound at full strength');
    safely(() => ammit.getComponent('minecraft:health').setCurrentValue(10));
    if (!canBind(ammit)) problems.push('Ammit could not be bound when weak');
  }
  // Sunfire burns what it strikes.
  const scorpion = safely(() => dim.spawnEntity(`${NS}:giant_scorpion`, { x: -20.5, y: -60, z: -20.5 }));
  if (!(safely(() => sunfire(dim, { x: -20.5, y: -60, z: -20.5 })) >= 1)) problems.push('sunfire struck nothing');
  safely(() => scorpion.remove());
  // The river's depth for Apophis.
  if (depth(dim, { x: 40, y: -60, z: 50 }) < 2) problems.push(`the bay is not deep: ${depth(dim, { x: 40, y: -60, z: 50 })}`);
  const serpent = safely(() => rise(dim, { x: 40, y: -60, z: 50 }));
  if (serpent) safely(() => serpent.remove());

  // A great block at an odd x, even y, odd z takes the corner (1, 0, 1).
  const block = dim.getBlock({ x: 11, y: -60, z: -9 });
  safely(() => block.setPermutation(BlockPermutation.resolve(BIG[0])));
  settle(block);
  const st = safely(() => [block.permutation.getState(`${NS}:qx`), block.permutation.getState(`${NS}:qy`), block.permutation.getState(`${NS}:qz`)].join(''));
  if (st !== '101') problems.push(`a great block at 11,-60,-9 took the corner ${st}`);

  for (const e of Object.values(spawned)) safely(() => e.remove());
  console.log(problems.length ? `${LOG} selftest FAIL: ${problems.join('; ')}` : `${LOG} selftest PASS (shields: ${shieldTest.mode})`);
}

/**
 * Used by tools/bds-test.sh: `scriptevent egypt:structuretest` puts a house, a pyramid,
 * the sphinx, a hidden tomb and the Sun Temple down and checks a little later that their
 * people have come and their chests are there.
 */
function structureTest() {
  const dim = world.getDimension('overworld');
  const places = [
    { name: 'house', corner: { x: 40, y: -64, z: -40 } },
    { name: 'pyramid', corner: { x: 60, y: -64, z: -60 } },
    { name: 'sphinx', corner: { x: 100, y: -64, z: -40 } },
    { name: 'tomb', corner: { x: 120, y: -64, z: -80 } },
    { name: 'temple', corner: { x: 20, y: -64, z: -125 } },
  ];
  for (const p of places) {
    const s = world.structureManager.get(`${NS}:${p.name}`);
    if (!s) return console.log(`${LOG} structures FAIL: no ${p.name} structure`);
    world.structureManager.place(s, dim, p.corner);
  }
  let tries = 0;
  const check = system.runInterval(() => {
    const problems = [];
    for (const p of places) {
      const spec = PLACES[p.name], c = p.corner, dy = spec.skirt;
      for (const [id, [x, h, z]] of spec.folk) {
        const found = dim.getEntities({ type: `${NS}:${id}`, location: { x: c.x + x + 0.5, y: c.y + dy + h, z: c.z + z + 0.5 }, maxDistance: 4 });
        if (!found.length) problems.push(`no ${id} in the ${p.name}`);
      }
      const [x, h, z] = spec.chest;
      const chest = dim.getBlock({ x: c.x + x, y: c.y + dy + h, z: c.z + z })?.typeId;
      if (chest !== 'minecraft:chest') problems.push(`no chest in the ${p.name} (found ${chest})`);
    }
    if (problems.length && ++tries < 30) return;
    system.clearRun(check);
    console.log(problems.length ? `${LOG} structures FAIL: ${problems.join('; ')}` : `${LOG} structures PASS after ${tries + 1} s`);
  }, 20);
}

/**
 * Used by tools/bds-test.sh: `scriptevent egypt:ramtest` drives the royal barge at full sail
 * at a stone shore for 15 seconds and checks it stopped with its bow at the land, not in it.
 */
function ramTest() {
  const dim = world.getDimension('overworld');
  dim.fillBlocks(new BlockVolume({ x: -60, y: -62, z: 30 }, { x: -30, y: -61, z: 50 }), 'minecraft:water');
  dim.fillBlocks(new BlockVolume({ x: -29, y: -62, z: 30 }, { x: -20, y: -58, z: 50 }), 'minecraft:stone');
  const ship = dim.spawnEntity(`${NS}:royal_barge`, { x: -50.5, y: -60, z: 40.5 });
  ship.setRotation({ x: 0, y: -90 });
  let t = 0;
  const run = system.runInterval(() => {
    if (!ship.isValid) {
      system.clearRun(run);
      return console.log(`${LOG} ramtest FAIL: the boat is gone after ${t} ticks`);
    }
    safely(() => sail(ship, { fwd: 1, side: 0, pilot: true }));
    if (++t < 300) return;
    system.clearRun(run);
    const { x, y, z } = ship.location;
    // The bow stops at the shore (x -29), not inside it.
    const ok = [x, y, z].every(Number.isFinite) && x + SHIPS[`${NS}:royal_barge`].reach < -28.4 && x > -45;
    console.log(ok ? `${LOG} ramtest PASS at ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}` : `${LOG} ramtest FAIL at ${x} ${y} ${z}`);
    safely(() => ship.remove());
  }, 1);
}

system.afterEvents.scriptEventReceive.subscribe((event) => {
  if (event.id === `${NS}:ramtest`) safely(ramTest);
  if (event.id === `${NS}:selftest`) safely(selfTest);
  if (event.id === `${NS}:structuretest`) safely(structureTest);
});

world.afterEvents.worldLoad.subscribe(() => console.log(`${LOG} loaded`));
