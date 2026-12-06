// The people of the Nile: the Medjay guards and the Spearmen you can hire with deben
// (copper rings), the Pharaoh in the Sun Temple, the Tomb Robbers who come up the river
// at night, and the Mummies who walk out of the pyramids.
// Built with humanoid() (src/lib/giant.mjs), facing -z.
import { beingAnims } from '../lib/anim.mjs';
import { addCubes, carryShield, hold, humanoid } from '../lib/giant.mjs';
import { bone } from '../lib/parts.mjs';
import { mottle, region } from '../lib/texture.mjs';
import { GOLD, KHAT_MATERIALS, khat, nemes, NEMES_MATERIALS } from '../helmets.mjs';
import { shieldMaterials } from '../shields.mjs';

export const SKIN = ['#b07848', '#9a6438', '#c48a58', '#7a4a2a'];
const HAIR = '#141210';
const COPPER = { base: '#c8804a', layers: [mottle(0.08)] };
const BRONZE = { base: '#b8862a', layers: [mottle(0.1)] };
const HAFT = { base: '#7a5230', layers: [mottle(0.1)] };
const LINEN = '#f0ead8';

const LEGS = bone('leg_l', 'leg_r', 'shin_l', 'shin_r');
const ARMS = bone('arm_l', 'arm_r', 'forearm_l', 'forearm_r');
const THIGHS = bone('leg_l', 'leg_r');

/** A band round the waist, `y` pixels up. */
const belt = (color, y, h = 1) => region(color, ({ p, face }) => face !== 'top' && face !== 'bottom' && p[1] >= y && p[1] < y + h);
/** Kohl-lined eyes on an 8-wide face. */
const face = ({ eye = '#3a2410', skin = SKIN[0], mouth = '#7a3a2a', kohl = '#101010' } = {}) => [
  { face: 'front', x: 1, y: 3, w: 2, h: 1, color: '#f0ece0' },
  { face: 'front', x: 2, y: 3, color: eye },
  { face: 'front', x: 5, y: 3, w: 2, h: 1, color: '#f0ece0' },
  { face: 'front', x: 5, y: 3, color: eye },
  { face: 'front', x: 0, y: 3, color: kohl },
  { face: 'front', x: 7, y: 3, color: kohl },
  { face: 'front', x: 1, y: 2, w: 2, h: 1, color: kohl },
  { face: 'front', x: 5, y: 2, w: 2, h: 1, color: kohl },
  { face: 'front', x: 3, y: 6, w: 2, h: 1, color: mouth },
  { face: 'front', x: 0, y: 7, w: 8, h: 1, color: skin },
];

/** Short black hair at the back and sides of the head. */
const hair = ({ headBottom, headTop }) => [
  { origin: [-4.5, headBottom + 2, 3.5], size: [9, 6, 1], mat: 'hair' },
  { origin: [-4.5, headTop - 1, -4.5], size: [9, 1, 9], mat: 'hair' },
  { origin: [-4.5, headBottom + 4, -3.5], size: [1, 3, 7], mat: 'hair' },
  { origin: [3.5, headBottom + 4, -3.5], size: [1, 3, 7], mat: 'hair' },
];

const folkSounds = { ambient: 'mob.villager.idle', hurt: 'mob.villager.hit', death: 'mob.villager.death', step: 'step.sand', pitch: [0.8, 0.95], interval: 18 };

/**
 * Bare chest and arms, a white linen kilt (shendyt) over the thighs with a belt, bare
 * legs and sandals. `top`: a coloured tunic or corselet instead of the bare chest.
 */
const kilt = (skin, { linen = LINEN, beltColor = '#b02a1e', top = null, kiltY = 9 } = {}) => ({
  body: { base: top ?? skin, layers: [mottle(0.05), region(linen, ({ p }) => p[1] < kiltY + 3), belt(beltColor, kiltY + 2, 1)] },
  limb: { base: skin, layers: [mottle(0.04), region(linen, ({ cube, p }) => THIGHS({ cube }) && p[1] > 8), region('#e8b830', ({ cube, p }) => ARMS({ cube }) && p[1] > 15.5 && p[1] < 16.5)] },
  foot: '#8a6a3a',
});

// ---------------------------------------------------------------- Medjay guard

const med = humanoid({ headMarks: face() });
{
  addCubes(med, 'head', [...khat(med.at.headTop, { mat: 'linen', band: 'band' })]);
  hold(med, 'khopesh', { length: 10 });
}
const medShield = carryShield(med);

export const medjay = {
  id: 'medjay',
  name: 'Medjay Guard',
  kind: 'companion',
  size: [0.6, 1.95],
  health: 30,
  speed: 0.28,
  attack: 6,
  followRange: 20,
  xp: 8,
  weapon: { type: 'melee' },
  shield: 'cowhide',
  hunts: ['monster'],
  tame: { items: ['egypt:deben'], chance: 0.34 },
  traits: {},
  spawn: [{ biomes: ['desert', 'savanna'], placement: 'day', weight: 3, group: [1, 3] }],
  loot: [
    { item: 'egypt:deben', min: 0, max: 2 },
    { item: 'egypt:khopesh', min: 1, max: 1, chance: 0.06 },
    { item: 'egypt:khat', min: 1, max: 1, chance: 0.08 },
    { item: 'egypt:cowhide_shield', min: 1, max: 1, chance: 0.06 },
  ],
  sounds: folkSounds,
  egg: ['#f0ead8', '#b02a1e'],
  model: med,
  materials: {
    head: { base: SKIN[0], layers: [mottle(0.04)] },
    hair: HAIR,
    ...KHAT_MATERIALS,
    ...kilt(SKIN[0], { top: '#c8a868' }),
    body: { base: SKIN[0], layers: [mottle(0.04), region('#c8a868', ({ p }) => p[1] > 13 && p[1] < 19), region(LINEN, ({ p }) => p[1] < 12), belt('#b02a1e', 11, 1)] },
    hand: SKIN[0],
    hilt: HAFT,
    blade: COPPER,
    ...shieldMaterials('cowhide', medShield),
  },
  anims: beingAnims(med, { swing: 26, hold: true, slash: true, shield: true }),
};

// ---------------------------------------------------------------- Spearman

const spear = humanoid({ headMarks: face({ skin: SKIN[1] }) });
{
  addCubes(spear, 'head', [
    ...hair(spear.at),
    // A red headband with a feather.
    { origin: [-4.5, spear.at.headTop - 3, -4.5], size: [9, 1, 9], mat: 'band' },
    { origin: [-0.5, spear.at.headTop - 2, 4], size: [1, 5, 1], mat: 'feather' },
  ]);
  hold(spear, 'spear', { length: 24 });
}
const spearShield = carryShield(spear);

export const spearman = {
  id: 'spearman',
  name: 'Spearman',
  kind: 'companion',
  size: [0.6, 1.95],
  health: 26,
  speed: 0.29,
  attack: 5,
  followRange: 20,
  xp: 8,
  weapon: { type: 'melee' },
  shield: 'eye_of_horus',
  hunts: ['monster'],
  tame: { items: ['egypt:deben'], chance: 0.34 },
  traits: {},
  spawn: [{ biomes: ['desert', 'savanna'], placement: 'day', weight: 2, group: [1, 2] }],
  loot: [
    { item: 'egypt:deben', min: 0, max: 2 },
    { item: 'egypt:spear', min: 1, max: 1, chance: 0.06 },
    { item: 'egypt:eye_of_horus_shield', min: 1, max: 1, chance: 0.06 },
  ],
  sounds: { ...folkSounds, pitch: [0.95, 1.1] },
  egg: ['#9a6438', '#1f4f9a'],
  model: spear,
  materials: {
    head: { base: SKIN[1], layers: [mottle(0.04)] },
    hair: HAIR,
    band: '#b02a1e',
    feather: '#f0ece0',
    ...kilt(SKIN[1]),
    hand: SKIN[1],
    staff: HAFT,
    tip: COPPER,
    ...shieldMaterials('eye_of_horus', spearShield),
  },
  anims: beingAnims(spear, { swing: 26, hold: true, slash: true, shield: true }),
};

// ---------------------------------------------------------------- Pharaoh

const phar = humanoid({ headMarks: face({ eye: '#2a1a0a', skin: SKIN[2] }), chestW: 9, pelvisW: 9 });
{
  const { headTop, headBottom, headFront, hipY, chestTop } = phar.at;
  addCubes(phar, 'head', [
    ...nemes(headTop),
    // The plaited false beard of a king.
    { origin: [-1, headBottom - 3, headFront - 1], size: [2, 4, 1], mat: 'beard' },
  ]);
  // The broad collar, and a pleated gold-edged kilt hanging long in front.
  addCubes(phar, 'chest', [{ origin: [-5, chestTop - 3, -2.5], size: [10, 3, 5], mat: 'collar', inflate: 0.2 }]);
  addCubes(phar, 'body', [{ origin: [-2, hipY - 8, -3], size: [4, 9, 1], mat: 'apron' }]);
  hold(phar, 'crook', { length: 14 });
  // The flail in his left hand.
  addCubes(phar, 'forearm_l', [
    { origin: [5, 5, -4], size: [1, 1, 6], mat: 'tip' },
    { origin: [5, 2, -5], size: [1, 3, 1], mat: 'flail' },
    { origin: [6, 2, -5], size: [1, 3, 1], mat: 'flail' },
  ]);
}

export const pharaoh = {
  id: 'pharaoh',
  name: 'Pharaoh',
  kind: 'neutral',
  size: [0.65, 2.0],
  health: 80,
  speed: 0.27,
  attack: 9,
  knockbackResistance: 0.5,
  followRange: 24,
  xp: 40,
  weapon: { type: 'melee' },
  hunts: ['monster'],
  power: 'rally',
  rally: { radius: 16, seconds: 15, cooldown: 30 },
  traits: {},
  spawn: [],
  loot: [
    { item: 'egypt:deben', min: 4, max: 10 },
    { item: 'egypt:nemes', min: 1, max: 1, chance: 0.5 },
    { item: 'egypt:golden_khopesh', min: 1, max: 1, chance: 0.25 },
    { item: 'egypt:double_crown', min: 1, max: 1, chance: 0.3 },
    { item: 'gold_ingot', min: 1, max: 4 },
  ],
  sounds: { ...folkSounds, ambient: 'mob.evocation_illager.ambient', pitch: [0.7, 0.8], interval: 16 },
  egg: ['#1f3f8a', '#e8b830'],
  model: phar,
  materials: {
    head: { base: SKIN[2], layers: [mottle(0.04)] },
    ...NEMES_MATERIALS,
    beard: { base: '#1a1410', layers: [region('#3a2a1a', ({ p }) => Math.round(p[1]) % 2 === 0)] },
    collar: { base: '#e8b830', layers: [region('#1f4f9a', ({ p }) => Math.floor(p[1] * 2) % 3 === 0), region('#b02a1e', ({ p }) => Math.floor(p[1] * 2) % 3 === 1)] },
    apron: { base: '#e8b830', layers: [region('#1f4f9a', ({ p }) => Math.floor(p[1]) % 2 === 0)] },
    ...kilt(SKIN[2], { linen: '#f8f4e8', beltColor: '#e8b830' }),
    hand: SKIN[2],
    staff: { base: '#1f3f8a', layers: [region('#e8b830', ({ p }) => Math.round(p[2]) % 2 === 0)] },
    tip: GOLD,
    flail: { base: '#1f3f8a', layers: [region('#e8b830', ({ p }) => Math.round(p[1]) % 2 === 0)] },
  },
  anims: beingAnims(phar, { swing: 24, hold: true, slash: true, cast: true }),
};

// ---------------------------------------------------------------- Tomb Robber

const rob = humanoid({ headMarks: face({ eye: '#2a1a0a', skin: SKIN[3], kohl: '#2a2420' }) });
{
  const { headTop, headBottom, headFront } = rob.at;
  addCubes(rob, 'head', [
    // A dark head-wrap, its end covering the mouth.
    { origin: [-4.5, headTop - 3, -4.5], size: [9, 4, 9], mat: 'wrap' },
    { origin: [-4.5, headBottom - 1, headFront - 1], size: [9, 4, 1], mat: 'wrap' },
    { origin: [-1, headTop - 8, 4], size: [2, 6, 1], mat: 'wrap' },
  ]);
  hold(rob, 'sword', { length: 7 });
  // A sack of loot on his back.
  addCubes(rob, 'chest', [{ origin: [-3, rob.at.chestTop - 9, 2], size: [6, 7, 3], mat: 'sack' }]);
}
const robShield = carryShield(rob, { r: 5 });

export const tombRobber = {
  id: 'tomb_robber',
  name: 'Tomb Robber',
  kind: 'hostile',
  size: [0.6, 1.95],
  health: 26,
  speed: 0.3,
  attack: 6,
  followRange: 24,
  xp: 10,
  weapon: { type: 'melee' },
  shield: 'robber',
  traits: {},
  spawn: [{ biomes: ['desert', 'badlands'], placement: 'night', weight: 3, group: [2, 3] }],
  loot: [
    { item: 'egypt:deben', min: 1, max: 3 },
    { item: 'egypt:dagger', min: 1, max: 1, chance: 0.08 },
    { item: 'egypt:robber_shield', min: 1, max: 1, chance: 0.08 },
    { item: 'egypt:dates', min: 1, max: 3, chance: 0.3 },
    { item: 'gold_nugget', min: 1, max: 4, chance: 0.4 },
  ],
  sounds: { ...folkSounds, ambient: 'mob.pillager.idle', hurt: 'mob.pillager.hurt', death: 'mob.pillager.death' },
  egg: ['#2a2420', '#6a1a14'],
  model: rob,
  materials: {
    head: { base: SKIN[3], layers: [mottle(0.05)] },
    wrap: { base: '#2a2420', layers: [mottle(0.12)] },
    sack: { base: '#8a7050', layers: [mottle(0.15), region('#5a4a30', ({ p }) => Math.round(p[1]) % 4 === 0)] },
    body: { base: '#4a3a2e', layers: [mottle(0.1), belt('#6a1a14', 11, 1)] },
    limb: { base: SKIN[3], layers: [mottle(0.05), region('#3a2e24', LEGS), region('#4a3a2e', ({ cube, p }) => ARMS({ cube }) && p[1] > 14)] },
    foot: '#2a2018',
    hand: SKIN[3],
    hilt: HAFT,
    blade: BRONZE,
    ...shieldMaterials('robber', robShield),
  },
  anims: beingAnims(rob, { swing: 28, hold: true, slash: true, shield: true }),
};

// ---------------------------------------------------------------- Mummy

const WRAP = '#d8ccaa';
const mum = humanoid({
  headMarks: [
    { face: 'front', x: 1, y: 3, w: 2, h: 1, color: '#141010' },
    { face: 'front', x: 5, y: 3, w: 2, h: 1, color: '#141010' },
    { face: 'front', x: 3, y: 5, w: 2, h: 1, color: '#2a2018' },
  ],
});
{
  const { headTop, headFront } = mum.at;
  addCubes(mum, 'head', [
    // Eyes that glow green in the dark of the tomb, and a loose end of bandage.
    { origin: [-3, headTop - 4, headFront - 0.1], size: [2, 1, 0], mat: 'eyes' },
    { origin: [1, headTop - 4, headFront - 0.1], size: [2, 1, 0], mat: 'eyes' },
    { origin: [2, headTop - 9, 4], size: [2, 7, 0], mat: 'loose' },
  ]);
  // Both arms held out in front.
  for (const s of ['l', 'r']) {
    const arm = mum.bones.find((b) => b.name === `arm_${s}`);
    arm.rotation = [-80, 0, s === 'l' ? -4 : 4];
    mum.bones.find((b) => b.name === `forearm_${s}`).rotation = [0, 0, 0];
  }
  addCubes(mum, 'forearm_r', [{ origin: [-6, 6, -1], size: [1, 5, 0], mat: 'loose' }]);
}
/** Bandages wound round and round, a little crooked, with dark gaps. */
const bandage = (base) => ({
  base,
  layers: [
    mottle(0.12, { scale: 2 }),
    region('#a89a78', ({ p }) => Math.floor(p[1] * 1.5 + p[0] * 0.3 + p[2] * 0.2) % 3 === 0),
    region('#3a3024', ({ i, j }) => (i * 7 + j * 13) % 29 === 0),
  ],
});

export const mummy = {
  id: 'mummy',
  name: 'Mummy',
  kind: 'hostile',
  size: [0.6, 1.95],
  health: 30,
  speed: 0.22,
  attack: 6,
  knockbackResistance: 0.2,
  followRange: 20,
  xp: 10,
  weapon: { type: 'melee' },
  power: 'touch',
  touch: { effect: 'slowness', seconds: 4, amplifier: 1, also: 'hunger' },
  traits: { undead: true },
  spawn: [{ biomes: ['desert'], placement: 'night', weight: 6, group: [1, 3] }],
  loot: [
    { item: 'egypt:linen', min: 0, max: 3 },
    { item: 'bone', min: 0, max: 2 },
    { item: 'egypt:deben', min: 0, max: 2 },
    { item: 'gold_nugget', min: 0, max: 3 },
    { item: 'egypt:anubis_mask', min: 1, max: 1, chance: 0.03 },
  ],
  sounds: { ambient: 'mob.zombie.say', hurt: 'mob.zombie.hurt', death: 'mob.zombie.death', step: 'mob.zombie.step', pitch: [0.55, 0.65], interval: 14 },
  egg: [WRAP, '#5aff8a'],
  model: mum,
  materials: {
    head: bandage(WRAP),
    eyes: { base: '#6aff9a', glow: true, shading: 0 },
    loose: { base: WRAP, shading: 0 },
    body: bandage(WRAP),
    limb: bandage('#cfc2a0'),
    hand: '#b8aa88',
    foot: '#a89a78',
  },
  anims: beingAnims(mum, { swing: 16, zombie: true }),
};

export const PEOPLE = [medjay, spearman, pharaoh, tombRobber, mummy];
