// The war chariot: a light two-wheeled chariot of wood and gold, drawn by two horses
// with red plumes (part of its model). It runs on the ground: climb in, and the driver
// steers it with the movement keys and where they look (Bedrock: the entity's own
// ground controls; Java: Chariot.java).
import { legs4 } from './lib/parts.mjs';
import { fur, mottle, region, underside } from './lib/texture.mjs';

const r = (n) => Math.round(n * 100) / 100;

/** A horse facing -z, with a plume on its head and a red saddle cloth. */
function horse() {
  return [
    { name: 'body', parent: 'root', pivot: [0, 18, 0], cubes: [
      { origin: [-4, 13, -10], size: [8, 9, 20], mat: 'hide' },
      { origin: [-4.5, 16, -6], size: [9, 6, 8], mat: 'cloth', inflate: 0.2 },
    ] },
    {
      name: 'head', parent: 'body', pivot: [0, 20, -9],
      cubes: [
        { origin: [-2, 18, -14], size: [4, 9, 5], mat: 'hide' },
        { origin: [-2, 25, -20], size: [4, 4, 8], mat: 'hide', marks: [{ face: 'left', x: 6, y: 1, color: '#1a1410' }, { face: 'right', x: 1, y: 1, color: '#1a1410' }] },
        { origin: [-0.5, 22, -10], size: [1, 7, 2], mat: 'mane' },
        { origin: [-1.5, 29, -14], size: [1, 2, 1], mat: 'hide' },
        { origin: [0.5, 29, -14], size: [1, 2, 1], mat: 'hide' },
        // The plume of red feathers between the ears.
        { origin: [-1, 29, -13], size: [2, 5, 2], mat: 'plume' },
      ],
    },
    { name: 'tail', parent: 'body', pivot: [0, 21, 10], rotation: [30, 0, 0], cubes: [{ origin: [-1, 12, 9.5], size: [2, 9, 2], mat: 'mane' }] },
    ...legs4({ x: 4, front: -9, back: 6, w: 3, d: 3, h: 13, foot: 2, mat: 'leg', footMat: 'hoof', parent: 'body' }),
  ];
}

/** A horse of the team: moved to `[dx, 0, dz]`, its bones prefixed, a gold collar on. */
function harnessed(prefix, dx, dz) {
  const move = ([x, y, z]) => [x + dx, y, z + dz];
  return horse().map((b) => ({
    ...b,
    name: `${prefix}${b.name}`,
    parent: b.parent === 'root' ? 'chariot' : `${prefix}${b.parent}`,
    pivot: move(b.pivot),
    cubes: [
      ...(b.cubes ?? []).map((c) => ({ ...c, origin: move(c.origin), ...(c.pivot ? { pivot: move(c.pivot) } : {}) })),
      ...(b.name === 'body' ? [{ origin: move([-4.5, 20, -10.5]), size: [9, 2, 1], mat: 'gold' }] : []),
    ],
  }));
}

/** Wheels, floor, the curved front and the pole (the chariot faces -z). */
function chariotCubes() {
  const cubes = [];
  for (const x of [9, -11]) {
    cubes.push(
      // A six-spoked wheel: rim and hub.
      { origin: [x, 0, -6], size: [2, 2, 12], mat: 'wood' },
      { origin: [x, 10, -6], size: [2, 2, 12], mat: 'wood' },
      { origin: [x, 2, -8], size: [2, 8, 2], mat: 'wood' },
      { origin: [x, 2, 6], size: [2, 8, 2], mat: 'wood' },
      { origin: [x, 5, -1], size: [2, 2, 2], mat: 'gold' },
      { origin: [x + 0.5, 2, -0.5], size: [1, 8, 1], mat: 'spoke' },
      { origin: [x + 0.5, 5.5, -6], size: [1, 1, 12], mat: 'spoke' },
    );
  }
  cubes.push(
    { origin: [-9, 5, -8], size: [18, 2, 14], mat: 'wood' },
    // The curved front and low sides, faced with gold, with a red leather rail.
    { origin: [-9, 7, -10], size: [18, 10, 2], mat: 'paint' },
    { origin: [-9, 17, -10], size: [18, 1, 2], mat: 'gold' },
    { origin: [-9, 7, -8], size: [2, 7, 12], mat: 'paint' },
    { origin: [7, 7, -8], size: [2, 7, 12], mat: 'paint' },
    // A quiver of arrows on the side.
    { origin: [9, 9, -6], size: [2, 8, 3], mat: 'quiver' },
    // The pole to the horses, and the yoke.
    { origin: [-0.5, 12, -36], size: [1, 1, 26], mat: 'wood' },
    { origin: [-9, 17, -34], size: [18, 1, 1], mat: 'gold' },
  );
  return cubes;
}

const LEGS = ['leg_fl', 'leg_fr', 'leg_bl', 'leg_br'];
const TEAM = ['h1_', 'h2_'];

function swing(length, amp, offset, n = 8) {
  const out = {};
  for (let k = 0; k <= n; k++) out[r((k / n) * length).toFixed(2)] = [r(amp * Math.sin(((k / n) + offset) * Math.PI * 2)), 0, 0];
  return out;
}

export const chariot = {
  id: 'war_chariot',
  name: 'War Chariot',
  size: [1.4, 1.2],
  health: 30,
  // Bedrock movement value (Java: the driving speed in Chariot.java, from rules.json).
  speed: 0.32,
  // Seats in blocks: the driver in front, a passenger behind.
  seats: [[0, 0.5, -0.1], [0, 0.5, 0.35]],
  model: {
    bones: [
      { name: 'root', pivot: [0, 0, 0] },
      { name: 'chariot', parent: 'root', pivot: [0, 0, 0], cubes: chariotCubes() },
      ...harnessed('h1_', 6, -44),
      ...harnessed('h2_', -6, -44),
    ],
  },
  materials: {
    hide: { base: '#f0ece4', layers: [fur(0.08), mottle(0.06), underside('#d8d0c0', { y: 15 })] },
    mane: { base: '#2a2420', layers: [fur(0.2)] },
    plume: { base: '#c8261c', layers: [fur(0.2)] },
    cloth: { base: '#c8261c', layers: [region('#e8b830', ({ p }) => Math.round(p[1]) % 3 === 0)] },
    leg: { base: '#e8e4dc', layers: [fur(0.08)] },
    hoof: '#3a3028',
    gold: { base: '#e8b830', layers: [mottle(0.08)] },
    wood: { base: '#8a5a32', layers: [mottle(0.1)] },
    spoke: { base: '#6a4426', layers: [mottle(0.1)] },
    quiver: { base: '#b02a1e', layers: [region('#e8b830', ({ p }) => Math.round(p[1]) % 3 === 0)] },
    paint: { base: '#e8b830', layers: [mottle(0.06), region('#1f4f9a', ({ face, j, fh }) => face !== 'top' && face !== 'bottom' && (j === 2 || j === fh - 3)), region('#b02a1e', ({ face, j }) => face !== 'top' && face !== 'bottom' && j === 1)] },
  },
  anims: {
    idle: {
      loop: true, animation_length: 4,
      bones: Object.fromEntries(TEAM.flatMap((t, k) => [
        [`${t}head`, { rotation: { '0.0': [0, 0, 0], [k ? '1.5' : '1.0']: [8, 0, 0], [k ? '2.5' : '2.0']: [0, 0, 0], '4.0': [0, 0, 0] } }],
        [`${t}tail`, { rotation: { '0.0': [30, 0, 0], '0.5': [30, 0, 15], '1.0': [30, 0, 0], '4.0': [30, 0, 0] } }],
      ])),
    },
    move: {
      loop: true, animation_length: 0.5,
      bones: {
        chariot: { rotation: { '0.0': [0, 0, -1], '0.25': [0, 0, 1], '0.5': [0, 0, -1] } },
        ...Object.fromEntries(TEAM.flatMap((t, k) => [
          ...LEGS.map((leg) => [`${t}${leg}`, { rotation: swing(0.5, leg[4] === 'f' ? 45 : -40, (leg.endsWith('r') ? 0.1 : 0) + k * 0.25) }]),
          [`${t}head`, { rotation: swing(0.5, 6, k * 0.25) }],
        ])),
      },
    },
  },
};
