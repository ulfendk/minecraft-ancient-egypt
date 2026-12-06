// Checks on the shared specs (node --test): every item can be crafted or is found
// somewhere, every recipe ingredient exists, loot points at real items, and the
// numbers the two editions share make sense.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { CREATURES } from '../src/creatures/index.mjs';
import { items, itemById, recipes } from '../src/items.mjs';
import { CHEST_TABLES, HOUSE, houseLayout, KIT_PYRAMID, kitLayout, PYRAMID, pyramidLayout, SPHINX, sphinxLayout, TEMPLE, templeLayout, TOMB, tombLayout } from '../src/structures.mjs';
import { bigQuarter, blocks } from '../src/blocks.mjs';
import { BLOCKING, shieldColor, SHIELD_DESIGNS } from '../src/shields.mjs';
import { FLAGS, SHIPS } from '../src/vessels.mjs';
import { blockName, LOCALES, itemName, NAMES } from '../src/i18n.mjs';
import { NS } from '../src/lib/constants.mjs';

const own = (id) => id.startsWith(`${NS}:`) && id.slice(NS.length + 1);
const results = new Set(recipes.map((r) => own(Object.values(r)[0].result.item)).filter(Boolean));
const looted = new Set([
  ...CREATURES.flatMap((c) => c.loot.map((l) => own(l.item))),
  ...CREATURES.flatMap((c) => (c.gift?.gives ?? []).map((g) => own(g.item))),
  ...Object.values(CHEST_TABLES).flatMap((t) => [...t.entries, ...(t.always ?? [])].map((l) => own(l.item))),
].filter(Boolean));

test('every item can be crafted or is found', () => {
  for (const i of items) assert.ok(results.has(i.id) || looted.has(i.id), `${i.id} cannot be obtained`);
  for (const b of blocks) assert.ok(results.has(b.id), `block ${b.id} cannot be crafted`);
});

test('recipe ingredients and loot refer to real items of ours', () => {
  for (const r of recipes) {
    const body = Object.values(r)[0];
    const refs = [...Object.values(body.key ?? {}), ...(body.ingredients ?? [])].map((k) => k.item);
    for (const ref of refs) if (own(ref)) assert.ok(itemById[own(ref)] || blocks.some((b) => b.id === own(ref)), `${body.description.identifier} uses unknown ${ref}`);
  }
  for (const c of CREATURES) for (const l of c.loot) if (own(l.item)) assert.ok(itemById[own(l.item)], `${c.id} drops unknown ${l.item}`);
  for (const c of CREATURES) for (const g of c.gift?.gives ?? []) if (own(g.item)) assert.ok(itemById[own(g.item)], `${c.id} gives unknown ${g.item}`);
  for (const c of CREATURES) if (c.gift?.wants && own(c.gift.wants)) assert.ok(itemById[own(c.gift.wants)], `${c.id} wants unknown ${c.gift.wants}`);
  for (const [name, t] of Object.entries(CHEST_TABLES)) for (const l of [...t.entries, ...(t.always ?? [])]) if (own(l.item)) assert.ok(itemById[own(l.item)], `${name} chest has unknown ${l.item}`);
});

test('no two recipes have the same shape and ingredients', () => {
  const seen = new Set();
  for (const r of recipes) {
    const body = Object.values(r)[0];
    const key = JSON.stringify([body.pattern, body.key, body.ingredients && [...body.ingredients.map((i) => i.item)].sort()]);
    assert.ok(!seen.has(key), `${body.description.identifier} repeats another recipe`);
    seen.add(key);
  }
});

test('every being, thing and item has a name in every language', () => {
  for (const locale of LOCALES) {
    for (const c of CREATURES) assert.ok(NAMES[locale][c.id], `${locale}: ${c.id}`);
    for (const t of [...SHIPS, ...FLAGS]) assert.ok(NAMES[locale][t.id], `${locale}: ${t.id}`);
    for (const i of items) assert.ok(itemName(locale, i), `${locale}: ${i.id}`);
    for (const b of blocks) assert.ok(blockName(locale, b), `${locale}: ${b.id}`);
  }
});

test('beings have what their kind, weapon and power need', () => {
  for (const c of CREATURES) {
    if (c.kind === 'companion') assert.ok(c.tame?.items.length, `${c.id}: no taming items`);
    if (c.weapon?.type === 'gun') assert.ok(c.weapon.damage > 0 && c.weapon.range > 0, `${c.id}: gun numbers`);
    if (c.power) assert.ok(c[c.power], `${c.id}: no numbers for power ${c.power}`);
    assert.ok(c.anims.idle && c.anims.walk, `${c.id}: needs idle and walk animations`);
  }
});

test('ships: seats, and the rowed and sailed ones', () => {
  for (const s of SHIPS) {
    assert.ok(s.seats.length >= 2, `${s.id}: seats`);
    assert.ok(s.sea.top > 0 && s.sea.turn > 0, `${s.id}: sea numbers`);
  }
  assert.ok(SHIPS.find((s) => s.id === 'papyrus_skiff').sea.rowed);
  const fastest = SHIPS.reduce((a, b) => (b.sea.top > a.sea.top ? b : a));
  assert.equal(fastest.id, 'royal_barge');
});

test('shields: every design paints rim, boss and face; guards carry real designs', () => {
  for (const d of Object.keys(SHIELD_DESIGNS)) {
    assert.equal(shieldColor(d, 0, 0), shieldColor('cowhide', 0, 0), `${d}: boss`);
    assert.equal(shieldColor(d, 0.62, 0), shieldColor('cowhide', 0.62, 0), `${d}: rim`);
    assert.equal(shieldColor(d, 0, -0.95), shieldColor('cowhide', 0, -0.95), `${d}: rim at the foot`);
    assert.match(shieldColor(d, 0.3, 0.3), /^#[0-9a-f]{6}$/);
  }
  for (const c of CREATURES) if (c.shield) assert.ok(SHIELD_DESIGNS[c.shield], `${c.id}: unknown shield ${c.shield}`);
  assert.ok(BLOCKING.arc > 0 && BLOCKING.arc < 180 && BLOCKING.mobChance > 0 && BLOCKING.mobChance < 1);
});

test('structures: markers for their people, one chest each, sizes', () => {
  for (const [name, layout, spec] of [['house', houseLayout(), HOUSE], ['pyramid', pyramidLayout(), PYRAMID], ['sphinx', sphinxLayout(), SPHINX], ['tomb', tombLayout(), TOMB], ['temple', templeLayout(), TEMPLE], ['kit', kitLayout(), KIT_PYRAMID]]) {
    const [sx, sy, sz] = layout.size;
    assert.ok(sx <= 48 && sz <= 48 && sy <= 64, `${name}: too big`);
    const kinds = new Map();
    for (let x = 0; x < sx; x++) for (let y = 0; y < sy; y++) for (let z = 0; z < sz; z++) {
      const k = layout.at(x, y, z);
      if (k) kinds.set(k, (kinds.get(k) ?? 0) + 1);
    }
    for (const [id, [x, h, z]] of spec.folk) {
      assert.equal(layout.at(x, h + spec.skirt, z), `marker_${id}`, `${name}: no marker for ${id} at ${x},${h},${z}`);
    }
    const [cx, ch, cz] = spec.chest;
    assert.match(layout.at(cx, ch + spec.skirt, cz) ?? '', /chest/, `${name}: no chest at ${spec.chest}`);
  }
});

test('gods: each wants something and gives something, now and then', () => {
  for (const c of CREATURES.filter((x) => x.god)) {
    assert.ok(c.gift && c.gift.gives.length && c.gift.cooldown >= 30, `${c.id}: gift`);
    assert.ok(c.health >= 200 && c.kind === 'neutral', `${c.id}: a god is mighty and neutral`);
  }
});

test('Ammit can be bound with the Chain of Ma\'at only once weakened; the bosses are bosses', () => {
  const ammit = CREATURES.find((c) => c.id === 'ammit');
  assert.deepEqual(ammit.tame.items, ['egypt:chain_of_maat']);
  assert.ok(ammit.bind.below > 0 && ammit.bind.below < 1 && ammit.wild === 'hostile');
  for (const id of ['ammit', 'apophis']) assert.ok(CREATURES.find((c) => c.id === id).boss, `${id} is a boss`);
  assert.ok(CREATURES.find((c) => c.id === 'apophis').water);
});

test('the camel can be ridden by two, and dates heal it', () => {
  const camel = CREATURES.find((c) => c.id === 'caravan_camel');
  assert.equal(camel.mount.seats.length, 2);
  assert.ok(camel.heal.includes('egypt:dates'));
});

test('the great blocks: neighbours show neighbouring quarters of one stone', () => {
  // Seen from the south, the block at even x is the left half and odd x the right one;
  // from the north it is the other way round. Top row at odd y.
  assert.equal(bigQuarter('south', 0, 1, 0), 'tl');
  assert.equal(bigQuarter('south', 1, 1, 0), 'tr');
  assert.equal(bigQuarter('north', 1, 1, 0), 'tl');
  assert.equal(bigQuarter('east', 0, 0, 1), 'bl');
  assert.equal(bigQuarter('west', 0, 0, 1), 'br');
  assert.equal(bigQuarter('up', 1, 0, 1), 'br');
});

test('the pyramid: casing outside, a golden capstone on top, a way into the burial chamber', () => {
  const l = pyramidLayout(), S = PYRAMID.skirt, c = (PYRAMID.size[0] - 1) / 2;
  assert.equal(l.at(c, S + c, c), 'capstone');
  assert.equal(l.at(0, S, 0), 'casing');
  assert.equal(l.at(c + 7, S + 3, c), 'limestone');
  for (let z = 1; z < c - 4; z++) assert.equal(l.at(c, S + 1, z), 'air', `the passage at z ${z}`);
});

test('the hidden tomb is under the sand: its chamber well below the surface', () => {
  const l = tombLayout();
  assert.ok(TOMB.chest[1] <= -8);
  assert.equal(l.at(TOMB.chest[0], TOMB.chest[1] + TOMB.skirt + 3, TOMB.chest[2]), 'air');
  assert.match(l.at(TOMB.chest[0], TOMB.chest[1] + TOMB.skirt + 4, TOMB.chest[2]), /faience/);
});
