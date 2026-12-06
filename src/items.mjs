// The gear of the Nile: the khopesh, the spear, the dagger and the Golden Khopesh, the
// cowhide shields, the crowns and headdresses, the boats and banners, date wine, deben
// rings, the gods' gifts, the Pyramid Kit and the war chariot.
// Icons are 16x16 pixel art drawn in code.
//
// Each item has a `kind` that both editions understand:
//   basic, food, sword, sunbeam (a weapon that burns where you look: the Eye of Ra),
//   shield, ship, flag, hat, drink, apple (the Ankh), chariot, kit (the pyramid) and
//   tree (the Sun Seed, which raises the Sun Temple).
import { PNG } from 'pngjs';

import { NS } from './lib/constants.mjs';
import { hex, mix, pixelIcon, shade } from './lib/texture.mjs';
import { FLAG_DESIGNS, FLAGS, SHIPS } from './vessels.mjs';
import { HELMETS } from './helmets.mjs';
import { BLOCKING, SHIELD_NAMES, SHIELDS, shieldPicture } from './shields.mjs';
import { WALL_SHIELDS } from './blocks.mjs';

// ---------------------------------------------------------------- icon helpers

function canvas(draw) {
  const png = new PNG({ width: 16, height: 16 });
  png.data.fill(0);
  const set = (x, y, c) => {
    if (x < 0 || y < 0 || x > 15 || y > 15) return;
    png.data.set(hex(c), (y * 16 + x) * 4);
  };
  draw(set);
  return PNG.sync.write(png);
}

const css = (c) => `#${c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;

/** A banner on a short pole, the cloth sampled from its design. */
function flagIcon(design) {
  return canvas((set) => {
    for (let y = 1; y < 16; y++) set(2, y, y === 1 ? '#e8b830' : '#1f3f8a');
    for (let y = 2; y < 11; y++) set(3, y, '#14285a');
    for (let y = 2; y < 11; y++)
      for (let x = 4; x < 16; x++) {
        const wave = Math.round(Math.sin((x - 4) / 2.2) * 0.6);
        const yy = y + wave;
        if (yy < 2 || yy > 10) continue;
        const X = ((x - 4 + 0.5) / 12) * 24, Y = ((y - 2 + 0.5) / 9) * 16;
        set(x, yy, FLAG_DESIGNS[design](Math.min(23.9, X), Math.min(15.9, Y)));
      }
  });
}

const COPPER = { W: '#f0c090', S: '#c8804a', D: '#8a4a2a', H: '#7a5230', h: '#5a3a20', G: '#e8b830' };
const GOLDEN = { W: '#fff0a0', S: '#e8b830', D: '#a87a18', H: '#1f3f8a', h: '#14285a', G: '#e8b830' };

const ICONS = {
  khopesh: [[
    '................',
    '.....SSS........',
    '....SWWWS.......',
    '...SW...WS......',
    '...S.....WS.....',
    '..........WS....',
    '...........WS...',
    '...........WS...',
    '..........WS....',
    '.........WS.....',
    '........DS......',
    '.......GH.......',
    '......hH........',
    '.....hH.........',
    '.....h..........',
    '................',
  ], COPPER],
  golden_khopesh: [[
    '................',
    '.....SSS........',
    '....SWWWS.......',
    '...SW...WS......',
    '...S.....WS.....',
    '..........WS....',
    '...........WS...',
    '...........WS...',
    '..........WS....',
    '.........WS.....',
    '........DS......',
    '.......GH.......',
    '......hH........',
    '.....hH.........',
    '.....G..........',
    '................',
  ], GOLDEN],
  spear: [[
    '..............W.',
    '.............WSW',
    '............WWS.',
    '...........DWS..',
    '..........HD....',
    '.........H......',
    '........H.......',
    '.......H........',
    '......H.........',
    '.....H..........',
    '....H...........',
    '...H............',
    '..H.............',
    '.h..............',
    'h...............',
    '................',
  ], COPPER],
  dagger: [[
    '................',
    '................',
    '................',
    '..........W.....',
    '.........WS.....',
    '........WWS.....',
    '.......WWS......',
    '......WWS.......',
    '.....GDS........',
    '....GhG.........',
    '....hH..........',
    '...hH...........',
    '...G............',
    '................',
    '................',
    '................',
  ], { ...COPPER, h: '#2a1a10' }],
  was_sceptre: [[
    '..........HHH...',
    '.........H..HH..',
    '..........HH.H..',
    '...........H....',
    '..........H.....',
    '.........G......',
    '........H.......',
    '.......H........',
    '......H.........',
    '.....G..........',
    '....H...........',
    '...H............',
    '..H.............',
    '.H.H............',
    'H...H...........',
    '................',
  ], { H: '#1a1a20', G: '#e8b830' }],
  eye_of_ra: [[
    '................',
    '.......YY.......',
    '.....YYOOYY.....',
    '....YOORROOY....',
    '....YORRRROY....',
    '...YORRRRRROY...',
    '...YORRRRRROY...',
    '....YORRRROY....',
    '....YOORROOY....',
    '.....YYOOYY.....',
    '.......YY.......',
    '.......GG.......',
    '......G..G......',
    '......GGGG......',
    '.......GG.......',
    '.......GG.......',
  ], { Y: '#ffe070', O: '#ffb020', R: '#c8261c', G: '#e8b830' }],
  nemes: [[
    '................',
    '.....GGGGGG.....',
    '....BBBBBBBB....',
    '...GGGGGGGGGG...',
    '...BBBBBBBBBB...',
    '...GG.KKKK.GG...',
    '..BBB.KKKK.BBB..',
    '..GGG.KKKK.GGG..',
    '..BBB.KKKK.BBB..',
    '..GGG..KK..GGG..',
    '..BBB......BBB..',
    '..GGG......GGG..',
    '..BB........BB..',
    '................',
    '................',
    '................',
  ], { B: '#1f3f8a', G: '#e8b830', K: '#b07848' }],
  double_crown: [[
    '.......WW.......',
    '......WWWW......',
    '......WWWW......',
    '.....WWWWWW.....',
    '.....WWWWWW..RR.',
    '.G...WWWWWW..RR.',
    '..G..WWWWWW..RR.',
    '..GRRWWWWWWRRRR.',
    '..RRRWWWWWWRRRR.',
    '..RRRRRRRRRRRRR.',
    '..RRRRRRRRRRRRR.',
    '..RRRRRRRRRRRRR.',
    '...RRRRRRRRRRR..',
    '................',
    '................',
    '................',
  ], { W: '#f0ece0', R: '#b02a1e', G: '#e8b830' }],
  blue_crown: [[
    '................',
    '.....BBBBBB.....',
    '....BBGBBGBB....',
    '...BBBBBBBBBB...',
    '...BGBBGBBGBB...',
    '..BBBBBBBBBBBB..',
    '..BBGBBGBBGBBB..',
    '..BBBBBBBBBBBB..',
    '..BBBBBGGBBBBB..',
    '..BBBBBGGBBBBB..',
    '..BBB......BBB..',
    '..BB........BB..',
    '................',
    '................',
    '................',
    '................',
  ], { B: '#1e3a8a', G: '#e8b830' }],
  vulture_crown: [[
    '................',
    '.....LLLLLL.....',
    '.....GGGGGG.....',
    '....GGGGGGGG....',
    '...GGGGGGGGGG...',
    '..WGGGGKKGGGGW..',
    '..WWGGGKKGGGWW..',
    '..RWW......WWR..',
    '..WRW......WRW..',
    '..WWR......RWW..',
    '..RWW......WWR..',
    '..WR........RW..',
    '................',
    '................',
    '................',
    '................',
  ], { L: '#1f3f8a', G: '#e8b830', K: '#3a2a1a', W: '#e8b830', R: '#1f4f9a' }],
  anubis_mask: [[
    '...KK......KK...',
    '...KG......GK...',
    '...KG......GK...',
    '...KKKKKKKKKK...',
    '...KKKKKKKKKK...',
    '...KGGKKKKGGK...',
    '...KKKKKKKKKK...',
    '....KKKKKKKK....',
    '.....KKKKKK.....',
    '......KKKK......',
    '......KKKK......',
    '.......NN.......',
    '...GGGGGGGGGG...',
    '................',
    '................',
    '................',
  ], { K: '#1a181c', G: '#e8b830', N: '#000000' }],
  khat: [[
    '................',
    '................',
    '.....LLLLLL.....',
    '....LLLLLLLL....',
    '...LLLLLLLLLL...',
    '...RRRRRRRRRR...',
    '...LL......LL...',
    '...LL......LLL..',
    '...LL.......LL..',
    '...L........LL..',
    '............LL..',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], { L: '#ece4cc', R: '#b02a1e' }],
  papyrus_skiff: [[
    '................',
    '................',
    '................',
    '................',
    '................',
    '.R............R.',
    '.RR..........RR.',
    '..RR.........R..',
    '..RRDDDDDDDDRR..',
    '..RRRRRRRRRRRR..',
    '...RdRRRRRRdR...',
    '....RRRRRRRR....',
    '.....dddddd.....',
    '................',
    '................',
    '................',
  ], { R: '#c8b060', d: '#7a6a2a', D: '#b02a1e' }],
  felucca: [[
    '.......M........',
    '.......MW.......',
    '......MWW.......',
    '......MWWW......',
    '.....MWWWW......',
    '.....MWWWWW.....',
    '....M.WWWWWW....',
    '...M..WWWWWWW...',
    '..M...WWWWWWWW..',
    '......M.........',
    '.H....M.......H.',
    '.HHBBBBBBBBBBHH.',
    '..HHHHHHHHHHHH..',
    '...HHHHHHHHHH...',
    '................',
    '................',
  ], { M: '#7a5230', W: '#f0ead8', H: '#8a5a32', B: '#1f4f9a' }],
  royal_barge: [[
    'L.....RWRW.....L',
    'G.....WRWR.....G',
    'G.....RWRW.....G',
    'G.....WRWR.....G',
    'G.....RWRW.....G',
    'G......M.......G',
    'G......M..CCCC.G',
    'GG.....M..G..GGG',
    '.GBBBBBBBBBBBBG.',
    '.GGGGGGGGGGGGGG.',
    '..GGGGGGGGGGGG..',
    '...GGGGGGGGGG...',
    '.O..O..O..O..O..',
    'O..O..O..O..O...',
    '................',
    '................',
  ], { L: '#2a8a6a', G: '#e8b830', B: '#1f4f9a', R: '#c8261c', W: '#f4f0e4', M: '#7a5230', C: '#1f3f8a', O: '#a07448' }],
  date_wine: [[
    '................',
    '......CC........',
    '......SS........',
    '.....JJJJ.......',
    '....JJJJJJ......',
    '...JJRRRRJJ.....',
    '...JRRRRRRJ.....',
    '...JRRRRRRJ.....',
    '...JJRRRRJJ.....',
    '....JJJJJJ......',
    '....JWWWWJ......',
    '.....JJJJ.......',
    '......JJ........',
    '................',
    '................',
    '................',
  ], { C: '#6a4426', S: '#8a6a3a', J: '#b8683a', R: '#7a1e3a', W: '#f0e0c0' }],
  deben: [[
    '................',
    '................',
    '.....CCCCC......',
    '....CC...CC.....',
    '...CC.....CC....',
    '...C...GGGGG....',
    '...C..GG...GG...',
    '...CC.G.....G...',
    '....CCGC....G...',
    '.....CGCC...G...',
    '......GG...GG...',
    '.......GGGGG....',
    '................',
    '................',
    '................',
    '................',
  ], { C: '#c8804a', G: '#e8a050' }],
  dates: [[
    '................',
    '.......G........',
    '......GG........',
    '.....G..G.......',
    '....G....G......',
    '...BB....BB.....',
    '..BBbB..BBbB....',
    '..BbBB..BbBB....',
    '...BB.G..BB.....',
    '.....BB.........',
    '....BBbB........',
    '....BbBB........',
    '.....BB.........',
    '................',
    '................',
    '................',
  ], { G: '#6a8a2a', B: '#7a3a1a', b: '#b0683a' }],
  linen: [[
    '................',
    '................',
    '...LLLLLLLLLL...',
    '..LLLLLLLLLLLL..',
    '..LlLlLlLlLlLL..',
    '..LLLLLLLLLLLL..',
    '..LlLlLlLlLlLL..',
    '..LLLLLLLLLLLL..',
    '..LlLlLlLlLlLL..',
    '..LLLLLLLLLLLL..',
    '...LLLLLLLLLL...',
    '...l.l.l.l.l....',
    '................',
    '................',
    '................',
    '................',
  ], { L: '#f0ead8', l: '#d0c8b0' }],
  papyrus: [[
    '................',
    '...PPPPPPPPP....',
    '..PPPPPPPPPPP...',
    '..PPkPPkkPPPP...',
    '..PPPPPPPPPPP...',
    '..PPkkPkPPkPP...',
    '..PPPPPPPPPPP...',
    '..PPkPPPkkPPP...',
    '..PPPPPPPPPPP...',
    '..PPPkkPkPPPP...',
    '..PPPPPPPPPPP...',
    '...PPPPPPPPPdd..',
    '...........ddd..',
    '................',
    '................',
    '................',
  ], { P: '#e8d8a0', k: '#2a2a2a', d: '#b8a070' }],
  ankh: [[
    '................',
    '......GGGG......',
    '.....GG..GG.....',
    '.....G....G.....',
    '.....GG..GG.....',
    '......GGGG......',
    '..GGGGGGGGGGGG..',
    '..GGGGGGGGGGGG..',
    '.......GG.......',
    '.......GG.......',
    '.......GG.......',
    '.......GG.......',
    '.......GG.......',
    '.......GG.......',
    '......GGGG......',
    '................',
  ], { G: '#f0c030' }],
  sphinx_claw: [[
    '................',
    '................',
    '..........C.....',
    '.........CC.....',
    '........CC......',
    '.......CC.......',
    '......CCS.......',
    '.....CCSS.......',
    '....SSSSS.......',
    '...SSSSSS.......',
    '...SSSSS........',
    '....SSS.........',
    '................',
    '................',
    '................',
    '................',
  ], { C: '#f0ece0', S: '#d8b878' }],
  apophis_scale: [[
    '................',
    '................',
    '...PPPPPPPPPP...',
    '..PPLLLPPLLLPP..',
    '..PLLLLPLLLLPP..',
    '..PPLLPPPLLPPP..',
    '..PPPPPPPPPPPP..',
    '...PPPLLLPPPP...',
    '...PPLLLLLPPP...',
    '....PPLLLPPP....',
    '.....PPPPPP.....',
    '......PPPP......',
    '.......PP.......',
    '................',
    '................',
    '................',
  ], { P: '#3a1e4a', L: '#8a4aa8' }],
  chain_of_maat: [[
    '................',
    '..........FF....',
    '.........FFF....',
    '........FFF.....',
    '.......FFF......',
    '......GGF.......',
    '.....G..G.......',
    '.....GGGC.......',
    '.......C.C......',
    '......C...C.....',
    '......CC.CC.....',
    '.......CCC......',
    '........C.C.....',
    '.......C...C....',
    '.......CC.CC....',
    '........CCC.....',
  ], { F: '#f4f0e4', G: '#e8b830', C: '#8a8e96' }],
  pyramid_kit: [[
    '................',
    '.......GG.......',
    '......GGGG......',
    '......SSSS......',
    '.....SSSSSS.....',
    '.....sSSSSS.....',
    '....SSSSSSSS....',
    '....sSSSSSSS....',
    '...SSSSSSSSSS...',
    '...sSSSDDSSSS...',
    '..SSSSSDDSSSSS..',
    '..sSSSSDDSSSSS..',
    '.SSSSSSDDSSSSSS.',
    '................',
    '.YYYYYYYYYYYYYY.',
    '................',
  ], { G: '#ffd040', S: '#e8dcb8', s: '#c8b890', D: '#3a2a1a', Y: '#d8b878' }],
  sun_seed: [[
    '................',
    '......Y..Y......',
    '...Y...YY...Y...',
    '....Y.OOOO.Y....',
    '.....OORROO.....',
    '..Y.ORRRRRRO.Y..',
    '....ORRRRRRO....',
    '.YY.ORRRRRRO.YY.',
    '....ORRRRRRO....',
    '..Y.ORRRRRRO.Y..',
    '.....OORROO.....',
    '....Y.OOOO.Y....',
    '...Y...YY...Y...',
    '......Y..Y......',
    '................',
    '................',
  ], { Y: '#ffe070', O: '#ffb020', R: '#c8261c' }],
  war_chariot: [[
    '................',
    '................',
    '.HH.............',
    'HHHH............',
    '.HHH..R.........',
    '.HHHHHR.GGGGG...',
    '.H.H.H.RGRRRG...',
    '.H.H.H..GRRRG...',
    '........BBBBBB..',
    '.......B.....B..',
    '......B..B....B.',
    '......B.BBB...B.',
    '......B..B....B.',
    '.......B.....B..',
    '........BBBBB...',
    '................',
  ], { H: '#f0ece0', R: '#b02a1e', G: '#e8b830', B: '#7a5230' }],
};

// ---------------------------------------------------------------- the items

/** Weapon numbers: damage (fist included), attack speed, durability, tier. */
export const SWORDS = {
  khopesh: { damage: 7, speed: -2.4, durability: 300, tier: 'iron', repair: 'copper_ingot', enchant: 14 },
  spear: { damage: 7, speed: -2.7, durability: 280, tier: 'iron', repair: 'copper_ingot', enchant: 14 },
  dagger: { damage: 4, speed: -1.6, durability: 220, tier: 'iron', repair: 'copper_ingot', enchant: 14 },
  golden_khopesh: { damage: 9, speed: -2.3, durability: 1800, tier: 'diamond', repair: 'gold_ingot', enchant: 22 },
  was_sceptre: { damage: 12, speed: -2.4, durability: 3000, tier: 'diamond', repair: 'gold_ingot', enchant: 25 },
  eye_of_ra: { damage: 10, speed: -2.6, durability: 2500, tier: 'diamond', repair: 'gold_block', enchant: 25 },
};

/**
 * The Eye of Ra: use it and a beam of sunfire strikes where you look, up to `range`
 * blocks off - everything within `radius` of that spot burns for `seconds` and takes
 * `damage`.
 */
export const SUNBEAM = { range: 40, cooldown: 2, radius: 2.5, damage: 6, seconds: 6 };

/** Date wine: what drinking it does (both editions). */
export const MEAD = { effects: [{ id: 'regeneration', seconds: 8, amplifier: 0 }, { id: 'strength', seconds: 45, amplifier: 0 }, { id: 'nausea', seconds: 5, amplifier: 0 }], hunger: 2 };

/** The Ankh, the key of life: what using it does (both editions); it also takes away every bad effect. */
export const APPLE = { effects: [{ id: 'regeneration', seconds: 15, amplifier: 1 }, { id: 'absorption', seconds: 120, amplifier: 2 }, { id: 'health_boost', seconds: 300, amplifier: 1 }, { id: 'speed', seconds: 60, amplifier: 0 }], hunger: 6 };

/** Dates: plain food. */
export const DATES = { hunger: 3, saturation: 0.6 };

const NAMES = {
  khopesh: 'Khopesh', spear: 'Spear', dagger: 'Bronze Dagger', golden_khopesh: 'Golden Khopesh', was_sceptre: 'Was-Sceptre', eye_of_ra: 'Eye of Ra',
  date_wine: 'Date Wine', deben: 'Deben', dates: 'Dates', linen: 'Linen', papyrus: 'Papyrus',
  ankh: 'Ankh', sphinx_claw: 'Sphinx Claw', apophis_scale: 'Apophis Scale', chain_of_maat: "Chain of Ma'at",
  pyramid_kit: 'Pyramid Kit', sun_seed: 'Sun Seed', war_chariot: 'War Chariot',
};

export const items = [
  ...Object.entries(SWORDS).map(([id, s]) => ({ id, kind: id === 'eye_of_ra' ? 'sunbeam' : 'sword', name: NAMES[id], category: 'equipment', stack: 1, sword: s, ...(id === 'eye_of_ra' ? { sunbeam: SUNBEAM } : {}), icon: pixelIcon(...ICONS[id]) })),
  ...SHIELDS.map((s) => ({ id: s.id, kind: 'shield', design: s.design, name: SHIELD_NAMES[s.design][0], category: 'equipment', stack: 1, icon: shieldPicture(s.design) })),
  ...Object.entries(HELMETS).map(([id, h]) => ({ id, kind: 'hat', name: h.name, category: 'equipment', stack: 1, hat: { armor: h.armor }, icon: pixelIcon(...ICONS[id]) })),
  ...SHIPS.map((s) => ({ id: s.id, kind: 'ship', name: s.name, category: 'equipment', stack: 1, icon: pixelIcon(...ICONS[s.id]) })),
  ...FLAGS.map((f) => ({ id: f.id, kind: 'flag', name: f.name, category: 'items', stack: 16, icon: flagIcon(f.design) })),
  { id: 'date_wine', kind: 'drink', name: NAMES.date_wine, category: 'items', stack: 16, icon: pixelIcon(...ICONS.date_wine) },
  { id: 'dates', kind: 'food', name: NAMES.dates, category: 'items', food: DATES, icon: pixelIcon(...ICONS.dates) },
  { id: 'deben', kind: 'basic', name: NAMES.deben, category: 'items', icon: pixelIcon(...ICONS.deben) },
  { id: 'linen', kind: 'basic', name: NAMES.linen, category: 'items', icon: pixelIcon(...ICONS.linen) },
  { id: 'papyrus', kind: 'basic', name: NAMES.papyrus, category: 'items', icon: pixelIcon(...ICONS.papyrus) },
  { id: 'pyramid_kit', kind: 'kit', name: NAMES.pyramid_kit, category: 'items', stack: 16, icon: pixelIcon(...ICONS.pyramid_kit) },
  { id: 'ankh', kind: 'apple', name: NAMES.ankh, category: 'items', stack: 16, icon: pixelIcon(...ICONS.ankh) },
  { id: 'chain_of_maat', kind: 'basic', name: NAMES.chain_of_maat, category: 'items', stack: 1, icon: pixelIcon(...ICONS.chain_of_maat) },
  { id: 'sphinx_claw', kind: 'basic', name: NAMES.sphinx_claw, category: 'items', icon: pixelIcon(...ICONS.sphinx_claw) },
  { id: 'apophis_scale', kind: 'basic', name: NAMES.apophis_scale, category: 'items', icon: pixelIcon(...ICONS.apophis_scale) },
  { id: 'war_chariot', kind: 'chariot', name: NAMES.war_chariot, category: 'equipment', stack: 1, icon: pixelIcon(...ICONS.war_chariot) },
  { id: 'sun_seed', kind: 'tree', name: NAMES.sun_seed, category: 'items', stack: 16, icon: pixelIcon(...ICONS.sun_seed) },
];

export const itemById = Object.fromEntries(items.map((i) => [i.id, i]));

// ---------------------------------------------------------------- recipes

const ref = (name) => (name.includes(':') ? name : `minecraft:${name}`);
const own = (id) => `${NS}:${id}`;

const shaped = (id, pattern, key, { result = own(id), count = 1, name = id } = {}) => ({
  'minecraft:recipe_shaped': {
    description: { identifier: `${NS}:${name}` },
    tags: ['crafting_table'],
    pattern,
    key: Object.fromEntries(Object.entries(key).map(([k, v]) => [k, { item: ref(v) }])),
    result: { item: result, count },
  },
});

const shapeless = (id, ingredients, { result = own(id), count = 1, name = id } = {}) => ({
  'minecraft:recipe_shapeless': {
    description: { identifier: `${NS}:${name}` },
    tags: ['crafting_table'],
    ingredients: ingredients.map((i) => ({ item: ref(i) })),
    result: { item: result, count },
  },
});

/** The dyes that paint a cowhide shield into each design. */
const SHIELD_DYES = { eye_of_horus: ['blue_dye', 'white_dye'], sun_of_ra: ['red_dye', 'yellow_dye'], scarab: ['lapis_lazuli', 'yellow_dye'], robber: ['black_dye', 'red_dye'], apophis: [own('apophis_scale'), own('apophis_scale')] };
const FLAG_WOOL = { eye_banner: ['white_wool', 'blue_dye'], sun_banner: ['yellow_wool', 'red_dye'], scarab_banner: ['yellow_wool', 'lapis_lazuli'] };

export const recipes = [
  shaped('khopesh', ['II', ' I', ' S'], { I: 'copper_ingot', S: 'stick' }),
  shaped('spear', ['  I', ' S ', 'L  '], { I: 'copper_ingot', S: 'stick', L: 'leather' }),
  shaped('dagger', [' I', 'L '], { I: 'copper_ingot', L: 'leather' }),
  shapeless('golden_khopesh', [own('khopesh'), 'diamond', 'gold_block']),
  shaped('cowhide_shield', ['LPL', 'PCP', ' P '], { L: 'leather', P: 'acacia_planks', C: 'copper_ingot' }),
  ...SHIELDS.filter((s) => s.design !== 'cowhide').map((s) => shapeless(s.id, [own('cowhide_shield'), ...SHIELD_DYES[s.design]])),
  shaped('khat', ['LLL', 'L L'], { L: own('linen') }),
  shaped('nemes', ['BGB', 'LKL'], { B: 'blue_dye', G: 'gold_ingot', L: own('linen'), K: own('khat') }),
  shaped('double_crown', [' W ', 'RKR'], { W: 'white_wool', R: 'red_wool', K: own('khat') }),
  shapeless('blue_crown', [own('khat'), 'lapis_lazuli', 'lapis_lazuli', 'lapis_lazuli', 'gold_nugget']),
  shapeless('vulture_crown', [own('khat'), 'gold_ingot', 'gold_ingot', 'feather', 'feather']),
  shapeless('anubis_mask', [own('khat'), 'black_wool', 'black_wool', 'gold_nugget']),
  shaped('papyrus_skiff', ['P P', 'PPP'], { P: own('papyrus') }),
  shaped('felucca', [' W ', 'SWS', 'PPP'], { W: 'white_wool', S: 'stick', P: 'acacia_planks' }),
  shaped('royal_barge', ['GWG', 'PFP', 'LLL'], { G: 'gold_ingot', W: 'white_wool', P: own('papyrus'), F: own('felucca'), L: 'acacia_log' }),
  ...FLAGS.map((f) => shaped(f.id, ['WD', 'S ', 'S '], { W: FLAG_WOOL[f.id][0], D: FLAG_WOOL[f.id][1], S: 'stick' })),
  shapeless('date_wine', [own('dates'), own('dates'), 'glass_bottle']),
  shapeless('dates', ['sweet_berries', 'sugar', 'cocoa_beans'], { count: 3 }),
  shapeless('deben', ['copper_ingot', 'gold_nugget'], { count: 3 }),
  shapeless('linen', ['string', 'string', 'string', 'wheat'], { count: 2 }),
  shaped('papyrus', ['C', 'C', 'C'], { C: 'sugar_cane' }, { count: 3 }),
  shaped('pyramid_kit', [' G ', 'SPS', 'SSS'], { G: 'gold_ingot', S: 'sandstone', P: own('papyrus') }),
  shapeless('chain_of_maat', ['iron_ingot', 'iron_ingot', 'feather', 'gold_ingot', own('sphinx_claw'), own('linen')]),
  shaped('war_chariot', ['L L', 'PGP', 'C C'], { L: 'lead', P: 'acacia_planks', G: 'gold_ingot', C: 'copper_ingot' }),
  // The building blocks.
  shaped('great_limestone', ['CC', 'CC'], { C: 'calcite' }, { count: 4 }),
  shapeless('great_granite', ['polished_granite', 'polished_granite', 'red_dye'], { count: 2 }),
  shapeless('casing_stone', ['smooth_quartz', 'calcite'], { count: 2 }),
  shaped('mud_brick', ['MW', 'WM'], { M: 'mud', W: 'wheat' }, { count: 4 }),
  shapeless('hieroglyph_wall', ['sandstone', 'black_dye']),
  shapeless('hieroglyph_frieze', ['sandstone', 'lapis_lazuli', 'red_dye']),
  shapeless('cartouche_wall', ['sandstone', 'gold_nugget']),
  shaped('lotus_column', ['G', 'S', 'S'], { G: 'green_dye', S: 'smooth_sandstone' }, { count: 3 }),
  shapeless('golden_capstone', ['gold_block', 'sandstone']),
  shaped('papyrus_bundle', ['CC', 'CC'], { C: 'sugar_cane' }),
  shapeless('palm_trunk', ['jungle_log', 'sand']),
  shapeless('palm_fronds', ['jungle_leaves', 'sand']),
  shapeless('faience_tiles', ['brick', 'lapis_lazuli'], { count: 2 }),
  ...WALL_SHIELDS.map((d) => shapeless(`${d}_wall_shield`, [own(`${d}_shield`)])),
];

// ---------------------------------------------------------------- Bedrock

/** Bedrock item JSON. */
export function buildItem(item) {
  const c = {
    'minecraft:icon': `${NS}_${item.id}`,
    'minecraft:display_name': { value: `item.${NS}:${item.id}.name` },
    'minecraft:max_stack_size': item.stack ?? 64,
  };
  if (item.kind === 'sword' || item.kind === 'sunbeam') {
    const s = item.sword;
    c['minecraft:hand_equipped'] = { value: true };
    c['minecraft:damage'] = { value: s.damage - 1 };
    c['minecraft:durability'] = { max_durability: s.durability };
    c['minecraft:enchantable'] = { slot: 'sword', value: s.enchant };
    c['minecraft:repairable'] = { repair_items: [{ items: [ref(s.repair)], repair_amount: Math.round(s.durability / 4) }] };
    c['minecraft:can_destroy_in_creative'] = { value: false };
  }
  if (item.kind === 'shield') {
    // Carried in either hand; scripts/shields.js blocks blows from the front while you sneak.
    c['minecraft:allow_off_hand'] = { value: true };
    c['minecraft:hand_equipped'] = { value: true };
    c['minecraft:durability'] = { max_durability: BLOCKING.durability };
    c['minecraft:repairable'] = { repair_items: [{ items: ['minecraft:leather'], repair_amount: 84 }] };
    c['minecraft:enchantable'] = { slot: 'all', value: 1 };
    c['minecraft:can_destroy_in_creative'] = { value: false };
  }
  if (item.kind === 'ship') {
    c['minecraft:entity_placer'] = { entity: `${NS}:${item.id}`, use_on: ['minecraft:water', 'minecraft:flowing_water'] };
    c['minecraft:liquid_clipped'] = { value: true };
  }
  if (item.kind === 'flag') c['minecraft:entity_placer'] = { entity: `${NS}:${item.id}` };
  if (item.kind === 'hat') c['minecraft:wearable'] = { slot: 'slot.armor.head', protection: item.hat.armor };
  if (item.kind === 'sunbeam') c['minecraft:cooldown'] = { category: `${NS}_sunbeam`, duration: item.sunbeam.cooldown };
  if (item.kind === 'chariot') c['minecraft:entity_placer'] = { entity: `${NS}:${item.id}` };
  if (item.kind === 'apple') {
    // The Ankh is held up and its life taken in, like eating.
    c['minecraft:food'] = { nutrition: APPLE.hunger, saturation_modifier: 1.2, can_always_eat: true };
    c['minecraft:use_animation'] = 'eat';
    c['minecraft:use_modifiers'] = { use_duration: 1.6, movement_modifier: 0.35 };
    c['minecraft:glint'] = { value: true };
  }
  if (item.kind === 'food') {
    c['minecraft:food'] = { nutrition: item.food.hunger, saturation_modifier: item.food.saturation };
    c['minecraft:use_animation'] = 'eat';
    c['minecraft:use_modifiers'] = { use_duration: 1.6, movement_modifier: 0.35 };
  }
  if (item.kind === 'drink') {
    c['minecraft:food'] = { nutrition: MEAD.hunger, saturation_modifier: 0.3, can_always_eat: true, using_converts_to: 'minecraft:glass_bottle' };
    c['minecraft:use_animation'] = 'drink';
    c['minecraft:use_modifiers'] = { use_duration: 1.6, movement_modifier: 0.35 };
  }
  return {
    format_version: '1.21.90',
    'minecraft:item': {
      description: { identifier: `${NS}:${item.id}`, menu_category: { category: item.category ?? 'items' } },
      components: c,
    },
  };
}

/** Lighter or darker version of a colour, for callers drawing their own icons. */
export const tint = (c, k) => css(k > 1 ? mix(hex(c), hex('#ffffff'), k - 1) : shade(hex(c), k));
