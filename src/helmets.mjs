// Headwear you can wear: the Nemes headdress of the pharaohs, the Double Crown of
// Upper and Lower Egypt, the Blue War Crown, the queens' Vulture Crown, the jackal
// mask of Anubis and the plain linen Khat. They are head armour, and the people of
// the add-on wear the same cubes (src/creatures/egyptians.mjs). Each is a small 3D
// model around a head in Bedrock player pixels: the head is the box x -4..4,
// y top-8..top, z -4..4, facing -z.
//
// Bedrock wears the model as an attachable bound to the player's head bone
// (tools/build.mjs); Java draws the same cubes as the item's model when it is on
// someone's head (tools/java.mjs converts them to block-model elements).
import { mottle, region } from './lib/texture.mjs';

/** The cobra (uraeus) rearing on the brow. */
export function uraeus(top, { mat = 'gold', z = -4.5, y = top - 3 } = {}) {
  return [
    { origin: [-0.5, y, z - 1], size: [1, 3, 1], mat },
    { origin: [-1, y + 2, z - 1.5], size: [2, 1, 1], mat },
  ];
}

/** The Nemes: a striped linen headcloth over the brow, lappets down the chest and a tail behind. */
export function nemes(top, { mat = 'nemes', band = 'gold' } = {}) {
  return [
    { origin: [-4.5, top - 2, -4.5], size: [9, 3, 9], mat },
    { origin: [-4.5, top - 3, -4.6], size: [9, 1, 1], mat: band },
    // Wings of cloth behind the ears, widening down to the shoulders.
    { origin: [-5.5, top - 8, -2], size: [1, 7, 6], mat },
    { origin: [4.5, top - 8, -2], size: [1, 7, 6], mat },
    // The lappets hanging in front of the shoulders.
    { origin: [-5.5, top - 13, -3], size: [2, 6, 1], mat },
    { origin: [3.5, top - 13, -3], size: [2, 6, 1], mat },
    // The tail gathered at the back.
    { origin: [-2.5, top - 11, 4], size: [5, 9, 2], mat },
    ...uraeus(top, { mat: band }),
  ];
}

/** The Double Crown: the tall white crown of the south inside the red crown of the north. */
export function doubleCrown(top, { white = 'white', red = 'red', gold = 'gold' } = {}) {
  return [
    // The red crown: a band round the head and its tall back.
    { origin: [-4.5, top - 3, -4.5], size: [9, 4, 9], mat: red },
    { origin: [-4.5, top + 1, 2.5], size: [9, 7, 2], mat: red },
    // Its curl rising at the front.
    { origin: [-3, top, -4.5], size: [1, 4, 1], mat: gold },
    { origin: [-3, top + 3, -6], size: [1, 1, 2], mat: gold },
    // The white crown, a tall rounded cone ending in a bulb.
    { origin: [-3, top + 1, -3], size: [6, 4, 6], mat: white },
    { origin: [-2, top + 5, -2], size: [4, 4, 4], mat: white },
    { origin: [-1.5, top + 9, -1.5], size: [3, 2, 3], mat: white },
    ...uraeus(top, { mat: gold }),
  ];
}

/** The Blue Crown (khepresh): a tall rounded war helmet studded with gold. */
export function blueCrown(top, { mat = 'blue', gold = 'gold' } = {}) {
  return [
    { origin: [-4.5, top - 3, -4.5], size: [9, 4, 9], mat },
    { origin: [-4.5, top + 1, -3.5], size: [9, 3, 8], mat },
    { origin: [-3.5, top + 4, -2.5], size: [7, 2, 7], mat },
    { origin: [-2, top + 6, -1], size: [4, 1, 5], mat },
    // Streamers at the back.
    { origin: [-2, top - 8, 4.5], size: [1, 6, 1], mat: 'red' },
    { origin: [1, top - 8, 4.5], size: [1, 6, 1], mat: 'red' },
    ...uraeus(top, { mat: gold }),
  ];
}

/** The Vulture Crown: a gold vulture with its wings folded down the sides of the head. */
export function vultureCrown(top, { gold = 'gold', wing = 'wing' } = {}) {
  return [
    { origin: [-4.5, top - 1, -4.5], size: [9, 2, 9], mat: gold },
    { origin: [-5, top - 8, -3], size: [1, 7, 7], mat: wing },
    { origin: [4, top - 8, -3], size: [1, 7, 7], mat: wing },
    { origin: [-4.5, top - 6, 4], size: [9, 5, 1], mat: wing },
    // The vulture's head on the brow, and the tall modius on top.
    { origin: [-1, top - 2, -6], size: [2, 2, 2], mat: gold },
    { origin: [-0.5, top - 3, -6.5], size: [1, 1, 1], mat: 'beak' },
    { origin: [-3, top + 0.5, -3], size: [6, 2, 6], mat: gold },
    { origin: [-3.5, top + 2.5, -3.5], size: [7, 1, 7], mat: 'lapis' },
  ];
}

/** The jackal mask of Anubis, worn by his priests: a black head with tall ears and a long snout. */
export function anubisMask(top, { mat = 'jackal', gold = 'gold', inner = 'ear' } = {}) {
  return [
    { origin: [-4.5, top - 8.5, -4.5], size: [9, 9, 9], mat, marks: [
      { face: 'front', x: 1, y: 3, w: 2, h: 1, color: '#e8b830' },
      { face: 'front', x: 6, y: 3, w: 2, h: 1, color: '#e8b830' },
    ] },
    { origin: [-2, top - 7, -9.5], size: [4, 3, 5], mat },
    { origin: [-1, top - 5, -9.8], size: [2, 1, 1], mat: 'nose' },
    // Tall ears, gold inside.
    { origin: [-4, top + 0.5, -1], size: [2, 6, 2], mat },
    { origin: [2, top + 0.5, -1], size: [2, 6, 2], mat },
    { origin: [-3.5, top + 1.5, -1.1], size: [1, 4, 0], mat: inner },
    { origin: [2.5, top + 1.5, -1.1], size: [1, 4, 0], mat: inner },
    // A gold band round the neck.
    { origin: [-4.5, top - 9, -4.5], size: [9, 1, 9], mat: gold, inflate: 0.1 },
  ];
}

/** The Khat: a plain linen headcloth, tied at the back in a bag. */
export function khat(top, { mat = 'linen', band = 'band' } = {}) {
  return [
    { origin: [-4.5, top - 3, -4.5], size: [9, 4, 9], mat },
    { origin: [-4.5, top - 3.5, -4.5], size: [9, 1, 9], mat: band, inflate: 0.1 },
    { origin: [-3.5, top - 8, 4], size: [7, 6, 2], mat },
  ];
}

const TOP = 32;
const head = (cubes) => ({ bones: [{ name: 'head', pivot: [0, 24, 0], cubes }] });

export const GOLD = { base: '#e8b830', layers: [mottle(0.08, { scale: 2 })] };
const stripes = (a, b) => ({ base: a, layers: [region(b, ({ p, face }) => face !== 'top' && Math.floor(p[1]) % 2 === 0), region(b, ({ p, face }) => face === 'top' && Math.floor(p[0]) % 2 === 0)] });

export const NEMES_MATERIALS = { nemes: stripes('#1f3f8a', '#e8b830'), gold: GOLD };
export const DOUBLE_CROWN_MATERIALS = {
  white: { base: '#f0ece0', layers: [mottle(0.04)] },
  red: { base: '#b02a1e', layers: [mottle(0.06)] },
  gold: GOLD,
};
export const BLUE_CROWN_MATERIALS = {
  blue: { base: '#1e3a8a', layers: [mottle(0.05), region('#e8b830', ({ i, j }) => (i * 3 + j * 2) % 7 === 0)] },
  red: '#b02a1e',
  gold: GOLD,
};
export const VULTURE_MATERIALS = {
  gold: GOLD,
  wing: { base: '#e8b830', layers: [region('#1f4f9a', ({ p }) => Math.floor(p[1]) % 2 === 0), region('#b02a1e', ({ p }) => Math.floor(p[1]) % 4 === 1)] },
  beak: '#3a2a1a',
  lapis: '#1f3f8a',
};
export const ANUBIS_MATERIALS = { jackal: { base: '#18161a', layers: [mottle(0.06)] }, gold: GOLD, ear: '#e8b830', nose: '#0a0a0a' };
export const KHAT_MATERIALS = { linen: { base: '#ece4cc', layers: [mottle(0.05), region('#d8cfb2', ({ p }) => Math.floor(p[1] * 2) % 3 === 0)] }, band: '#b02a1e' };

export const HELMETS = {
  nemes: { name: 'Nemes Headdress', armor: 2, model: head(nemes(TOP)), materials: NEMES_MATERIALS },
  double_crown: { name: 'Double Crown', armor: 3, model: head(doubleCrown(TOP)), materials: DOUBLE_CROWN_MATERIALS },
  blue_crown: { name: 'Blue War Crown', armor: 3, model: head(blueCrown(TOP)), materials: BLUE_CROWN_MATERIALS },
  vulture_crown: { name: 'Vulture Crown', armor: 2, model: head(vultureCrown(TOP)), materials: VULTURE_MATERIALS },
  anubis_mask: { name: 'Anubis Mask', armor: 2, model: head(anubisMask(TOP)), materials: ANUBIS_MATERIALS },
  khat: { name: 'Linen Khat', armor: 1, model: head(khat(TOP)), materials: KHAT_MATERIALS },
};
