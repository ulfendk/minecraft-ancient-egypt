// The gods who come to the Sun Temple: Ra the sun god with his falcon's head and the
// sun disc above it, Anubis the jackal-headed guide of the dead, and Bastet the cat
// goddess. They are mighty, leave you be unless you strike them, and each takes an
// offering and gives a gift (`gift`: what they want, what they give, how often).
import { beingAnims } from '../lib/anim.mjs';
import { addCubes, hold, humanoid } from '../lib/giant.mjs';
import { bone } from '../lib/parts.mjs';
import { mottle, region } from '../lib/texture.mjs';
import { GOLD } from '../helmets.mjs';

const LEGS = bone('leg_l', 'leg_r', 'shin_l', 'shin_r');
const ARMS = bone('arm_l', 'arm_r', 'forearm_l', 'forearm_r');
const THIGHS = bone('leg_l', 'leg_r');
const LINEN = '#f4f0e2';
const belt = (color, y, h = 1) => region(color, ({ p, face }) => face !== 'top' && face !== 'bottom' && p[1] >= y && p[1] < y + h);
const collar = { base: '#e8b830', layers: [region('#1f4f9a', ({ p }) => Math.floor(p[1] * 2) % 3 === 0), region('#2a8a6a', ({ p }) => Math.floor(p[1] * 2) % 3 === 1)] };

const godSounds = { ambient: 'mob.evocation_illager.ambient', hurt: 'mob.irongolem.hit', death: 'mob.irongolem.death', step: 'step.cloth', pitch: [0.55, 0.65], interval: 20 };

/** A god's body: skin, a pleated linen kilt, a gold belt and armlets. */
const godBody = (skin, { kilt = LINEN } = {}) => ({
  body: { base: skin, layers: [mottle(0.04), region(kilt, ({ p }) => p[1] < 13.5), belt('#e8b830', 12.5, 1.5)] },
  limb: { base: skin, layers: [mottle(0.04), region(kilt, ({ cube, p }) => THIGHS({ cube }) && p[1] > 9), region('#e8b830', ({ cube, p }) => ARMS({ cube }) && (Math.abs(p[1] - 19) < 0.6 || Math.abs(p[1] - 13.5) < 0.6))] },
  foot: '#c8a050',
  hand: skin,
});

/** A collar of beads round the neck and shoulders. */
const addCollar = (m) => addCubes(m, 'chest', [{ origin: [-5, m.at.chestTop - 3, -2.5], size: [10, 3, 5], mat: 'collar', inflate: 0.2 }]);

// ---------------------------------------------------------------- Ra

/** A disc in the x-y plane, `r` pixels round, as rows of cubes. */
const disc = (cx, cy, z, r, mat) => {
  const out = [];
  for (let k = -r; k < r; k++) {
    const y = k + 0.5, half = Math.round(Math.sqrt(r * r - y * y));
    if (half) out.push({ origin: [cx - half, cy + k, z], size: [2 * half, 1, 1], mat });
  }
  return out;
};

const raModel = humanoid({ scale: 1.2, headMarks: [] });
{
  const { headTop, headBottom, headFront } = raModel.at;
  addCubes(raModel, 'head', [
    // The falcon's head: white face, a dark "tear" under the eye, a hooked beak.
    { origin: [-4, headBottom, headFront], size: [8, 8, 8], mat: 'falcon', inflate: 0.3, marks: [
      { face: 'front', x: 1, y: 2, w: 2, h: 2, color: '#f0d040' }, { face: 'front', x: 5, y: 2, w: 2, h: 2, color: '#f0d040' },
      { face: 'front', x: 2, y: 3, color: '#141010' }, { face: 'front', x: 5, y: 3, color: '#141010' },
      { face: 'front', x: 1, y: 4, w: 1, h: 3, color: '#141010' }, { face: 'front', x: 7, y: 4, w: 1, h: 3, color: '#141010' },
    ] },
    { origin: [-1.5, headBottom + 3, headFront - 3], size: [3, 3, 3], mat: 'beak' },
    { origin: [-1, headBottom + 1, headFront - 3], size: [2, 2, 1], mat: 'beak' },
    // A striped headcloth behind, like the nemes.
    { origin: [-5, headBottom - 6, 3.5], size: [10, 12, 1], mat: 'cloth' },
    // The sun disc, ringed by the cobra.
    ...disc(0, headTop + 7, 0, 7, 'sun'),
    { origin: [-1, headTop, -1], size: [2, 1, 1], mat: 'cobra' },
    { origin: [-0.5, headTop + 1, -2], size: [1, 3, 1], mat: 'cobra' },
  ]);
  addCollar(raModel);
  hold(raModel, 'staff', { length: 32 });
}

export const ra = {
  id: 'ra',
  name: 'Ra',
  kind: 'neutral',
  god: true,
  size: [0.75, 2.6],
  health: 400,
  speed: 0.27,
  attack: 16,
  knockbackResistance: 1,
  followRange: 28,
  xp: 0,
  weapon: { type: 'melee' },
  hunts: ['giant', 'monster'],
  power: 'sunfire',
  sunfire: { cooldown: 6, seconds: 6, damage: 6 },
  gift: { wants: 'gold_ingot', cooldown: 300, gives: [{ item: 'egypt:eye_of_ra', weight: 1 }, { item: 'egypt:war_chariot', weight: 1 }, { item: 'egypt:date_wine', min: 2, max: 4, weight: 4 }] },
  traits: { noFall: true },
  spawn: [],
  loot: [],
  sounds: { ...godSounds, ambient: 'mob.parrot.idle', pitch: [0.4, 0.5] },
  egg: ['#e8b830', '#c82a1a'],
  model: raModel,
  materials: {
    head: '#7a5a3a',
    falcon: { base: '#6a4a2e', layers: [mottle(0.1), region('#f0ece0', ({ face, p }) => face === 'front' && p[1] < raModel.at.headBottom + 4)] },
    beak: '#3a3a40',
    cloth: { base: '#1f3f8a', layers: [region('#e8b830', ({ p }) => Math.floor(p[1]) % 2 === 0)] },
    sun: { base: '#ffb020', glow: true, layers: [mottle(0.06, { scale: 2 }), region('#ffe070', ({ p }) => Math.hypot(p[0], p[1] - raModel.at.headTop - 7) < 4)] },
    cobra: '#2a8a4a',
    collar,
    ...godBody('#b0783a'),
    staff: { base: '#e8b830', layers: [region('#1f3f8a', ({ p }) => Math.round(p[2]) % 4 === 0)] },
    tip: { base: '#ffb020', glow: true },
  },
  anims: beingAnims(raModel, { swing: 20, hold: true, slash: true, cast: true }),
};

// ---------------------------------------------------------------- Anubis

const anubisModel = humanoid({ scale: 1.2, headMarks: [] });
{
  const { headTop, headBottom, headFront } = anubisModel.at;
  addCubes(anubisModel, 'head', [
    { origin: [-4, headBottom, headFront], size: [8, 8, 8], mat: 'jackal', inflate: 0.3, marks: [
      { face: 'front', x: 1, y: 3, w: 2, h: 1, color: '#e8b830' }, { face: 'front', x: 5, y: 3, w: 2, h: 1, color: '#e8b830' },
    ] },
    { origin: [-2, headBottom + 1, headFront - 6], size: [4, 3, 6], mat: 'jackal' },
    { origin: [-1, headBottom + 3, headFront - 6.5], size: [2, 1, 1], mat: 'nose' },
    { origin: [-3.5, headTop, -1], size: [2, 7, 2], mat: 'jackal' },
    { origin: [1.5, headTop, -1], size: [2, 7, 2], mat: 'jackal' },
    { origin: [-5, headBottom - 6, 3.5], size: [10, 12, 1], mat: 'cloth' },
  ]);
  addCollar(anubisModel);
  hold(anubisModel, 'staff', { length: 30 });
}

export const anubis = {
  id: 'anubis',
  name: 'Anubis',
  kind: 'neutral',
  god: true,
  size: [0.75, 2.4],
  health: 300,
  speed: 0.26,
  attack: 14,
  knockbackResistance: 1,
  followRange: 24,
  xp: 0,
  weapon: { type: 'melee' },
  hunts: ['undead', 'monster'],
  gift: { wants: 'egypt:linen', cooldown: 300, gives: [{ item: 'egypt:was_sceptre', weight: 1 }, { item: 'egypt:ankh', weight: 2 }, { item: 'experience_bottle', min: 4, max: 8, weight: 5 }] },
  traits: { noFall: true },
  spawn: [],
  loot: [],
  sounds: { ...godSounds, ambient: 'mob.wolf.growl', pitch: [0.5, 0.6] },
  egg: ['#18161a', '#e8b830'],
  model: anubisModel,
  materials: {
    head: '#18161a',
    jackal: { base: '#18161a', layers: [mottle(0.06)] },
    nose: '#0a0a0a',
    cloth: { base: '#18161a', layers: [region('#e8b830', ({ p }) => Math.floor(p[1]) % 3 === 0)] },
    collar,
    ...godBody('#2a2224'),
    staff: { base: '#18161a', layers: [region('#e8b830', ({ p }) => Math.round(p[2]) % 5 === 0)] },
    tip: GOLD,
  },
  anims: beingAnims(anubisModel, { swing: 18, hold: true, slash: true, cast: true }),
};

// ---------------------------------------------------------------- Bastet

const bastetModel = humanoid({ scale: 1.05, headMarks: [] });
{
  const { headTop, headBottom, headFront, hipY } = bastetModel.at;
  addCubes(bastetModel, 'head', [
    { origin: [-4, headBottom, headFront], size: [8, 8, 8], mat: 'cat', inflate: 0.3, marks: [
      { face: 'front', x: 1, y: 3, w: 2, h: 2, color: '#6ad040' }, { face: 'front', x: 5, y: 3, w: 2, h: 2, color: '#6ad040' },
      { face: 'front', x: 2, y: 3, w: 1, h: 2, color: '#0a0a0a' }, { face: 'front', x: 5, y: 3, w: 1, h: 2, color: '#0a0a0a' },
    ] },
    { origin: [-1.5, headBottom + 1, headFront - 2], size: [3, 2, 2], mat: 'cat' },
    { origin: [-0.5, headBottom + 2.5, headFront - 2.2], size: [1, 1, 0], mat: 'nose' },
    { origin: [-4, headTop, -2], size: [2, 3, 2], mat: 'cat' },
    { origin: [2, headTop, -2], size: [2, 3, 2], mat: 'cat' },
    // A gold earring.
    { origin: [4, headBottom + 3, -1], size: [1, 2, 1], mat: 'gold' },
  ]);
  addCollar(bastetModel);
  // A long green linen dress over the legs.
  addCubes(bastetModel, 'body', [{ origin: [-4.5, 1, -2.5], size: [9, hipY + 1, 5], mat: 'dress' }]);
  // The sistrum, a sacred rattle, in her left hand.
  addCubes(bastetModel, 'forearm_l', [
    { origin: [4.5, 3, -4], size: [1, 1, 4], mat: 'gold' },
    { origin: [4.5, 4, -8], size: [1, 4, 4], mat: 'gold' },
  ]);
}

export const bastet = {
  id: 'bastet',
  name: 'Bastet',
  kind: 'neutral',
  god: true,
  size: [0.65, 2.05],
  health: 200,
  speed: 0.28,
  attack: 0,
  knockbackResistance: 1,
  followRange: 16,
  xp: 0,
  gift: { wants: 'cod', cooldown: 120, gives: [{ item: 'egypt:ankh', min: 1, max: 2, weight: 8 }, { item: 'egypt:sun_seed', weight: 1 }, { item: 'golden_apple', weight: 2 }] },
  traits: { noFall: true },
  spawn: [],
  loot: [],
  sounds: { ...godSounds, ambient: 'mob.cat.meow', hurt: 'mob.cat.hit', death: 'mob.cat.hit', pitch: [0.8, 0.9] },
  egg: ['#141414', '#2a8a4a'],
  model: bastetModel,
  materials: {
    head: '#141414',
    cat: { base: '#1a1a1e', layers: [mottle(0.06)] },
    nose: '#c87a8a',
    gold: GOLD,
    collar,
    dress: { base: '#2a8a6a', layers: [mottle(0.05), region('#e8b830', ({ p }) => p[1] < 2.5), region('#1f4f9a', ({ p }) => Math.round(p[1]) % 6 === 0)] },
    ...godBody('#c48a58'),
    body: { base: '#2a8a6a', layers: [mottle(0.05), belt('#e8b830', 13, 1)] },
    limb: { base: '#c48a58', layers: [mottle(0.04), region('#e8b830', ({ cube, p }) => ARMS({ cube }) && Math.abs(p[1] - 13) < 0.6), region('#2a8a6a', LEGS)] },
  },
  anims: beingAnims(bastetModel, { swing: 16 }),
};

export const GODS = [ra, anubis, bastet];
