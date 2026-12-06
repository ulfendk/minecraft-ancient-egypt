// The animals of the Nile and the desert:
//  - the Sacred Ibis: tame it with fish; it follows you, warns you when something hostile
//    is near, and rides on your shoulder (sneak and use it with an empty hand)
//  - the Caravan Camel: a dromedary in a tasselled harness and a saddle cloth, two seats.
//    Use it to climb on; the rider in front steers. Dates heal it.
//  - the Nile Crocodile: lies in the rivers and swamps and lunges at what comes near
//  - the Giant Scorpion: comes out of the sand at night; its sting poisons
import { parrotAnims, quadAnims } from '../lib/anim.mjs';
import { legs4 } from '../lib/parts.mjs';
import { fur, hex, mottle, region, shade, underside } from '../lib/texture.mjs';

// ---------------------------------------------------------------- Sacred Ibis

const ibisModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    { name: 'body', parent: 'root', pivot: [0, 8, 0], rotation: [-10, 0, 0], cubes: [{ origin: [-2, 7, -3], size: [4, 5, 7], mat: 'body' }] },
    {
      name: 'head', parent: 'body', pivot: [0, 11, -2.5],
      cubes: [
        // The long black neck and the bare black head.
        { origin: [-1, 11, -4], size: [2, 5, 2], mat: 'neck' },
        { origin: [-1.5, 15, -5], size: [3, 3, 3], mat: 'neck', marks: [{ face: 'left', x: 0, y: 1, color: '#6a1a14' }, { face: 'right', x: 2, y: 1, color: '#6a1a14' }] },
        // The long beak, curving down.
        { origin: [-0.5, 15.5, -9], size: [1, 1, 4], mat: 'beak' },
        { origin: [-0.5, 14.5, -11], size: [1, 1, 2], mat: 'beak' },
        { origin: [-0.5, 13.5, -12], size: [1, 1, 1], mat: 'beak' },
      ],
    },
    { name: 'wing_l', parent: 'body', pivot: [2, 11.5, -2], cubes: [{ origin: [2, 7.5, -3], size: [1, 4, 8], mat: 'wing' }] },
    { name: 'wing_r', parent: 'body', pivot: [-2, 11.5, -2], cubes: [{ origin: [-3, 7.5, -3], size: [1, 4, 8], mat: 'wing' }] },
    { name: 'tail', parent: 'body', pivot: [0, 8.5, 4], rotation: [15, 0, 0], cubes: [{ origin: [-1.5, 8, 4], size: [3, 2, 4], mat: 'tail' }] },
    { name: 'leg_l', parent: 'root', pivot: [1, 7, 0], cubes: [{ origin: [0.5, 0, -0.5], size: [1, 7, 1], mat: 'leg' }, { origin: [0, 0, -2], size: [2, 0, 3], mat: 'leg' }] },
    { name: 'leg_r', parent: 'root', pivot: [-1, 7, 0], cubes: [{ origin: [-1.5, 0, -0.5], size: [1, 7, 1], mat: 'leg' }, { origin: [-2, 0, -2], size: [2, 0, 3], mat: 'leg' }] },
  ],
};

export const ibis = {
  id: 'ibis',
  name: 'Sacred Ibis',
  kind: 'companion',
  size: [0.5, 0.9],
  health: 8,
  speed: 0.3,
  followRange: 16,
  xp: 2,
  tame: { items: ['cod', 'salmon'], chance: 0.34 },
  shoulder: true,
  power: 'lookout',
  lookout: { radius: 12, cooldown: 8 },
  traits: { noFall: true },
  spawn: [{ biomes: ['river', 'swamp', 'savanna'], placement: 'day', weight: 6, group: [1, 3] }],
  loot: [{ item: 'feather', min: 1, max: 2 }],
  sounds: { ambient: 'mob.parrot.idle', hurt: 'mob.parrot.hurt', death: 'mob.parrot.death', step: 'mob.parrot.step', pitch: [0.6, 0.7], interval: 10 },
  egg: ['#f0ece4', '#141414'],
  model: ibisModel,
  materials: {
    body: { base: '#f0ece4', layers: [mottle(0.05)] },
    neck: { base: '#1a1818', layers: [mottle(0.08)] },
    beak: '#2a2624',
    wing: { base: '#f0ece4', layers: [mottle(0.05), region('#141414', ({ p }) => p[2] > 2.5)] },
    tail: { base: '#141414', layers: [mottle(0.08)] },
    leg: '#2a2624',
  },
  anims: parrotAnims(),
};

// ---------------------------------------------------------------- Caravan Camel

const camelModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    {
      name: 'body', parent: 'root', pivot: [0, 26, 0],
      cubes: [
        { origin: [-6, 20, -12], size: [12, 12, 24], mat: 'hide' },
        // The hump, under a saddle cloth with a red and gold border.
        { origin: [-4, 32, -5], size: [8, 5, 11], mat: 'hide' },
        { origin: [-6.5, 27, -7], size: [13, 11, 15], mat: 'cloth', inflate: 0.3 },
        // The saddle frame front and back, and the saddle bags.
        { origin: [-1, 37, -8], size: [2, 3, 1], mat: 'frame' },
        { origin: [-1, 37, 8], size: [2, 3, 1], mat: 'frame' },
        { origin: [-9, 22, -3], size: [3, 6, 8], mat: 'bag' },
        { origin: [6, 22, -3], size: [3, 6, 8], mat: 'bag' },
        // Tassels hanging from the cloth.
        ...[-5, -1, 3, 7].flatMap((z) => [
          { origin: [-7, 24, z], size: [1, 3, 1], mat: 'tassel' },
          { origin: [6, 24, z], size: [1, 3, 1], mat: 'tassel' },
        ]),
      ],
    },
    {
      name: 'neck', parent: 'body', pivot: [0, 28, -12],
      cubes: [
        { origin: [-2.5, 24, -19], size: [5, 6, 8], mat: 'hide' },
        { origin: [-2.5, 27, -22], size: [5, 15, 5], mat: 'hide' },
        { origin: [-3, 30, -22.5], size: [6, 2, 6], mat: 'tassel' },
      ],
    },
    {
      name: 'head', parent: 'neck', pivot: [0, 40, -20],
      cubes: [
        { origin: [-3, 39, -27], size: [6, 6, 8], mat: 'hide', marks: [
          { face: 'left', x: 2, y: 1, color: '#1a1410' }, { face: 'right', x: 5, y: 1, color: '#1a1410' },
        ] },
        { origin: [-2.5, 38, -32], size: [5, 5, 5], mat: 'muzzle' },
        { origin: [-3.5, 44, -21], size: [2, 2, 1], mat: 'hide' },
        { origin: [1.5, 44, -21], size: [2, 2, 1], mat: 'hide' },
        // The halter, and its lead rope.
        { origin: [-3, 40, -30], size: [6, 1, 1], mat: 'tassel', inflate: 0.1 },
      ],
    },
    { name: 'tail', parent: 'body', pivot: [0, 30, 12], rotation: [20, 0, 0], cubes: [{ origin: [-1, 20, 11.5], size: [2, 10, 1], mat: 'hide' }] },
    ...legs4({ x: 6, front: -10, back: 7, w: 3, d: 3, h: 21, foot: 2, mat: 'leg', footMat: 'pad', parent: 'root' }),
  ],
};

const SAND = '#c89a5e';
export const camel = {
  id: 'caravan_camel',
  name: 'Caravan Camel',
  kind: 'passive',
  mount: { seats: [[0, 2.05, -0.15], [0, 2.05, 0.45]] },
  size: [1.7, 2.375],
  health: 32,
  speed: 0.09,
  followRange: 16,
  xp: 3,
  heal: ['egypt:dates', 'cactus'],
  traits: {},
  spawn: [{ biomes: ['desert'], placement: 'day', weight: 4, group: [1, 3] }],
  loot: [{ item: 'leather', min: 0, max: 2 }, { item: 'egypt:dates', min: 0, max: 2 }],
  sounds: { ambient: 'mob.camel.ambient', hurt: 'mob.camel.hurt', death: 'mob.camel.death', step: 'mob.camel.step', pitch: [0.9, 1.0], interval: 20 },
  egg: [SAND, '#b02a1e'],
  model: camelModel,
  materials: {
    hide: { base: SAND, layers: [fur(0.12), mottle(0.08), underside('#d8b07a', { y: 22 })] },
    muzzle: { base: '#b08050', layers: [mottle(0.08)] },
    leg: { base: SAND, layers: [fur(0.1)] },
    pad: '#6a4a2a',
    cloth: {
      base: '#b02a1e',
      layers: [
        region('#1f3f8a', ({ p }) => Math.abs(p[2]) < 3),
        region('#e8b830', ({ p, face }) => face !== 'top' && (p[1] < 28.5 || Math.round(p[2]) % 4 === 0)),
      ],
    },
    frame: { base: '#6a4426', layers: [mottle(0.1)] },
    bag: { base: '#8a6a3a', layers: [mottle(0.12), region('#b02a1e', ({ p }) => Math.round(p[1]) % 3 === 0)] },
    tassel: { base: '#e8b830', layers: [region('#b02a1e', ({ p }) => Math.round(p[1]) % 2 === 0)] },
  },
  anims: quadAnims(camelModel, { swing: 24, walkLength: 1.6, runLength: 0.9 }),
};

// ---------------------------------------------------------------- Nile Crocodile

const crocModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    { name: 'body', parent: 'root', pivot: [0, 6, 0], cubes: [
      { origin: [-5, 3, -10], size: [10, 6, 22], mat: 'scale' },
      { origin: [-3, 9, -8], size: [6, 1, 18], mat: 'ridge' },
    ] },
    { name: 'head', parent: 'body', pivot: [0, 6, -10], cubes: [
      { origin: [-4, 3, -16], size: [8, 5, 6], mat: 'scale', marks: [
        { face: 'left', x: 1, y: 0, color: '#e8d040' }, { face: 'right', x: 4, y: 0, color: '#e8d040' },
      ] },
      { origin: [-3.5, 8, -14], size: [2, 1, 2], mat: 'scale' },
      { origin: [1.5, 8, -14], size: [2, 1, 2], mat: 'scale' },
      { origin: [-3, 5, -28], size: [6, 3, 12], mat: 'scale' },
      { origin: [-3, 3, -27], size: [6, 2, 11], mat: 'jaw' },
      { origin: [-1.5, 7.5, -28], size: [3, 1, 1], mat: 'nose' },
    ] },
    { name: 'tail', parent: 'body', pivot: [0, 6, 12], cubes: [{ origin: [-3.5, 3, 12], size: [7, 5, 12], mat: 'scale' }, { origin: [-0.5, 8, 12], size: [1, 2, 12], mat: 'ridge' }] },
    { name: 'tail2', parent: 'tail', pivot: [0, 5, 24], cubes: [{ origin: [-2, 3, 24], size: [4, 3, 13], mat: 'scale' }, { origin: [-0.5, 6, 24], size: [1, 1, 12], mat: 'ridge' }] },
    ...legs4({ x: 8, front: -8, back: 8, w: 3, d: 4, h: 5, foot: 1, mat: 'scale', footMat: 'claw', parent: 'root' }),
  ],
};
const CROC = '#4a5a2e';
export const crocodile = {
  id: 'crocodile',
  name: 'Nile Crocodile',
  kind: 'hostile',
  size: [1.4, 0.7],
  health: 34,
  speed: 0.24,
  attack: 7,
  knockbackResistance: 0.4,
  followRange: 14,
  xp: 10,
  weapon: { type: 'melee' },
  traits: { amphibious: true },
  spawn: [{ biomes: ['river', 'swamp'], placement: 'any', weight: 3, group: [1, 2] }],
  loot: [{ item: 'leather', min: 1, max: 3 }, { item: 'bone', min: 0, max: 2 }],
  sounds: { ambient: 'mob.hoglin.ambient', hurt: 'mob.hoglin.hurt', death: 'mob.hoglin.death', step: 'mob.hoglin.step', pitch: [0.5, 0.6], interval: 16 },
  egg: [CROC, '#c8b870'],
  model: crocModel,
  materials: {
    scale: { base: CROC, layers: [mottle(0.12), region(shade(hex(CROC), 0.7), ({ i, j }) => (i + 2 * j) % 5 === 0), underside('#b8a870', { y: 4 })] },
    ridge: { base: '#2e3a1c', layers: [region('#4a5a2e', ({ p }) => Math.round(p[2]) % 2 === 0)] },
    jaw: { base: '#b8a870', layers: [region('#f0ece0', ({ face, p }) => face !== 'bottom' && p[1] > 4.5 && Math.round(p[2]) % 2 === 0)] },
    nose: '#1a2010',
    claw: '#2a2a1a',
  },
  anims: quadAnims(crocModel, { swing: 30, walkLength: 1.0, runLength: 0.6 }),
};

// ---------------------------------------------------------------- Giant Scorpion

const stLegs = [];
for (const side of [1, -1]) {
  for (const z of [-2, 2]) stLegs.push({ origin: [side > 0 ? 5 : -9, 1, z], size: [4, 1, 1], mat: 'leg' }, { origin: [side > 0 ? 8 : -9, 0, z], size: [1, 2, 1], mat: 'leg' });
}
const scorpModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    { name: 'body', parent: 'root', pivot: [0, 5, 0], cubes: [
      { origin: [-5, 3, -8], size: [10, 5, 15], mat: 'shell' },
      { origin: [-4, 4, 7], size: [8, 4, 4], mat: 'shell' },
      ...stLegs,
    ] },
    { name: 'head', parent: 'body', pivot: [0, 5, -8], cubes: [
      { origin: [-3.5, 3, -11], size: [7, 4, 3], mat: 'shell', marks: [{ face: 'front', x: 2, y: 0, color: '#ffb020' }, { face: 'front', x: 4, y: 0, color: '#ffb020' }] },
    ] },
    // The claws, held out in front.
    { name: 'claw_l', parent: 'body', pivot: [4, 5, -8], rotation: [0, 15, 0], cubes: [
      { origin: [4, 4, -16], size: [2, 2, 8], mat: 'shell' },
      { origin: [3, 3, -21], size: [4, 4, 5], mat: 'claw' },
      { origin: [3, 4, -24], size: [1, 2, 3], mat: 'claw' },
      { origin: [6, 4, -24], size: [1, 2, 3], mat: 'claw' },
    ] },
    { name: 'claw_r', parent: 'body', pivot: [-4, 5, -8], rotation: [0, -15, 0], cubes: [
      { origin: [-6, 4, -16], size: [2, 2, 8], mat: 'shell' },
      { origin: [-7, 3, -21], size: [4, 4, 5], mat: 'claw' },
      { origin: [-7, 4, -24], size: [1, 2, 3], mat: 'claw' },
      { origin: [-4, 4, -24], size: [1, 2, 3], mat: 'claw' },
    ] },
    // The tail arching up over the back, the sting pointing forward.
    { name: 'tail', parent: 'body', pivot: [0, 6, 10], rotation: [40, 0, 0], cubes: [
      { origin: [-1.5, 5, 10], size: [3, 3, 6], mat: 'shell' },
    ] },
    { name: 'tail2', parent: 'tail', pivot: [0, 6.5, 16], rotation: [50, 0, 0], cubes: [
      { origin: [-1.5, 5, 16], size: [3, 3, 6], mat: 'shell' },
    ] },
    { name: 'tail3', parent: 'tail2', pivot: [0, 6.5, 22], rotation: [50, 0, 0], cubes: [
      { origin: [-1.5, 5, 22], size: [3, 3, 5], mat: 'shell' },
      { origin: [-1, 5.5, 27], size: [2, 2, 2], mat: 'sting' },
      { origin: [-0.5, 4, 28], size: [1, 2, 1], mat: 'sting' },
    ] },
    ...legs4({ x: 9, front: -6, back: 5, w: 1, d: 1, h: 3, foot: 0, mat: 'leg', parent: 'root' }),
  ],
};
export const scorpion = {
  id: 'giant_scorpion',
  name: 'Giant Scorpion',
  kind: 'hostile',
  size: [1.2, 0.6],
  health: 22,
  speed: 0.3,
  attack: 4,
  followRange: 16,
  xp: 8,
  weapon: { type: 'melee' },
  power: 'touch',
  touch: { effect: 'poison', seconds: 5, amplifier: 0 },
  traits: {},
  spawn: [{ biomes: ['desert', 'badlands'], placement: 'night', weight: 4, group: [1, 2] }],
  loot: [{ item: 'string', min: 0, max: 2 }, { item: 'spider_eye', min: 0, max: 1 }],
  sounds: { ambient: 'mob.spider.say', hurt: 'mob.spider.say', death: 'mob.spider.death', step: 'mob.spider.step', pitch: [0.7, 0.8], interval: 12 },
  egg: ['#2a1e14', '#ffb020'],
  model: scorpModel,
  materials: {
    shell: { base: '#2e2218', layers: [mottle(0.1), region('#4a3420', ({ p, face }) => face === 'top' && Math.round(p[2]) % 3 === 0)] },
    claw: { base: '#3a2a1c', layers: [mottle(0.1)] },
    sting: { base: '#c8801e', layers: [mottle(0.1)] },
    leg: '#1e160e',
  },
  anims: quadAnims(scorpModel, { swing: 30, walkLength: 0.6, runLength: 0.4 }),
};

export const ANIMALS = [ibis, camel, crocodile, scorpion];
