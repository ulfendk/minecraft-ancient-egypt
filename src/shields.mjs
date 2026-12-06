// The Egyptian shields: tall, round-topped, of cowhide stretched over a wooden frame,
// with a bronze boss and a rawhide rim. One design function paints them everywhere -
// the shield you carry (its icon and its 3D model in your hand), the shields on the
// guards' arms and the ones hanging on the walls of houses and temples - so they all agree.
//
// A design gives the colour at (u, v) on the face: v runs from -1 (the foot) to 1 (the
// top of the arch), u to the right; the shield is SHIELD_WIDTH across either side of
// the middle, and (0, 0) is the boss.
import { PNG } from 'pngjs';

import { hex } from './lib/texture.mjs';

const RIM = '#5a3a22';
const BOSS = '#a8702a';
const BOSS_HI = '#e0a848';

/** Half the shield's width, as a share of its half height. */
export const SHIELD_WIDTH = 0.66;
/** Where the round top starts (v). */
const ARCH = 1 - SHIELD_WIDTH;

/** Half the width of the shield at height v (0 outside it). */
export function shieldHalfWidth(v) {
  if (v < -1 || v > 1) return 0;
  if (v <= ARCH) return SHIELD_WIDTH;
  const t = (v - ARCH) / SHIELD_WIDTH;
  return SHIELD_WIDTH * Math.sqrt(Math.max(0, 1 - t * t));
}

/** How far out (u, v) is: 0 at the middle, 1 at the edge, more outside. */
export function shieldEdge(u, v) {
  if (v <= ARCH) return Math.max(Math.abs(u) / SHIELD_WIDTH, -v);
  return Math.hypot(u / SHIELD_WIDTH, (v - ARCH) / SHIELD_WIDTH);
}

const dist = (u, v, cu, cv) => Math.hypot(u - cu, v - cv);

/** The Eye of Horus (the wedjat), facing right, in a box about 1.2 wide. */
function wedjat(u, v) {
  const eye = ((u - 0.02) / 0.42) ** 2 + ((v - 0.18) / 0.16) ** 2 < 1;
  const pupil = dist(u, v, 0.04, 0.18) < 0.11;
  const brow = v > 0.42 && v < 0.5 && Math.abs(u) < 0.46;
  const tail = u > 0.3 && u < 0.56 && Math.abs(v - 0.16 + (u - 0.3) * 0.1) < 0.035;
  // The teardrop straight down, and the spiral curling back.
  const drop = Math.abs(u + 0.02) < 0.04 && v < 0.04 && v > -0.42;
  const curl = Math.abs(dist(u, v, 0.18, -0.36) - 0.14) < 0.035 && v < -0.22 + (u > 0.18 ? 0.2 : 0) && u > 0.02;
  return { line: (eye && !pupil && (Math.abs(((u - 0.02) / 0.42) ** 2 + ((v - 0.18) / 0.16) ** 2 - 1) < 0.35)) || brow || tail || drop || curl, pupil, white: eye && !pupil };
}

/** A scarab beetle, wings closed, its front legs pushing a sun. */
function scarab(u, v) {
  const body = (u / 0.3) ** 2 + ((v + 0.12) / 0.38) ** 2 < 1;
  const head = (u / 0.16) ** 2 + ((v - 0.32) / 0.1) ** 2 < 1;
  const legs = [[-1, 1], [1, 1]].some(([s]) => Math.abs(v - 0.0 - Math.abs(u) * 0.4) < 0.035 && Math.abs(u) > 0.25 && Math.abs(u) < 0.5 && s)
    || (Math.abs(v + 0.3 + Math.abs(u) * 0.3) < 0.035 && Math.abs(u) > 0.22 && Math.abs(u) < 0.45);
  const split = Math.abs(u) < 0.025 && v < 0.2 && v > -0.48;
  const sun = dist(u, v, 0, 0.58) < 0.15;
  return { beetle: (body || head || legs) && !split, sun };
}

/** The painted designs (without rim and boss). */
export const SHIELD_DESIGNS = {
  // Plain cowhide: white with brown patches.
  cowhide: (u, v) => {
    const spot = [[0.3, 0.5, 0.22], [-0.25, -0.2, 0.25], [0.2, -0.6, 0.18], [-0.35, 0.65, 0.14], [0.45, 0.05, 0.12]].some(([cu, cv, r]) => dist(u, v, cu, cv) < r + 0.05 * Math.sin(u * 17 + v * 11));
    return spot ? '#6a3e22' : '#ece2cc';
  },
  // The Eye of Horus, black and white on blue.
  eye_of_horus: (u, v) => {
    const e = wedjat(u, v + 0.1);
    if (e.pupil) return '#141418';
    if (e.line) return '#141418';
    if (e.white) return '#f4f0e4';
    return '#1f4f9a';
  },
  // The sun of Ra: a gold disc with rays, on red.
  sun_of_ra: (u, v) => {
    const r = dist(u, v, 0, 0.12);
    if (r < 0.34) return r < 0.26 ? '#f0c030' : '#c88a18';
    const a = Math.atan2(v - 0.12, u);
    if (r < 0.62 && Math.floor(((a + Math.PI) / (Math.PI * 2)) * 16) % 2 === 0) return '#f0c030';
    return '#a8261c';
  },
  // A dark blue scarab and its sun on gold.
  scarab: (u, v) => {
    const s = scarab(u, v);
    if (s.sun) return '#c8261c';
    if (s.beetle) return '#1a2a6a';
    return '#e0b030';
  },
  // The tomb robbers': black and dull red stripes.
  robber: (u, v) => (Math.floor((v + 1) * 4) % 2 === 0 ? '#1a1614' : '#6a1a14'),
  // Faced with the scales of Apophis, the serpent of chaos: purple and black.
  apophis: (u, v) => {
    const row = Math.floor((v + 1) * 6), col = Math.floor((u + 1) * 6 + (row % 2) * 0.5);
    const fu = (u + 1) * 6 + (row % 2) * 0.5 - col, fv = (v + 1) * 6 - row;
    return fv < 0.25 || Math.abs(fu - 0.5) > 0.42 ? '#1a0e20' : fv > 0.7 ? '#8a4aa8' : '#4a2462';
  },
};

/** The whole face: rim, boss and the painted design. */
export function shieldColor(design, u, v) {
  if (shieldEdge(u, v) > 0.88) return RIM;
  const r = Math.hypot(u, v);
  if (r < 0.14) return u + v > 0.08 ? BOSS_HI : BOSS;
  return SHIELD_DESIGNS[design](u, v);
}

/**
 * A texture layer painting a design on the front (and back) of shield cubes centred
 * at (cx, cy) with half height r pixels, facing -z (the front of a model).
 */
export const shieldLayer = (design, { cx, cy, r, axis = 'z' }) => (c, { p, face }) => {
  const sideways = axis === 'x';
  const front = sideways ? face === 'left' || face === 'right' : face === 'front' || face === 'back';
  if (!front) return hex(RIM);
  const u = sideways ? (p[2] - cx) / r : (p[0] - cx) / r;
  return hex(shieldColor(design, u, (p[1] - cy) / r));
};

/**
 * A shield made of cubes: rows of the round-topped shape, `r` pixels up and down from
 * the middle, one pixel thick, standing in the x-y plane at z, with the boss standing
 * out in front.
 */
export function shieldCubes({ cx, cy, at, r, mat = 'shield', boss = 'boss', out = -1, thick = 1 }) {
  const cubes = [];
  for (let k = -r; k < r; k++) {
    const half = Math.round(r * shieldHalfWidth((k + 0.5) / r));
    if (!half) continue;
    cubes.push({ origin: [cx - half, cy + k, at], size: [2 * half, 1, thick], mat });
  }
  const b = Math.max(1, Math.round(r / 4));
  cubes.push({ origin: [cx - b / 2, cy - b / 2, out < 0 ? at - 1 : at + thick], size: [b, b, 1], mat: boss });
  return cubes;
}

/** The materials a shield's cubes need, painted with `design`. */
export function shieldMaterials(design, geometry, { mat = 'shield', boss = 'boss' } = {}) {
  return {
    [mat]: { base: RIM, shading: 0.04, layers: [shieldLayer(design, geometry)] },
    [boss]: { base: BOSS, layers: [(c, { face }) => hex(face === 'front' || face === 'top' || face === 'left' ? BOSS_HI : BOSS)] },
  };
}

/** A 16 x 16 painting of a shield (the item icon, and the wall shield's texture). */
export function shieldPicture(design, { size = 16, margin = 0.5 } = {}) {
  const png = new PNG({ width: size, height: size });
  png.data.fill(0);
  const R = size / 2 - margin;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5 - size / 2) / R, v = (size / 2 - y - 0.5) / R;
      if (shieldEdge(u, v) > 1) continue;
      png.data.set(hex(shieldColor(design, u, v)), (y * size + x) * 4);
    }
  return PNG.sync.write(png);
}

/**
 * Numbers for blocking, both editions. Players block hits from the front while they
 * hold a shield up (Java: use it; Bedrock: sneak with it in either hand); a guard
 * with a shield turns a hit from the front aside now and then.
 */
export const BLOCKING = {
  // How wide "the front" is: degrees either side of where you face.
  arc: 100,
  // The chance a guard's shield takes a blow from the front.
  mobChance: 0.4,
  durability: 336,
  // A blocked blow wears the shield by this much per point of damage (at least 1).
  wear: 1,
};

export const SHIELD_NAMES = {
  cowhide: ['Cowhide Shield', 'Kohudsskjold'],
  eye_of_horus: ['Eye of Horus Shield', 'Horusøje-skjold'],
  sun_of_ra: ['Sun of Ra Shield', 'Ra-solskjold'],
  scarab: ['Scarab Shield', 'Skarabæskjold'],
  robber: ['Robber Shield', 'Røverskjold'],
  apophis: ['Apophis Scale Shield', 'Apofis-skælskjold'],
};

/** Shields you can carry: the cowhide one, and the painted ones (a cowhide shield and dye). */
export const SHIELDS = Object.keys(SHIELD_NAMES).map((design) => ({ id: `${design}_shield`, design }));
