// The gods and the monsters, the parts entity JSON can't do:
//  - offerings: give a god what it wants and it gives you a gift (once in a while)
//  - Ra burns what he fights with sunfire; the Eye of Ra sends a beam of it where you look
//  - the Ankh heals and strengthens, and takes away every bad effect
//  - the Chain of Ma'at binds Ammit, but only once she is weakened
//  - a Sun Seed raises the Sun Temple in front of you
import { system, world, ItemStack } from '@minecraft/server';
import { APPLE, BEINGS, GEAR, PLACES, SUNBEAM } from './data.js';
import { centre, isCreative, isLiving, line, NS, particles, safely, takeItems, tell } from './util.js';

// ---------------------------------------------------------------- offerings

/** Picks a gift from a god's list (by weight). `roll` in [0, 1). */
export function pickGift(gift, roll = Math.random()) {
  const total = gift.gives.reduce((s, g) => s + (g.weight ?? 1), 0);
  let at = roll * total;
  for (const g of gift.gives) {
    at -= g.weight ?? 1;
    if (at < 0) return g;
  }
  return gift.gives[gift.gives.length - 1];
}

const fullId = (id) => (id.includes(':') ? id : `minecraft:${id}`);
const nameOf = (id) => safely(() => ({ translate: new ItemStack(fullId(id)).localizationKey })) ?? { text: id };
const godName = (god) => ({ translate: `entity.${god.typeId}.name` });

/** A player's offering to a god. Returns the gift given, or null. */
export function offer(player, god, now = world.getAbsoluteTime()) {
  const being = BEINGS[god.typeId];
  const gift = being?.gift;
  if (!gift) return null;
  const key = `${NS}:gift_${being.id}`;
  const last = safely(() => player.getDynamicProperty(key)) ?? -1e12;
  if (now - last < gift.cooldown * 20) {
    tell(player, `${NS}.gift.wait`, godName(god));
    return null;
  }
  if (gift.wants && !isCreative(player) && !takeItems(player, fullId(gift.wants), 1)) return null;
  const g = pickGift(gift);
  const n = (g.min ?? 1) + Math.floor(Math.random() * ((g.max ?? 1) - (g.min ?? 1) + 1));
  safely(() => player.setDynamicProperty(key, now));
  safely(() => god.dimension.spawnItem(new ItemStack(fullId(g.item), n), { x: player.location.x, y: player.location.y + 0.5, z: player.location.z }));
  safely(() => god.dimension.playSound('random.levelup', god.location, { pitch: 0.8 }));
  safely(() => god.playAnimation(`animation.${NS}.${being.id}.cast`));
  tell(player, `${NS}.gift`, godName(god));
  return g;
}

// ---------------------------------------------------------------- sunfire

/**
 * Sunfire at `at`: everything living within the radius (but `spare`) burns and is hurt.
 * Returns how many it struck.
 */
export function sunfire(dim, at, { radius = SUNBEAM.radius, seconds = SUNBEAM.seconds, damage = SUNBEAM.damage, spare } = {}) {
  particles(dim, 'minecraft:basic_flame_particle', at, 16, radius);
  safely(() => dim.playSound('mob.blaze.shoot', at, { pitch: 0.7 }));
  let n = 0;
  for (const e of safely(() => dim.getEntities({ location: at, maxDistance: radius })) ?? []) {
    if (!isLiving(e) || (spare && e.id === spare.id)) continue;
    safely(() => e.setOnFire(seconds, true));
    safely(() => e.applyDamage(damage, { cause: 'fire', damagingEntity: spare }));
    n++;
  }
  return n;
}

/** Where the Eye of Ra's beam strikes for a player: what they look at, up to SUNBEAM.range blocks. */
export function beamTarget(player) {
  const e = safely(() => player.getEntitiesFromViewDirection({ maxDistance: SUNBEAM.range }))?.find((h) => h.entity?.isValid)?.entity;
  if (e) return e.location;
  const b = safely(() => player.getBlockFromViewDirection({ maxDistance: SUNBEAM.range, includeLiquidBlocks: true }));
  if (b) return { x: b.block.location.x + 0.5, y: b.block.location.y + 1, z: b.block.location.z + 0.5 };
  return null;
}

/** entity id -> tick Ra may burn again */
const sunReady = new Map();

/** Ra's sunfire on what he fights. Returns true if he struck. */
export function rasFire(ra, being = BEINGS[ra.typeId]) {
  const target = safely(() => ra.target);
  if (!target?.isValid) return false;
  const now = system.currentTick;
  if (now < (sunReady.get(ra.id) ?? 0)) return false;
  sunReady.set(ra.id, now + being.sunfire.cooldown * 20);
  safely(() => ra.playAnimation(`animation.${NS}.${being.id}.cast`));
  safely(() => line(ra.dimension, 'minecraft:basic_flame_particle', centre(ra), centre(target), 0.6));
  sunfire(ra.dimension, target.location, { radius: 1.5, seconds: being.sunfire.seconds, damage: being.sunfire.damage, spare: ra });
  return true;
}

// ---------------------------------------------------------------- the Ankh

const BAD = ['poison', 'wither', 'weakness', 'slowness', 'mining_fatigue', 'nausea', 'blindness', 'hunger', 'darkness', 'bad_omen', 'levitation', 'fatal_poison'];

export function useAnkh(player) {
  for (const id of BAD) safely(() => player.removeEffect(id));
  for (const e of APPLE.effects) safely(() => player.addEffect(e.id, e.seconds * 20, { amplifier: e.amplifier }));
}

// ---------------------------------------------------------------- the Chain of Ma'at

/** Can Ammit be bound now (is she weak enough)? */
export function canBind(ammit) {
  const being = BEINGS[ammit.typeId];
  if (!being?.bind) return false;
  const h = safely(() => ammit.getComponent('minecraft:health'));
  return !!h && h.currentValue <= h.effectiveMax * being.bind.below;
}

// ---------------------------------------------------------------- the Sun Temple

/** Raises the Sun Temple with its middle `seedAhead` blocks in front of `at` (looking `yaw`). Returns its corner. */
export function raiseTemple(dim, at, yaw) {
  const s = world.structureManager.get(`${NS}:temple`);
  if (!s) return null;
  const p = PLACES.temple;
  const rad = (yaw * Math.PI) / 180;
  const cx = Math.floor(at.x - Math.sin(rad) * p.seedAhead), cz = Math.floor(at.z + Math.cos(rad) * p.seedAhead);
  const corner = { x: cx - Math.floor(p.size[0] / 2), y: Math.floor(at.y) - p.skirt, z: cz - Math.floor(p.size[2] / 2) };
  world.structureManager.place(s, dim, corner);
  return corner;
}

export function setupGods() {
  // Offerings, and the Chain of Ma'at on Ammit.
  world.beforeEvents.playerInteractWithEntity.subscribe((event) => {
    const { player, target, itemStack } = event;
    const being = BEINGS[target?.typeId];
    if (!being) return;
    if (being.gift) {
      const wants = being.gift.wants ? fullId(being.gift.wants) : null;
      event.cancel = true;
      system.run(() => safely(() => {
        if (wants && itemStack?.typeId !== wants) return tell(player, `${NS}.gift.wants`, godName(target), nameOf(wants));
        offer(player, target);
      }));
      return;
    }
    if (being.bind && itemStack?.typeId === `${NS}:chain_of_maat`) {
      if (!canBind(target)) {
        event.cancel = true;
        system.run(() => tell(player, `${NS}.bind.strong`));
        return;
      }
      system.runTimeout(() => safely(() => {
        if (target.getComponent('minecraft:is_tamed')) {
          tell(player, `${NS}.bound`);
          target.dimension.playSound('random.anvil_land', target.location, { pitch: 0.6 });
        }
      }), 2);
    }
  });

  // Ra's sunfire on what he fights.
  system.runInterval(() => {
    for (const player of world.getPlayers()) {
      for (const e of safely(() => player.dimension.getEntities({ families: ['god'], location: player.location, maxDistance: 64 })) ?? []) {
        const being = BEINGS[e.typeId];
        if (being?.power === 'sunfire') safely(() => rasFire(e, being));
      }
    }
  }, 10);

  // The Eye of Ra sends its beam; a Sun Seed raises the temple.
  world.afterEvents.itemUse.subscribe(({ source: player, itemStack }) => {
    const gear = GEAR[itemStack?.typeId];
    if (!gear || player.typeId !== 'minecraft:player') return;
    if (gear.kind === 'sunbeam') {
      const category = `${NS}_sunbeam`;
      if (safely(() => player.getItemCooldown(category)) > 0) return;
      const at = beamTarget(player);
      if (!at) return;
      safely(() => player.startItemCooldown(category, SUNBEAM.cooldown * 20));
      safely(() => line(player.dimension, 'minecraft:basic_flame_particle', centre(player), at, 0.7));
      sunfire(player.dimension, at, { spare: player });
    }
    if (gear.kind === 'tree') {
      system.run(() => safely(() => {
        if (!raiseTemple(player.dimension, player.location, player.getRotation().y)) return;
        if (!isCreative(player)) takeItems(player, itemStack.typeId, 1);
        tell(player, `${NS}.seed.grown`);
      }));
    }
  });

  world.afterEvents.itemCompleteUse.subscribe(({ itemStack, source }) => {
    if (GEAR[itemStack?.typeId]?.kind === 'apple') safely(() => useAnkh(source));
  });

  world.afterEvents.entityRemove.subscribe(({ removedEntityId }) => sunReady.delete(removedEntityId));
}
