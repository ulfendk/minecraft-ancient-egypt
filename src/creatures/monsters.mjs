// The monsters of the old stories: the Living Sphinx, a lion with a pharaoh's head that
// guards the desert; Ammit the Devourer - crocodile head, lion's forequarters, hippo's
// hindquarters - who can be bound with the Chain of Ma'at; and Apophis, the great
// serpent of chaos, who lies in the river and rises under boats at night.
import { quadAnims } from '../lib/anim.mjs';
import { legs4 } from '../lib/parts.mjs';
import { fur, hex, mottle, region, shade, underside } from '../lib/texture.mjs';
import { nemes, NEMES_MATERIALS } from '../helmets.mjs';

// ---------------------------------------------------------------- the Living Sphinx

const sphinxHead = (() => {
  // A human face 12 pixels across under a nemes, scaled up from the helmet builder.
  const k = 1.5, top = 44;
  const cubes = nemes(8).map((c) => ({
    ...c,
    origin: [c.origin[0] * k, top - 8 * k + (c.origin[1]) * k, -22 + c.origin[2] * k].map((n) => Math.round(n * 2) / 2),
    size: c.size.map((n) => Math.max(n === 0 ? 0 : 1, Math.round(n * k))),
  }));
  return [
    { origin: [-6, top - 12, -28], size: [12, 12, 12], mat: 'face', marks: [
      { face: 'front', x: 2, y: 4, w: 3, h: 1, color: '#f0ece0' }, { face: 'front', x: 7, y: 4, w: 3, h: 1, color: '#f0ece0' },
      { face: 'front', x: 3, y: 4, color: '#1a1410' }, { face: 'front', x: 8, y: 4, color: '#1a1410' },
      { face: 'front', x: 2, y: 3, w: 3, h: 1, color: '#1a1410' }, { face: 'front', x: 7, y: 3, w: 3, h: 1, color: '#1a1410' },
      { face: 'front', x: 5, y: 6, w: 2, h: 2, color: '#a87040' },
      { face: 'front', x: 4, y: 9, w: 4, h: 1, color: '#6a3a2a' },
    ] },
    // The false beard.
    { origin: [-1.5, top - 17, -28.5], size: [3, 5, 2], mat: 'beard' },
    ...cubes,
  ];
})();

const sphinxModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    { name: 'body', parent: 'root', pivot: [0, 24, 0], cubes: [
      { origin: [-8, 16, -18], size: [16, 16, 32], mat: 'lion' },
      { origin: [-9, 20, -20], size: [18, 14, 8], mat: 'lion' },
    ] },
    { name: 'head', parent: 'body', pivot: [0, 32, -18], cubes: sphinxHead },
    { name: 'tail', parent: 'body', pivot: [0, 30, 14], rotation: [-30, 0, 0], cubes: [
      { origin: [-1, 18, 13], size: [2, 14, 2], mat: 'lion' },
      { origin: [-1.5, 15, 12.5], size: [3, 3, 3], mat: 'tuft' },
    ] },
    ...legs4({ x: 8, front: -16, back: 8, w: 5, d: 5, h: 17, foot: 3, mat: 'lion', footMat: 'paw', parent: 'root' }),
  ],
};

const STONE = '#d8b878';
export const sphinx = {
  id: 'living_sphinx',
  name: 'Living Sphinx',
  kind: 'hostile',
  giant: true,
  size: [1.8, 2.8],
  health: 160,
  speed: 0.26,
  attack: 14,
  knockbackResistance: 0.9,
  followRange: 28,
  xp: 50,
  weapon: { type: 'melee' },
  traits: { noFall: true },
  spawn: [{ biomes: ['desert'], placement: 'any', weight: 1, group: [1, 1] }],
  loot: [
    { item: 'egypt:sphinx_claw', min: 1, max: 2 },
    { item: 'gold_ingot', min: 2, max: 6 },
    { item: 'sandstone', min: 4, max: 10 },
    { item: 'diamond', min: 1, max: 1, chance: 0.15 },
  ],
  sounds: { ambient: 'mob.ravager.ambient', hurt: 'mob.irongolem.hit', death: 'mob.irongolem.death', step: 'mob.irongolem.walk', pitch: [0.5, 0.6], interval: 12 },
  egg: [STONE, '#1f3f8a'],
  model: sphinxModel,
  materials: {
    lion: { base: STONE, layers: [mottle(0.12, { scale: 2 }), region(shade(hex(STONE), 0.85), ({ i, j }) => (i * 5 + j * 3) % 11 === 0)] },
    tuft: '#6a4a2a',
    paw: { base: '#c8a868', layers: [mottle(0.1)] },
    face: { base: '#c89a62', layers: [mottle(0.08)] },
    beard: { base: '#1f3f8a', layers: [region('#e8b830', ({ p }) => Math.round(p[1]) % 2 === 0)] },
    ...NEMES_MATERIALS,
  },
  anims: quadAnims(sphinxModel, { swing: 22, walkLength: 1.6, runLength: 1.0 }),
};

// ---------------------------------------------------------------- Ammit

const ammitModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    { name: 'body', parent: 'root', pivot: [0, 18, 0], cubes: [
      // The lion's forequarters with a mane, and the hippo's broad hindquarters.
      { origin: [-7, 14, -14], size: [14, 12, 13], mat: 'lion' },
      { origin: [-9, 15, -18], size: [18, 14, 8], mat: 'mane' },
      { origin: [-8, 12, -1], size: [16, 13, 16], mat: 'hippo' },
    ] },
    { name: 'head', parent: 'body', pivot: [0, 24, -18], cubes: [
      { origin: [-5, 20, -26], size: [10, 8, 8], mat: 'croc', marks: [
        { face: 'left', x: 1, y: 1, color: '#ff4020' }, { face: 'right', x: 6, y: 1, color: '#ff4020' },
      ] },
      { origin: [-3.5, 23, -40], size: [7, 4, 14], mat: 'croc' },
      { origin: [-3.5, 20, -39], size: [7, 3, 13], mat: 'jaw' },
      { origin: [-4, 26, -22], size: [8, 2, 4], mat: 'mane' },
    ] },
    { name: 'tail', parent: 'body', pivot: [0, 22, 15], rotation: [-20, 0, 0], cubes: [{ origin: [-1.5, 14, 14], size: [3, 9, 3], mat: 'hippo' }] },
    ...legs4({ x: 8, front: -12, back: 8, w: 5, d: 5, h: 13, foot: 2, mat: 'lion', footMat: 'claw', parent: 'root' }),
  ],
};

export const ammit = {
  id: 'ammit',
  name: 'Ammit',
  kind: 'companion',
  wild: 'hostile',
  boss: true,
  size: [1.8, 2.0],
  health: 250,
  speed: 0.32,
  attack: 16,
  knockbackResistance: 1,
  followRange: 32,
  xp: 100,
  tame: { items: ['egypt:chain_of_maat'], chance: 1 },
  // The Chain of Ma'at holds her only once she is weakened.
  bind: { below: 0.35 },
  traits: { noFall: true },
  spawn: [{ biomes: ['desert'], placement: 'night', weight: 1, group: [1, 1] }],
  loot: [
    { item: 'golden_apple', min: 1, max: 1 },
    { item: 'leather', min: 4, max: 8 },
    { item: 'bone', min: 3, max: 8 },
  ],
  sounds: { ambient: 'mob.hoglin.ambient', hurt: 'mob.hoglin.hurt', death: 'mob.hoglin.death', step: 'mob.hoglin.step', pitch: [0.4, 0.5], interval: 8 },
  egg: ['#4a5a2e', '#c8962a'],
  model: ammitModel,
  materials: {
    croc: { base: '#3e4e26', layers: [mottle(0.12), region('#2a3618', ({ i, j }) => (i + 2 * j) % 4 === 0)] },
    jaw: { base: '#b8a870', layers: [region('#f0ece0', ({ face, p }) => face !== 'bottom' && p[1] > 22 && Math.round(p[2]) % 2 === 0)] },
    lion: { base: '#c8962a', layers: [fur(0.15), underside('#e0b870', { y: 16 })] },
    mane: { base: '#7a4a1a', layers: [fur(0.25)] },
    hippo: { base: '#8a6a6a', layers: [mottle(0.1), underside('#b08a8a', { y: 15 })] },
    claw: '#2a2018',
  },
  anims: quadAnims(ammitModel, { swing: 26, walkLength: 1.4, runLength: 0.8 }),
};

// ---------------------------------------------------------------- Apophis

const SEGMENTS = 10;
const serpentModel = (() => {
  const bones = [{ name: 'root', pivot: [0, 0, 0] }];
  // The head at the front (-z), the body trailing behind it in segments that taper.
  bones.push({ name: 'head', parent: 'root', pivot: [0, 12, -20], cubes: [
    { origin: [-9, 8, -42], size: [18, 10, 22], mat: 'scale', marks: [
      { face: 'left', x: 6, y: 2, w: 2, h: 2, color: '#ff3020' }, { face: 'right', x: 14, y: 2, w: 2, h: 2, color: '#ff3020' },
    ] },
    { origin: [-8, 2, -40], size: [16, 6, 18], mat: 'jaw' },
    // Fangs, and the hood of a cobra spread behind the head.
    { origin: [-6, 6, -41], size: [2, 3, 2], mat: 'fang' },
    { origin: [4, 6, -41], size: [2, 3, 2], mat: 'fang' },
    { origin: [-16, 6, -22], size: [32, 18, 2], mat: 'hood' },
    { origin: [-9.1, 14, -38], size: [0, 2, 2], mat: 'eyes' },
    { origin: [9.1, 14, -38], size: [0, 2, 2], mat: 'eyes' },
  ] });
  let parent = 'root', z = -20;
  for (let k = 1; k <= SEGMENTS; k++) {
    const w = Math.max(6, Math.round(16 - k * 1)), h = Math.max(6, Math.round(14 - k * 0.8)), len = 14;
    const name = `seg${k}`;
    bones.push({ name, parent, pivot: [0, 10, z], cubes: [
      { origin: [-w / 2, 10 - h / 2, z], size: [w, h, len], mat: 'scale' },
      { origin: [-0.5, 10 + h / 2, z + 2], size: [1, 2, len - 4], mat: 'crest' },
    ] });
    parent = name;
    z += len;
  }
  return { bones };
})();

/** The serpent swims in great sideways waves. */
function serpentAnims() {
  const wave = (len, amp) => {
    const out = {};
    for (let k = 1; k <= SEGMENTS; k++) {
      const keys = {};
      for (let i = 0; i <= 8; i++) {
        const p = i / 8;
        keys[(p * len).toFixed(2)] = [Math.round(3 * Math.sin((p - k * 0.1) * Math.PI * 2) * 100) / 100, Math.round(amp * Math.sin((p - k * 0.12) * Math.PI * 2) * 100) / 100, 0];
      }
      out[`seg${k}`] = { rotation: keys };
    }
    return out;
  };
  return {
    idle: { loop: true, animation_length: 4, bones: wave(4, 6) },
    walk: { loop: true, animation_length: 2, bones: wave(2, 12) },
    attack: { animation_length: 0.8, bones: { head: { rotation: { '0.0': [0, 0, 0], '0.3': [-25, 0, 0], '0.5': [15, 0, 0], '0.8': [0, 0, 0] } } } },
  };
}

const PURPLE = '#3a1e4a';
export const apophis = {
  id: 'apophis',
  name: 'Apophis',
  kind: 'hostile',
  boss: true,
  water: true,
  size: [2.5, 1.5],
  health: 400,
  speed: 0.9,
  attack: 18,
  knockbackResistance: 1,
  followRange: 40,
  xp: 150,
  weapon: { type: 'melee' },
  traits: { noFall: true },
  spawn: [],
  loot: [
    { item: 'egypt:apophis_scale', min: 4, max: 8 },
    { item: 'heart_of_the_sea', min: 1, max: 1 },
    { item: 'amethyst_shard', min: 4, max: 10 },
  ],
  sounds: { ambient: 'mob.guardian.ambient', hurt: 'mob.guardian.hit', death: 'mob.elderguardian.death', step: 'mob.guardian.flop', pitch: [0.3, 0.4], interval: 10 },
  egg: [PURPLE, '#ff3020'],
  model: serpentModel,
  materials: {
    scale: { base: PURPLE, layers: [mottle(0.1), region(shade(hex(PURPLE), 0.65), ({ i, j }) => (i + 2 * j) % 4 === 0), underside('#8a6a9a', { y: 6 })] },
    jaw: { base: '#8a6a9a', layers: [mottle(0.08), region('#5a1a1a', ({ face }) => face === 'top')] },
    fang: '#f0ece0',
    hood: { base: PURPLE, layers: [mottle(0.1), region('#c8962a', ({ p }) => Math.hypot(p[0] / 2, p[1] - 15) % 6 < 1)] },
    crest: { base: '#1a0e20', layers: [mottle(0.1)] },
    eyes: { base: '#ff3020', glow: true, shading: 0 },
  },
  anims: serpentAnims(),
};

export const MONSTERS = [sphinx, ammit, apophis];
