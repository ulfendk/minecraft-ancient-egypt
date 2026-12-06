// The blocks: the great stone blocks the pyramids are built of, mud brick for houses,
// hieroglyph walls, lotus columns, the golden capstone, papyrus, palms and blue faience,
// and the painted shields that hang on walls.
//
// The great blocks (kind 'big') are two blocks wide, high and deep: each block knows
// which corner of its great block it is from where it stands (even or odd x, y and z,
// the block states qx, qy and qz), and each face shows that quarter of one big painted
// stone. Lay them anywhere and the wall reads as huge ashlar courses, a joint every
// two blocks. (Bedrock: scripts/blocks.js sets the states when one is placed; Java:
// BigBlock.java; the structures set them as they are laid out.)
//
// Textures are painted here; tools/build.mjs and tools/java.mjs turn each spec into
// the Bedrock block JSON (and geometry) and the Java blockstates and models.
import { PNG } from 'pngjs';

import { NS } from './lib/constants.mjs';
import { hex, mix, noise3, shade } from './lib/texture.mjs';
import { SHIELD_NAMES, shieldPicture } from './shields.mjs';

// ---------------------------------------------------------------- textures

const css = (c) => `#${c.slice(0, 3).map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
const tone = (c, f) => css(shade(hex(c), f));
const mixCss = (a, b, t) => css(mix(hex(a), hex(b), t));
const grain = (x, y, seed) => noise3(x * 0.9, y * 0.9, seed * 7.3);

/** A 16x16 texture from fn(x, y) -> colour (null = transparent). */
export function paint(fn, size = 16) {
  const png = new PNG({ width: size, height: size });
  png.data.fill(0);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const c = fn(x, y);
      if (c) png.data.set(hex(c), (y * size + x) * 4);
    }
  return PNG.sync.write(png);
}

/** Hieroglyphs, as 3 x 4 strokes: an owl, a reed, water, a mouth, an eye, a loaf, a viper, a leg. */
const GLYPHS = [
  ['XX.', 'XXX', '.XX', 'X.X'],
  ['.X.', 'XX.', '.X.', '.X.'],
  ['...', 'X.X', '.X.', '...'],
  ['...', 'XXX', 'X.X', 'XXX'],
  ['.X.', 'XXX', '.X.', '..X'],
  ['...', '.X.', 'XXX', 'XXX'],
  ['X..', '.X.', '..X', 'XXX'],
  ['.X.', '.X.', '.X.', 'XX.'],
];
const glyphAt = (k, cx, cy) => GLYPHS[((k % GLYPHS.length) + GLYPHS.length) % GLYPHS.length][cy]?.[cx] === 'X';

/** One great stone, 32 x 32: the stone with a joint along its top and left edges. */
function greatStone(base, { seed, joint, vein = null }) {
  return (x, y) => {
    if (x === 0 || y === 0) return tone(joint, 0.95 + grain(x, y, seed + 2) * 0.1);
    const n = grain(x * 0.5, y * 0.5, seed), fine = grain(x * 2.1, y * 2.1, seed + 1);
    let c = tone(base, 0.9 + n * 0.12 + fine * 0.06);
    if (vein && Math.abs(Math.sin(x * 0.21 + y * 0.13 + n * 3)) < 0.05) c = tone(vein, 0.95);
    return c;
  };
}

/** The four quarters of a great stone: tl, tr, bl, br (texture top-left, from the viewer). */
function quarters(fn) {
  const out = {};
  for (const [name, ox, oy] of [['tl', 0, 0], ['tr', 16, 0], ['bl', 0, 16], ['br', 16, 16]]) out[name] = paint((x, y) => fn(x + ox, y + oy));
  return out;
}

export const BIG_STONES = {
  great_limestone: greatStone('#e4d8b8', { seed: 3, joint: '#a8987a' }),
  great_granite: greatStone('#b0605a', { seed: 5, joint: '#6a3430', vein: '#e0a8a0' }),
  casing_stone: greatStone('#f4eee0', { seed: 7, joint: '#d0c6b0' }),
};

export const TEXTURES = {
  // Sun-dried mud bricks in courses, the grey-brown of Nile silt with straw in it.
  mud_brick: paint((x, y) => {
    const row = Math.floor(y / 4), off = row % 2 ? 4 : 0;
    if (y % 4 === 3 || (x + off) % 8 === 7) return tone('#6a5a44', 0.9 + grain(x, y, 4) * 0.1);
    const n = grain(x, y, 2);
    if (grain(x * 3, y * 3, 9) > 0.86) return '#c8a858';
    return tone('#8a7458', 0.88 + n * 0.18);
  }),
  // Sandstone cut with hieroglyphs in columns, the signs dark in the stone.
  hieroglyph_wall: paint((x, y) => {
    const stone = tone('#d8c08a', 0.88 + grain(x, y, 11) * 0.16);
    if (x === 0 || x === 8) return tone('#a88a5a', 0.95);
    const col = Math.floor(x / 8), cx = (x % 8) - 2, cy = y % 5;
    if (cx >= 0 && cx < 3 && cy < 4 && glyphAt(col * 3 + Math.floor(y / 5), cx, cy)) return '#5a4026';
    return stone;
  }),
  // A painted frieze: a band of blue and red signs on white over a dado of stripes.
  hieroglyph_frieze: paint((x, y) => {
    if (y < 2) return y === 0 ? '#1f4f9a' : '#e8b830';
    if (y > 12) return ['#b02a1e', '#e8b830', '#1f4f9a'][(y - 13) % 3];
    const bg = tone('#f0e8d0', 0.94 + grain(x, y, 13) * 0.08);
    const k = Math.floor(x / 4), cx = (x % 4) - 0.5, cy = y - 4;
    if (cx >= 0 && cx < 3 && cy >= 0 && cy < 4 && glyphAt(k * 5 + 1, Math.floor(cx), cy)) return k % 2 ? '#b02a1e' : '#1f4f9a';
    if (cx >= 0 && cx < 3 && cy >= 5 && cy < 9 && glyphAt(k * 3 + 2, Math.floor(cx), cy - 5)) return k % 2 ? '#1f4f9a' : '#2a8a6a';
    return bg;
  }),
  // A cartouche: a king's name in an oval ring of gold on sandstone.
  cartouche_wall: paint((x, y) => {
    const stone = tone('#d8c08a', 0.9 + grain(x, y, 15) * 0.14);
    const e = ((x - 7.5) / 5) ** 2 + ((y - 7.5) / 7) ** 2;
    if (Math.abs(e - 1) < 0.22 || (y === 15 && x > 3 && x < 12)) return '#e8b830';
    if (e < 0.8) {
      const cx = x - 6, cy = (y - 2) % 4;
      if (cx >= 0 && cx < 3 && y > 1 && y < 14 && glyphAt(Math.floor((y - 2) / 4) + 4, cx, cy)) return '#1f3f8a';
      return tone('#f0e0b0', 0.95);
    }
    return stone;
  }),
  // A column shaft, ribbed like a bundle of reeds, with painted bands.
  lotus_column: paint((x, y) => {
    if (y === 0 || y === 15) return '#1f4f9a';
    if (y === 1 || y === 14) return '#e8b830';
    if (y === 2 || y === 13) return '#b02a1e';
    const rib = x % 4 === 0 ? 0.82 : x % 4 === 2 ? 1.06 : 0.96;
    return tone('#e0cc98', rib * (0.94 + grain(x, y, 17) * 0.08));
  }),
  // The golden capstone (pyramidion).
  golden_capstone: paint((x, y) => {
    const n = grain(x, y, 19);
    if (x === 0 || y === 0 || x === 15 || y === 15) return '#b8861a';
    return tone('#f0c030', 0.92 + n * 0.16);
  }),
  // A bundle of papyrus stems, tied with a band.
  papyrus_bundle: paint((x, y) => {
    if (y === 5 || y === 10) return '#8a6a3a';
    return x % 2 === 0 ? tone('#7aa040', 0.9 + grain(x, y, 21) * 0.12) : tone('#5a8a2a', 0.9 + grain(x, y, 22) * 0.12);
  }),
  // A palm trunk: overlapping scales of old frond bases.
  palm_trunk: paint((x, y) => {
    const row = Math.floor(y / 3), off = row % 2 ? 2 : 0;
    if (y % 3 === 2) return tone('#4a3a22', 0.95);
    if ((x + off) % 4 === 0) return tone('#5a4428', 0.95);
    return tone('#8a6a3e', 0.88 + grain(x, y, 23) * 0.16);
  }),
  // Palm fronds: long green blades with gaps to see through.
  palm_fronds: paint((x, y) => {
    const blade = Math.abs(((x + y * 0.6) % 4) - 2) < 1.1 || Math.abs(((x - y * 0.6 + 16) % 5) - 2.5) < 0.8;
    if (!blade) return null;
    return tone('#4a8a2a', 0.82 + grain(x * 1.5, y * 1.5, 25) * 0.3);
  }),
  // Blue faience tiles, glazed, in a grid of gold-edged squares.
  faience_tiles: paint((x, y) => {
    if (x % 8 === 0 || y % 8 === 0) return '#c8a050';
    const n = grain(x * 2, y * 2, 27);
    return n > 0.82 ? '#7ac8d8' : tone('#2a88a8', 0.88 + n * 0.2);
  }),
};

/** Each great stone whole, 32 x 32 (for the website). */
export const BIG_PICTURES = Object.fromEntries(Object.entries(BIG_STONES).map(([id, fn]) => [id, paint(fn, 32)]));

for (const [id, fn] of Object.entries(BIG_STONES)) {
  for (const [q, png] of Object.entries(quarters(fn))) TEXTURES[`${id}_${q}`] = png;
}

// ---------------------------------------------------------------- the blocks

/** The wall shields: a painted shield to hang on a wall, one per design. */
export const WALL_SHIELDS = ['cowhide', 'eye_of_horus', 'sun_of_ra', 'scarab'];
for (const d of WALL_SHIELDS) TEXTURES[`${d}_wall_shield`] = shieldPicture(d);

/**
 * kind: cube (full block), big (a corner of a great 2 x 2 x 2 stone), leaves (a full block
 * you can see through), wall (a plate against a wall, on one of four sides).
 * sound: Bedrock block sound; javaSound: the Java SoundType; color: map colour.
 */
export const blocks = [
  { id: 'great_limestone', name: 'Great Limestone Block', kind: 'big', tex: 'great_limestone', sound: 'stone', javaSound: 'STONE', color: '#e4d8b8', hardness: 2.0 },
  { id: 'great_granite', name: 'Great Granite Block', kind: 'big', tex: 'great_granite', sound: 'stone', javaSound: 'STONE', color: '#b0605a', hardness: 3.0 },
  { id: 'casing_stone', name: 'Casing Stone', kind: 'big', tex: 'casing_stone', sound: 'stone', javaSound: 'STONE', color: '#f4eee0', hardness: 2.0 },
  { id: 'mud_brick', name: 'Mud Brick', kind: 'cube', tex: 'mud_brick', sound: 'stone', javaSound: 'MUD_BRICKS', color: '#8a7458', hardness: 1.5 },
  { id: 'hieroglyph_wall', name: 'Hieroglyph Wall', kind: 'cube', tex: 'hieroglyph_wall', sound: 'stone', javaSound: 'STONE', color: '#d8c08a', hardness: 1.5 },
  { id: 'hieroglyph_frieze', name: 'Hieroglyph Frieze', kind: 'cube', tex: 'hieroglyph_frieze', sound: 'stone', javaSound: 'STONE', color: '#f0e8d0', hardness: 1.5 },
  { id: 'cartouche_wall', name: 'Cartouche Wall', kind: 'cube', tex: 'cartouche_wall', sound: 'stone', javaSound: 'STONE', color: '#d8c08a', hardness: 1.5 },
  { id: 'lotus_column', name: 'Lotus Column', kind: 'cube', tex: 'lotus_column', sound: 'stone', javaSound: 'STONE', color: '#e0cc98', hardness: 1.5 },
  { id: 'golden_capstone', name: 'Golden Capstone', kind: 'cube', tex: 'golden_capstone', sound: 'stone', javaSound: 'METAL', color: '#f0c030', hardness: 3.0 },
  { id: 'faience_tiles', name: 'Faience Tiles', kind: 'cube', tex: 'faience_tiles', sound: 'stone', javaSound: 'STONE', color: '#2a88a8', hardness: 1.5 },
  { id: 'papyrus_bundle', name: 'Papyrus Bundle', kind: 'cube', tex: 'papyrus_bundle', sound: 'grass', javaSound: 'GRASS', color: '#6a9a3a', hardness: 0.5 },
  { id: 'palm_trunk', name: 'Palm Trunk', kind: 'cube', tex: 'palm_trunk', sound: 'wood', javaSound: 'WOOD', color: '#8a6a3e', hardness: 2.0 },
  { id: 'palm_fronds', name: 'Palm Fronds', kind: 'leaves', tex: 'palm_fronds', sound: 'grass', javaSound: 'GRASS', color: '#4a8a2a', hardness: 0.3 },
  ...WALL_SHIELDS.map((d) => ({
    id: `${d}_wall_shield`, design: d, name: `${SHIELD_NAMES[d][0]} (Wall)`, da: `${SHIELD_NAMES[d][1]} (væg)`, kind: 'wall', tex: `${d}_wall_shield`,
    box: [1, 1, 15, 15, 15, 16], sound: 'wood', javaSound: 'WOOD', color: '#7a5230', hardness: 0.5,
  })),
];

export const blockById = Object.fromEntries(blocks.map((b) => [b.id, b]));

/** Danish names of the blocks (the wall shields carry theirs). */
export const DA_BLOCKS = {
  great_limestone: 'Stor kalkstensblok', great_granite: 'Stor granitblok', casing_stone: 'Beklædningssten', mud_brick: 'Lersten',
  hieroglyph_wall: 'Hieroglyfvæg', hieroglyph_frieze: 'Hieroglyffrise', cartouche_wall: 'Kartouchevæg', lotus_column: 'Lotussøjle',
  golden_capstone: 'Gylden topsten', faience_tiles: 'Fajancefliser', papyrus_bundle: 'Papyrusbundt', palm_trunk: 'Palmestamme', palm_fronds: 'Palmeblade',
};

/** Which side of its block a plate (a wall shield) is fixed to -> its turn about y (Bedrock, degrees). */
export const WALLS = { south: 0, east: 90, north: 180, west: 270 };

export const isPlate = (b) => b.kind === 'wall';

/**
 * Which quarter of the great stone each face of a big block shows, from the block's
 * place (px, py, pz: 0 or 1, its x, y and z even or odd). Seen from outside, a face's
 * texture runs left to right; the viewer's right is +x on the south face, -x on the
 * north, -z on the east and +z on the west. The top runs +x across and +z down.
 */
export function bigQuarter(face, px, py, pz) {
  const row = face === 'up' ? pz : face === 'down' ? 1 - pz : 1 - py;
  const col = { south: px, north: 1 - px, east: 1 - pz, west: pz, up: px, down: px }[face];
  return `${row ? 'b' : 't'}${col ? 'r' : 'l'}`;
}
export const FACES = ['north', 'south', 'east', 'west', 'up', 'down'];

/** The big block's states for a block at (x, y, z). */
export const bigStates = (x, y, z) => ({ [`${NS}:qx`]: ((x % 2) + 2) % 2, [`${NS}:qy`]: ((y % 2) + 2) % 2, [`${NS}:qz`]: ((z % 2) + 2) % 2 });

// ---------------------------------------------------------------- Bedrock

const tex = (name, render_method = 'opaque') => ({ texture: `${NS}_${name}`, render_method });

export function bedrockBlock(b) {
  const description = { identifier: `${NS}:${b.id}`, menu_category: { category: 'construction' } };
  const components = {
    'minecraft:destructible_by_mining': { seconds_to_destroy: b.hardness },
    'minecraft:destructible_by_explosion': { explosion_resistance: 6 },
    'minecraft:map_color': b.color,
    'minecraft:display_name': `tile.${NS}:${b.id}.name`,
  };
  const out = { format_version: '1.21.90', 'minecraft:block': { description, components } };
  if (b.kind === 'cube') {
    components['minecraft:geometry'] = 'minecraft:geometry.full_block';
    components['minecraft:material_instances'] = { '*': tex(b.tex) };
    if (b.id === 'papyrus_bundle') components['minecraft:flammable'] = { catch_chance_modifier: 60, destroy_chance_modifier: 20 };
  } else if (b.kind === 'big') {
    description.states = { [`${NS}:qx`]: [0, 1], [`${NS}:qy`]: [0, 1], [`${NS}:qz`]: [0, 1] };
    components['minecraft:geometry'] = 'minecraft:geometry.full_block';
    components['minecraft:material_instances'] = { '*': tex(`${b.tex}_tl`) };
    components[`${NS}:big_block`] = {};
    out['minecraft:block'].permutations = [];
    for (const px of [0, 1]) for (const py of [0, 1]) for (const pz of [0, 1]) {
      out['minecraft:block'].permutations.push({
        condition: `q.block_state('${NS}:qx') == ${px} && q.block_state('${NS}:qy') == ${py} && q.block_state('${NS}:qz') == ${pz}`,
        components: { 'minecraft:material_instances': Object.fromEntries(['*', ...FACES].map((f) => [f, tex(`${b.tex}_${bigQuarter(f === '*' ? 'south' : f, px, py, pz)}`)])) },
      });
    }
  } else if (b.kind === 'leaves') {
    components['minecraft:geometry'] = 'minecraft:geometry.full_block';
    components['minecraft:material_instances'] = { '*': tex(b.tex, 'alpha_test') };
    components['minecraft:light_dampening'] = 1;
  } else if (isPlate(b)) {
    description.traits = { 'minecraft:placement_direction': { enabled_states: ['minecraft:cardinal_direction'] } };
    const [x0, y0, z0, x1, y1, z1] = b.box;
    components['minecraft:geometry'] = `geometry.${NS}.${b.id}`;
    components['minecraft:material_instances'] = { '*': tex(b.tex, 'alpha_test') };
    components['minecraft:collision_box'] = false;
    components['minecraft:selection_box'] = { origin: [x0 - 8, y0, z0 - 8], size: [x1 - x0, y1 - y0, z1 - z0] };
    components['minecraft:light_dampening'] = 0;
    // Hung on the side of the block the player clicked.
    components['minecraft:placement_filter'] = { conditions: [{ allowed_faces: ['side'] }] };
    out['minecraft:block'].permutations = Object.entries(WALLS).map(([wall, turn]) => ({
      condition: `q.block_state('minecraft:cardinal_direction') == '${wall}'`,
      components: { 'minecraft:transformation': { rotation: [0, turn, 0] } },
    }));
  }
  return out;
}

const geometry = (id, cubes) => ({
  format_version: '1.12.0',
  'minecraft:geometry': [{
    description: { identifier: `geometry.${NS}.${id}`, texture_width: 16, texture_height: 16 },
    bones: [{ name: 'block', pivot: [0, 0, 0], cubes }],
  }],
});

/** Block geometries the blocks need (resource pack models/blocks). */
export function bedrockGeometries() {
  const plate = (b) => {
    const [x0, y0, z0, x1, y1, z1] = b.box;
    const w = x1 - x0, h = y1 - y0, d = z1 - z0;
    // Texture rows run top down: the plate's top (y1) is texture row 16 - y1.
    const front = { uv: [x0, 16 - y1], uv_size: [w, h] };
    return geometry(b.id, [{
      origin: [x0 - 8, y0, z0 - 8], size: [w, h, d],
      uv: {
        north: front, south: front,
        east: { uv: [x0, 16 - y1], uv_size: [d, h] }, west: { uv: [x1 - d, 16 - y1], uv_size: [d, h] },
        up: { uv: [x0 + 6, 16 - y1], uv_size: [w - 12, d] }, down: { uv: [x0 + 6, 16 - y0 - d], uv_size: [w - 12, d] },
      },
    }]);
  };
  return Object.fromEntries(blocks.filter(isPlate).map((b) => [`${NS}.${b.id}`, plate(b)]));
}

// ---------------------------------------------------------------- Java

const jtex = (name) => `${NS}:block/${name}`;

/** Java blockstates and block models for a block. */
export function javaBlockFiles(b) {
  const model = `${NS}:block/${b.id}`;
  const models = {};
  let states;
  if (b.kind === 'cube' || b.kind === 'leaves') {
    models[b.id] = { parent: 'minecraft:block/cube_all', textures: { all: jtex(b.tex) } };
  } else if (b.kind === 'big') {
    const variants = {};
    for (const px of [0, 1]) for (const py of [0, 1]) for (const pz of [0, 1]) {
      const name = `${b.id}_${px}${py}${pz}`;
      models[name] = {
        parent: 'minecraft:block/cube',
        textures: { particle: jtex(`${b.tex}_tl`), ...Object.fromEntries(FACES.map((f) => [f, jtex(`${b.tex}_${bigQuarter(f, px, py, pz)}`)])) },
      };
      variants[`qx=${px},qy=${py},qz=${pz}`] = { model: `${NS}:block/${name}` };
    }
    // The item shows the stone's top-left corner on every side.
    models[b.id] = { parent: 'minecraft:block/cube_all', textures: { all: jtex(`${b.tex}_tl`) } };
    states = { variants };
  } else if (isPlate(b)) {
    // Facing north (the plate's front), fixed to the wall to its south.
    const [x0, y0, z0, x1, y1, z1] = b.box;
    const front = [x0, 16 - y1, x1, 16 - y0];
    models[b.id] = {
      parent: 'minecraft:block/block',
      textures: { plate: jtex(b.tex), particle: jtex(b.tex) },
      elements: [{
        from: [x0, y0, z0], to: [x1, y1, z1],
        faces: {
          north: { uv: front, texture: '#plate' },
          south: { uv: front, texture: '#plate' },
          east: { uv: [x0 + 6, 16 - y1, x0 + 6 + z1 - z0, 16 - y0], texture: '#plate' },
          west: { uv: [x1 - 6 - (z1 - z0), 16 - y1, x1 - 6, 16 - y0], texture: '#plate' },
          up: { uv: [x0 + 6, 16 - y1, x1 - 6, 16 - y1 + z1 - z0], texture: '#plate' },
          down: { uv: [x0 + 6, 16 - y0 - (z1 - z0), x1 - 6, 16 - y0], texture: '#plate' },
        },
      }],
    };
    states = { variants: Object.fromEntries(['north', 'east', 'south', 'west'].map((f, k) => [`facing=${f}`, { model, ...(k ? { y: k * 90 } : {}) }])) };
  }
  return { models, states: states ?? { variants: { '': { model } } } };
}

export { mixCss };
