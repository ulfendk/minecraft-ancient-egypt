// Apophis rises: now and then, when a player is out on the river in a boat at night,
// the serpent of chaos comes up out of the water near them. (Java: ApophisRising.java.)
import { Difficulty, system, world } from '@minecraft/server';
import { APOPHIS, SHIPS } from './data.js';
import { isWater, NS, safely, tell } from './util.js';

/** How deep the water is under `at` (blocks of water, counting down from the surface). */
export function depth(dim, at) {
  let y = Math.floor(at.y), n = 0;
  // Find the surface first (the boat floats on it).
  while (n < 4 && !isWater(safely(() => dim.getBlock({ x: Math.floor(at.x), y, z: Math.floor(at.z) })))) {
    y--;
    n++;
  }
  let d = 0;
  while (d < 64 && isWater(safely(() => dim.getBlock({ x: Math.floor(at.x), y: y - d, z: Math.floor(at.z) })))) d++;
  return d;
}

/** Apophis rises `APOPHIS.distance` blocks from `at`, under the surface. Returns him. */
export function rise(dim, at) {
  for (let k = 0; k < 12; k++) {
    const a = Math.random() * Math.PI * 2;
    const x = at.x + Math.cos(a) * APOPHIS.distance, z = at.z + Math.sin(a) * APOPHIS.distance;
    if (depth(dim, { x, y: at.y, z }) < APOPHIS.depth) continue;
    const e = dim.spawnEntity(`${NS}:apophis`, { x, y: at.y - 2, z });
    for (const p of dim.getPlayers({ location: at, maxDistance: 96 })) {
      tell(p, `${NS}.apophis`);
      safely(() => p.playSound('mob.elderguardian.curse', { volume: 1.5, pitch: 0.6 }));
    }
    return e;
  }
  return null;
}

const last = new Map();

function maybeRise() {
  if (world.getDifficulty() === Difficulty.Peaceful) return;
  const time = world.getTimeOfDay();
  if (time < 13000 || time > 22500) return;
  const now = system.currentTick;
  for (const player of world.getPlayers()) {
    const boat = safely(() => player.getComponent('minecraft:riding')?.entityRidingOn);
    if (!boat || !SHIPS[boat.typeId]) continue;
    if (now - (last.get(player.id) ?? -1e9) < APOPHIS.cooldown * 60 * 20) continue;
    if (Math.random() * APOPHIS.chance >= 1) continue;
    if (depth(player.dimension, boat.location) < APOPHIS.depth) continue;
    last.set(player.id, now);
    safely(() => rise(player.dimension, boat.location));
  }
}

export function setupApophis() {
  system.runInterval(() => safely(maybeRise), APOPHIS.every * 20);
}
