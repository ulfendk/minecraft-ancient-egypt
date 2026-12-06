// The places of the Nile, one layout each for both editions (tools/structure.mjs
// writes a Bedrock .mcstructure and a Java template):
//  - the House: a mud-brick house in the desert and savanna with a flat roof of palm
//    beams and papyrus, a date palm at the corner; a Medjay guard and a Spearman live there.
//  - the Pyramid: a true pyramid of great limestone blocks faced with white casing stone
//    and topped with a golden capstone. A passage from the north leads to the burial
//    chamber, its walls covered in hieroglyphs: a granite sarcophagus, the grave goods,
//    and the mummies who guard them.
//  - the Sphinx: a lion with a pharaoh's head lying in the sand, a stele between its
//    paws - and between them a hidden way down to a secret chamber under its body.
//  - the Hidden Tomb: cut into the rock under the desert, like the tombs of the Valley of
//    the Kings. Only a stone doorway shows above the sand; stairs lead down to a corridor
//    of hieroglyphs and a burial chamber under a ceiling of blue stars.
//  - the Sun Temple: a pylon gateway with two obelisks before it, a court of lotus
//    columns round a sacred pool, and the sanctuary where Ra, Anubis and Bastet come,
//    with the Pharaoh. Very rare; a Sun Seed raises one in front of you.
//  - the Kit: the little pyramid the Pyramid Kit builds.
// Coordinates: x east, y up, z south. Layouts give a kind of block (BLOCKS in
// tools/structure.mjs) or null to leave the world as it is. The great blocks
// ('limestone', 'granite', 'casing') take their corner of the great stone from
// where they are laid (tools/structure.mjs).
//
// Structures can't bring mobs with them on Bedrock, so marker blocks stand where the
// people are: when a player first comes near, each calls up its being and is gone
// (scripts/crew.js). The Java templates have them in them.

/** A small deterministic hash in [0, 1) so a place is the same every build. */
function hash(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const folkMap = (spec) => new Map(spec.folk.map(([id, [x, h, z]]) => [`${x},${h},${z}`, id]));

// ---------------------------------------------------------------- the house

export const HOUSE = {
  size: [13, 0, 15],
  skirt: 2, // sand under it, so it sits on uneven ground
  clear: 9,
  bedrockChance: 200,
  javaSpacing: 28,
  javaSeparation: 10,
  chest: [3, 0, 4],
  door: [6, 12], // x, z of the doorway in the south wall
  folk: [['medjay', [4, 0, 8]], ['spearman', [8, 0, 8]]],
};

export function houseLayout() {
  const H = HOUSE;
  const [sx, , sz] = H.size;
  const S = H.skirt, sy = S + H.clear;
  const folk = folkMap(H);
  const x0 = 2, x1 = 10, z0 = 2, z1 = 12, wallH = 4;
  const at = (x, y, z) => {
    const h = y - S;
    if (h < 0) return h === -1 ? 'sand' : 'sandstone';
    const who = folk.get(`${x},${h},${z}`);
    if (who) return `marker_${who}`;
    const inX = x >= x0 && x <= x1, inZ = z >= z0 && z <= z1;
    const wall = inX && inZ && (x === x0 || x === x1 || z === z0 || z === z1);
    // The flat roof: palm beams round the edge, papyrus between, a parapet of brick.
    if (h === wallH && inX && inZ) return wall ? 'mud_brick' : (x - x0) % 3 === 0 ? 'palm_trunk' : 'papyrus';
    if (h === wallH + 1 && wall && (x + z) % 2 === 0) return 'mud_brick';
    if (h < wallH && wall) {
      if (z === z1 && x === H.door[0] && h < 2) return 'air';
      if (h === 2 && ((x === x0 || x === x1) && (z === 5 || z === 9))) return 'air';
      if (h === 2 && z === z0 && (x === 4 || x === 8)) return 'air';
      if (h === 3) return 'frieze';
      return 'mud_brick';
    }
    if (inX && inZ && h < wallH) {
      // Inside: the chest, a loom (crafting table), jars (barrels), a lantern.
      if (h === 0 && x === H.chest[0] && z === H.chest[2]) return 'house_chest_east';
      if (h === 0 && x === 9 && z === 3) return 'crafting_table';
      if (h === 0 && x === 9 && (z === 10 || z === 11)) return 'barrel';
      if (h === 0 && x === 3 && z === 11) return 'lantern';
      return 'air';
    }
    // Outside: a shield on the wall by the door, a date palm, papyrus by the door.
    if (h === 1 && x === H.door[0] + 2 && z === z1 + 1) return 'shield_cowhide_north';
    if (x === 0 && z === 13) {
      if (h <= 5) return 'palm_trunk';
      if (h === 6) return 'palm_fronds';
    }
    if (h === 6 && Math.abs(x) + Math.abs(z - 13) <= 2) return 'palm_fronds';
    if (h === 5 && (Math.abs(x) === 2 || Math.abs(z - 13) === 2) && Math.abs(x) + Math.abs(z - 13) === 2) return 'palm_fronds';
    if (h === 0 && x === H.door[0] - 2 && z === z1 + 1) return 'papyrus';
    return h < H.clear - 1 ? 'air' : null;
  };
  return { size: [sx, sy, sz], at };
}

// ---------------------------------------------------------------- the pyramid

export const PYRAMID = {
  size: [33, 0, 33],
  skirt: 2,
  clear: 18,
  bedrockChance: 700,
  javaSpacing: 56,
  javaSeparation: 20,
  chest: [18, 1, 16],
  folk: [['mummy', [13, 1, 13]], ['mummy', [19, 1, 13]], ['mummy', [13, 1, 19]]],
};

export function pyramidLayout() {
  const P = PYRAMID;
  const [N, , ] = P.size;
  const S = P.skirt, sy = S + P.clear, c = (N - 1) / 2;
  const folk = folkMap(P);
  const top = c; // the capstone's layer
  const at = (x, y, z) => {
    const h = y - S;
    if (h < 0) return h === -1 ? 'sand' : 'sandstone';
    const inset = Math.max(Math.abs(x - c), Math.abs(z - c));
    const layer = c - inset; // how high the pyramid stands over this column
    if (h > layer) return h < 4 ? 'air' : null;
    if (h === top) return 'capstone';
    const who = folk.get(`${x},${h},${z}`);
    if (who) return `marker_${who}`;
    // The burial chamber: 9 x 9, four high, hieroglyphs on the walls, granite floor.
    const ch = Math.max(Math.abs(x - c), Math.abs(z - c));
    if (ch <= 4 && h >= 1 && h <= 4) {
      if (x === P.chest[0] && z === P.chest[2] && h === P.chest[1]) return 'grave_chest_west';
      // The sarcophagus in the middle, three blocks long.
      if (x === c && Math.abs(z - c) <= 1 && h === 1) return 'granite';
      if ((Math.abs(x - c) === 3 && Math.abs(z - c) === 3) && h === 1) return 'soul_lantern';
      return 'air';
    }
    if (z < c - 4 && Math.abs(x - c) <= 1 && h >= 1 && h <= 3) return 'air';
    if (ch === 5 && h >= 1 && h <= 4) return h === 4 ? 'frieze' : (x + z + h) % 3 === 0 ? 'cartouche' : 'glyph';
    if (ch <= 5 && (h === 0 || h === 5)) return h === 0 ? 'granite' : 'faience';
    // The passage from the north face, three wide and three high, lined with hieroglyphs.
    if (z < c - 4 && Math.abs(x - c) <= 1 && h >= 1 && h <= 3) return 'air';
    if (z < c - 4 && (Math.abs(x - c) === 2 || h === 4 || h === 0) && Math.abs(x - c) <= 2 && h <= 4) return inset === c - h ? 'casing' : 'glyph';
    // The face is casing stone; inside it, great limestone blocks.
    return inset >= c - h ? 'casing' : 'limestone';
  };
  return { size: [N, sy, N], at };
}

// ---------------------------------------------------------------- the sphinx

export const SPHINX = {
  size: [17, 0, 31],
  skirt: 9,
  clear: 16,
  bedrockChance: 600,
  javaSpacing: 52,
  javaSeparation: 18,
  chest: [8, -6, 16],
  folk: [['living_sphinx', [8, 0, 0]], ['mummy', [6, -6, 14]]],
};

export function sphinxLayout() {
  const P = SPHINX;
  const [sx, , sz] = P.size;
  const S = P.skirt, sy = S + P.clear;
  const folk = folkMap(P);
  const c = 8;
  const at = (x, y, z) => {
    const h = y - S;
    const who = folk.get(`${x},${h},${z}`);
    if (who) return `marker_${who}`;
    if (x === P.chest[0] && z === P.chest[2] && h === P.chest[1]) return 'sphinx_chest_north';
    // The secret chamber under the body: 7 x 7, four high, walls of hieroglyphs.
    const inRoom = x >= 5 && x <= 11 && z >= 12 && z <= 18;
    const roomWall = x >= 4 && x <= 12 && z >= 11 && z <= 19;
    if (inRoom && h >= -6 && h <= -3) {
      if (h === -6 && (x === 5 || x === 11) && (z === 12 || z === 18)) return 'soul_lantern';
      return 'air';
    }
    if (x === c && z === 11 && h >= -6 && h <= -4) return 'air';
    if (roomWall && h >= -7 && h <= -2) return h === -7 ? 'granite' : h === -2 ? 'faience' : (x + z) % 4 === 0 ? 'cartouche' : 'glyph';
    // The way down: a hole between the paws, then steps going down under the chest.
    if (x === c && z >= 4 && z <= 11) {
      const floor = Math.max(-6, -(z - 3));
      if (h >= floor && h <= floor + 2 && h <= -1) return 'air';
      if (h === floor - 1 || h === floor + 3) return h < -1 ? 'glyph' : null;
    }
    if ((x === c - 1 || x === c + 1) && z >= 4 && z <= 11 && h < -1 && h >= Math.max(-7, -(z - 3)) - 1) return 'glyph';
    if (h < 0) return h === -1 ? 'sand' : 'sandstone';
    // The stele of the dream between the paws.
    if (x === c && z === 8 && h <= 2) return h === 2 ? 'capstone' : 'cartouche';
    // The paws, stretched out in front.
    if ((x >= 3 && x <= 5) || (x >= 11 && x <= 13)) {
      if (z >= 2 && z <= 10 && h <= 1) return 'smooth';
    }
    // The body: rising from the chest to the shoulders, lower over the haunches.
    if (x >= 3 && x <= 13 && z >= 9 && z <= 28) {
      const across = Math.abs(x - c);
      const back = z < 13 ? 8 : z < 24 ? 6 : 5;
      const height = back - Math.max(0, across - 3);
      if (h <= height) return across >= 4 || h === height ? 'limestone' : 'sandstone';
    }
    // The tail curled at the side.
    if (x === 14 && z >= 20 && z <= 27 && h === 0) return 'smooth';
    // The head under the nemes: the face looking north.
    if (x >= 5 && x <= 11 && z >= 6 && z <= 11 && h >= 8 && h <= 14) {
      if (z === 6 && h >= 9 && h <= 12 && x >= 6 && x <= 10) {
        if (h === 11 && (x === 6 || x === 10)) return 'eye';
        if (h === 9 && x === 8) return 'smooth';
        return 'smooth';
      }
      if (h >= 13 || x === 5 || x === 11 || z >= 9) return h % 2 === 0 ? 'faience' : 'casing';
      return 'smooth';
    }
    // The lappets of the nemes falling on the chest, and the beard.
    if ((x === 5 || x === 11) && z >= 7 && z <= 9 && h >= 5 && h <= 8) return h % 2 === 0 ? 'faience' : 'casing';
    if (x === c && z === 6 && h >= 6 && h <= 8) return 'faience';
    if (x >= 5 && x <= 11 && z >= 8 && z <= 12 && h <= 8) return 'limestone';
    return h < P.clear - 1 ? 'air' : null;
  };
  return { size: [sx, sy, sz], at };
}

// ---------------------------------------------------------------- the hidden tomb

export const TOMB = {
  size: [15, 0, 27],
  skirt: 13, // nearly all of it is under the sand
  clear: 5,
  bedrockChance: 400,
  javaSpacing: 40,
  javaSeparation: 14,
  chest: [7, -11, 23],
  folk: [['mummy', [4, -11, 19]], ['mummy', [10, -11, 19]]],
};

export function tombLayout() {
  const T = TOMB;
  const [sx, , sz] = T.size;
  const S = T.skirt, sy = S + T.clear;
  const folk = folkMap(T);
  const c = 7;
  // The floor of the way down at each z: stairs from the doorway, then the corridor and the chamber.
  const floorAt = (z) => (z <= 2 ? 0 : z <= 12 ? -(z - 2) : -11);
  const at = (x, y, z) => {
    const h = y - S;
    const who = folk.get(`${x},${h},${z}`);
    if (who) return `marker_${who}`;
    if (x === T.chest[0] && z === T.chest[2] && h === T.chest[1]) return 'tomb_chest_north';
    // The doorway above the sand: two posts and a lintel of white stone.
    if (z === 2 && (x === c - 2 || x === c + 2) && h >= 0 && h <= 3) return 'casing';
    if (z === 2 && Math.abs(x - c) <= 2 && h === 4) return Math.abs(x - c) === 0 ? 'cartouche' : 'casing';
    // The burial chamber: 11 x 9, four high, under a ceiling of stars.
    const room = x >= 2 && x <= 12 && z >= 17 && z <= 25;
    const roomShell = x >= 1 && x <= 13 && z >= 16 && z <= 26;
    if (room && h >= -11 && h <= -8) {
      if (h === -11 && x === c && z >= 20 && z <= 22) return 'granite';
      if (h === -11 && (x === 2 || x === 12) && (z === 17 || z === 25)) return 'soul_lantern';
      if (h === -11 && (x === 3 || x === 11) && z === 25) return 'barrel';
      return 'air';
    }
    if (z === 16 && Math.abs(x - c) <= 1 && h >= -11 && h <= -9) return 'air';
    if (roomShell && h >= -12 && h <= -7) {
      if (h === -12) return 'granite';
      if (h === -7) return 'faience';
      return h === -8 ? 'frieze' : (x * 3 + z + h) % 5 === 0 ? 'cartouche' : 'glyph';
    }
    // The stairs and the corridor: three wide, three high, hieroglyphs all round.
    if (z >= 2 && z <= 16 && Math.abs(x - c) <= 2) {
      const f = floorAt(z);
      if (Math.abs(x - c) <= 1 && h >= f && h <= f + 2) return 'air';
      if (h >= f - 1 && h <= f + 3 && (Math.abs(x - c) === 2 || h === f - 1 || h === f + 3)) {
        if (h >= 0) return null;
        if (h === f + 3) return 'faience';
        if (h === f - 1) return 'smooth';
        return (z + h) % 4 === 0 ? 'cartouche' : 'glyph';
      }
    }
    return null;
  };
  return { size: [sx, sy, sz], at };
}

// ---------------------------------------------------------------- the sun temple

export const TEMPLE = {
  size: [33, 0, 41],
  skirt: 3,
  clear: 16,
  bedrockChance: 1000,
  javaSpacing: 72,
  javaSeparation: 26,
  chest: [16, 0, 3],
  folk: [
    ['ra', [16, 0, 6]], ['anubis', [12, 0, 8]], ['bastet', [20, 0, 8]], ['pharaoh', [16, 0, 10]],
    ['medjay', [14, 0, 36]], ['medjay', [18, 0, 36]],
    ['sun_banner', [12, 0, 34]], ['sun_banner', [20, 0, 34]],
  ],
  // How far ahead of you a Sun Seed raises it (its middle).
  seedAhead: 26,
};

export function templeLayout() {
  const T = TEMPLE;
  const [sx, , sz] = T.size;
  const S = T.skirt, sy = S + T.clear;
  const folk = folkMap(T);
  const c = 16;
  const at = (x, y, z) => {
    const h = y - S;
    const who = folk.get(`${x},${h},${z}`);
    if (who) return `marker_${who}`;
    if (x === T.chest[0] && z === T.chest[2] && h === T.chest[1]) return 'temple_chest_south';
    // The sacred pool in the court, with a rim of white stone.
    const pool = x >= 12 && x <= 20 && z >= 18 && z <= 25;
    if (pool && h < 0 && h >= -2) return x === 12 || x === 20 || z === 18 || z === 25 ? 'casing' : h === -2 ? 'faience' : 'water';
    if (h < 0) return h === -1 ? 'smooth' : 'sandstone';
    // Two obelisks before the gate, granite with golden tips.
    if ((x === 10 || x === 22) && z === 37) return h <= 9 ? 'granite' : h === 10 ? 'capstone' : 'air';
    // The pylon: two great towers either side of the gate, leaning in as they rise.
    if (z >= 30 && z <= 33) {
      const lean = Math.floor(h / 4);
      const tower = (x >= 2 + lean && x <= 13 - lean) || (x >= 19 + lean && x <= 30 - lean);
      if (tower && h <= 12) {
        if (z === 33 && h >= 3 && h <= 9 && (x + 1) % 4 !== 0) return 'frieze';
        return h === 12 ? 'casing' : 'limestone';
      }
      // The gate between them, with its lintel.
      if (x >= 14 && x <= 18 && h >= 7 && h <= 8) return h === 8 ? 'casing' : 'cartouche';
      if (x >= 14 && x <= 18 && h < 7) return 'air';
    }
    // The court: walls round it, and two rows of lotus columns each side.
    if (z >= 14 && z <= 29) {
      if ((x === 2 || x === 30) && h <= 5) return h === 5 ? 'casing' : 'limestone';
      if ((x === 6 || x === 9 || x === 23 || x === 26) && (z - 15) % 4 === 0 && h <= 6) return h === 6 ? 'faience' : 'column';
    }
    // The sanctuary: thick walls, a roof of stars, its door facing the court.
    const inHall = x >= 7 && x <= 25 && z >= 2 && z <= 13;
    if (inHall && h <= 7) {
      const wall = x === 7 || x === 25 || z === 2 || z === 13;
      if (h === 7) return 'faience';
      if (wall) {
        if (z === 13 && Math.abs(x - c) <= 1 && h <= 3) return 'air';
        return h === 6 ? 'frieze' : h >= 2 && h <= 4 && !(x === 7 || x === 25) ? 'glyph' : 'limestone';
      }
      // Columns inside, an altar of gold before the chest, lanterns.
      if ((x === 11 || x === 21) && (z === 5 || z === 10) && h <= 6) return 'column';
      if (h === 0 && x === c && z === 4) return 'gold';
      if (h === 0 && (x === 8 || x === 24) && (z === 3 || z === 12)) return 'lantern';
      if (h === 0 && (x === 9 || x === 23) && z === 3) return 'shield_sun_of_ra_north';
      return 'air';
    }
    return h < 6 && x > 1 && x < 31 ? 'air' : null;
  };
  return { size: [sx, sy, sz], at };
}

// ---------------------------------------------------------------- the kit's pyramid

/** The little pyramid the Pyramid Kit builds: its doorway in the middle of the south face. */
export const KIT_PYRAMID = {
  size: [11, 0, 11],
  skirt: 1,
  clear: 7,
  chest: [5, 0, 4],
  door: [5, 10],
  folk: [],
};

export function kitLayout() {
  const K = KIT_PYRAMID;
  const [N, , ] = K.size;
  const S = K.skirt, sy = S + K.clear, c = (N - 1) / 2;
  const at = (x, y, z) => {
    const h = y - S;
    if (h < 0) return 'sandstone';
    const inset = Math.max(Math.abs(x - c), Math.abs(z - c));
    const layer = c - inset;
    if (h > layer) return h < 3 ? 'air' : null;
    if (h === c) return 'capstone';
    // A little chamber, and the way in from the south.
    if (Math.abs(x - c) <= 1 && Math.abs(z - c) <= 1 && h <= 1) return x === K.chest[0] && z === K.chest[2] && h === 0 ? 'kit_chest_south' : 'air';
    if (x === c && z > c && h <= 1) return 'air';
    if (Math.abs(x - c) <= 2 && Math.abs(z - c) <= 2 && h <= 2) return 'glyph';
    return inset >= c - h ? 'casing' : 'limestone';
  };
  return { size: [N, sy, N], at };
}

// ---------------------------------------------------------------- loot

/** The chests' loot, for both editions: { table: { rolls, entries, always? } }. */
export const CHEST_TABLES = {
  house: {
    rolls: [3, 6],
    entries: [
      { item: 'egypt:deben', min: 2, max: 6, weight: 10 },
      { item: 'egypt:dates', min: 2, max: 6, weight: 10 },
      { item: 'egypt:date_wine', min: 1, max: 3, weight: 6 },
      { item: 'bread', min: 1, max: 4, weight: 8 },
      { item: 'egypt:linen', min: 2, max: 5, weight: 6 },
      { item: 'egypt:papyrus', min: 2, max: 6, weight: 5 },
      { item: 'copper_ingot', min: 1, max: 4, weight: 4 },
      { item: 'egypt:dagger', min: 1, max: 1, weight: 2 },
      { item: 'egypt:cowhide_shield', min: 1, max: 1, weight: 2 },
      { item: 'egypt:pyramid_kit', min: 1, max: 1, weight: 1 },
    ],
  },
  grave: {
    rolls: [5, 8],
    always: [{ item: 'gold_ingot', min: 3, max: 8 }],
    entries: [
      { item: 'egypt:deben', min: 4, max: 12, weight: 10 },
      { item: 'gold_nugget', min: 4, max: 12, weight: 8 },
      { item: 'lapis_lazuli', min: 2, max: 8, weight: 6 },
      { item: 'egypt:linen', min: 2, max: 6, weight: 6 },
      { item: 'egypt:nemes', min: 1, max: 1, weight: 3 },
      { item: 'egypt:vulture_crown', min: 1, max: 1, weight: 2 },
      { item: 'egypt:golden_khopesh', min: 1, max: 1, weight: 1 },
      { item: 'egypt:ankh', min: 1, max: 1, weight: 2 },
      { item: 'golden_apple', min: 1, max: 1, weight: 2 },
      { item: 'enchanted_book', min: 1, max: 1, weight: 2 },
    ],
  },
  tomb: {
    rolls: [4, 7],
    always: [{ item: 'egypt:deben', min: 4, max: 10 }],
    entries: [
      { item: 'gold_ingot', min: 1, max: 5, weight: 8 },
      { item: 'lapis_lazuli', min: 2, max: 6, weight: 6 },
      { item: 'egypt:anubis_mask', min: 1, max: 1, weight: 2 },
      { item: 'egypt:blue_crown', min: 1, max: 1, weight: 2 },
      { item: 'egypt:khopesh', min: 1, max: 1, weight: 4 },
      { item: 'egypt:scarab_shield', min: 1, max: 1, weight: 3 },
      { item: 'egypt:chain_of_maat', min: 1, max: 1, weight: 1 },
      { item: 'diamond', min: 1, max: 2, weight: 2 },
      { item: 'egypt:ankh', min: 1, max: 1, weight: 1 },
    ],
  },
  sphinx: {
    rolls: [4, 6],
    always: [{ item: 'egypt:sphinx_claw', min: 1, max: 1 }],
    entries: [
      { item: 'gold_ingot', min: 2, max: 6, weight: 8 },
      { item: 'egypt:papyrus', min: 2, max: 6, weight: 6 },
      { item: 'egypt:double_crown', min: 1, max: 1, weight: 2 },
      { item: 'egypt:royal_barge', min: 1, max: 1, weight: 1 },
      { item: 'experience_bottle', min: 3, max: 8, weight: 6 },
      { item: 'emerald', min: 1, max: 4, weight: 5 },
    ],
  },
  temple: {
    rolls: [4, 6],
    always: [{ item: 'egypt:ankh', min: 1, max: 2 }],
    entries: [
      { item: 'golden_apple', min: 1, max: 2, weight: 8 },
      { item: 'egypt:date_wine', min: 2, max: 4, weight: 8 },
      { item: 'experience_bottle', min: 3, max: 8, weight: 8 },
      { item: 'egypt:chain_of_maat', min: 1, max: 1, weight: 3 },
      { item: 'egypt:sun_seed', min: 1, max: 1, weight: 2 },
      { item: 'egypt:sun_banner', min: 1, max: 1, weight: 3 },
      { item: 'enchanted_golden_apple', min: 1, max: 1, weight: 1 },
    ],
  },
  kit: {
    rolls: [1, 2],
    entries: [
      { item: 'egypt:dates', min: 2, max: 4, weight: 4 },
      { item: 'egypt:papyrus', min: 1, max: 3, weight: 3 },
      { item: 'gold_nugget', min: 1, max: 4, weight: 2 },
    ],
  },
};

/** How the Pyramid Kit puts its pyramid down: this far in front of you, doorway towards you. */
export const KIT = { ahead: 3 };

/**
 * Apophis rises: checked every `every` seconds at night for each player aboard a boat
 * over water at least `depth` blocks deep; he comes with chance 1 in `chance`,
 * `distance` blocks off, and not again for that player for `cooldown` minutes.
 */
export const APOPHIS = { every: 60, chance: 20, cooldown: 30, depth: 3, distance: 16 };

/**
 * Raids: now and then on a night by the river, a felucca comes ashore near a player and
 * its crew of tomb robbers attack. Checked every `every` seconds at night for each player
 * in the Overworld; a raid comes with chance 1 in `chance`, and then not again for that
 * player for `cooldown` minutes.
 */
export const RAID = {
  every: 30, chance: 40, cooldown: 40,
  near: 22, far: 44, // how far from the player the boat lands
  ship: 'felucca',
  crew: ['tomb_robber', 'tomb_robber', 'tomb_robber', 'tomb_robber'],
};
