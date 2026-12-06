// In-game texts (both editions) and website texts, in English and Danish.
import { NS } from './lib/constants.mjs';
import { SHIELD_NAMES } from './shields.mjs';
import { DA_BLOCKS } from './blocks.mjs';

export const LOCALES = ['en_US', 'da_DK'];

const GAME = {
  en_US: {
    description: 'Pyramids, the Sphinx, hidden tombs, mummies, pharaohs, camels, chariots, Nile boats, crowns, khopeshes, cowhide shields, great stone blocks, hieroglyphs - and Ra, Anubis, Bastet, Ammit and Apophis.',
    egg: (name) => `${name} Spawn Egg`,
  },
  da_DK: {
    description: 'Pyramider, sfinksen, skjulte grave, mumier, faraoer, kameler, stridsvogne, Nilbåde, kroner, khopesher, kohudsskjolde, store stenblokke, hieroglyffer - og Ra, Anubis, Bastet, Ammit og Apofis.',
    egg: (name) => `${name}-spawnæg`,
  },
};

/** Messages, as [English, Danish]. Placeholders are %1$s, %2$s… (both editions read them). */
const MESSAGES = {
  itemGroup: ['Ancient Egypt', 'Det gamle Egypten'],
  'hud.ship': ['Sail %1$s · %2$s km/h · wind to the %3$s', 'Sejl %1$s · %2$s km/t · vind mod %3$s'],
  'hud.rowboat': ['%1$s km/h', '%1$s km/t'],
  'hud.beached': ['Aground! Push off into deeper water', 'På grund! Skub ud på dybere vand'],
  'hud.helm': ['At the steering oar: W more sail · S less sail · A/D steer', 'Ved styreåren: W mere sejl · S mindre sejl · A/D styr'],
  'hud.oars': ['At the paddle: W paddle · S back · A/D steer', 'Ved pagajen: W pagajér · S bak · A/D styr'],
  blocked: ['Blocked!', 'Pareret!'],
  rally: ['"Stand with me!" The Pharaoh rallies his people!', '"Stå ved min side!" Faraoen samler sit folk!'],
  squawk: ['The ibis cries out a warning!', 'Ibissen skriger en advarsel!'],
  perch: ['Your ibis hops onto your shoulder (sneak to let it down)', 'Din ibis hopper op på din skulder (snig for at sætte den ned)'],
  raid: ['Oars splash on the dark river. Tomb robbers are coming ashore!', 'Årer plasker på den mørke flod. Gravrøvere går i land!'],
  gift: ['%1$s accepts your offering and gives you a gift', '%1$s tager imod dit offer og giver dig en gave'],
  'gift.wait': ['%1$s has given you a gift already. Come back later', '%1$s har allerede givet dig en gave. Kom igen senere'],
  'gift.wants': ['%1$s would welcome an offering: %2$s', '%1$s vil gerne have et offer: %2$s'],
  'bind.strong': ['Ammit is too strong to bind. Weaken her first!', 'Ammit er for stærk til at blive bundet. Svæk hende først!'],
  bound: ["The Chain of Ma'at holds! Ammit is bound - and she is yours", 'Maats kæde holder! Ammit er bundet - og hun er din'],
  apophis: ['The river boils... Apophis, the serpent of chaos, rises!', 'Floden syder... Apofis, kaosslangen, stiger op!'],
  chariot: ['W: drive · A/D and where you look: steer · sneak to get out', 'W: kør · A/D og dit blik: styr · snig for at stige ud'],
  camel: ['W: ride · where you look: steer · sneak to get off', 'W: rid · dit blik: styr · snig for at stige af'],
  'seed.grown': ['The Sun Temple rises out of the sand!', 'Soltemplet rejser sig af sandet!'],
  'kit.built': ['A pyramid!', 'En pyramide!'],
  'dir.n': ['north', 'nord'], 'dir.ne': ['north-east', 'nordøst'], 'dir.e': ['east', 'øst'], 'dir.se': ['south-east', 'sydøst'],
  'dir.s': ['south', 'syd'], 'dir.sw': ['south-west', 'sydvest'], 'dir.w': ['west', 'vest'], 'dir.nw': ['north-west', 'nordvest'],
};
const INTERACT = { board: ['Board', 'Gå om bord'], ride: ['Ride', 'Rid'] };

const DA_ITEMS = {
  khopesh: 'Khopesh',
  spear: 'Spyd',
  dagger: 'Bronzedolk',
  golden_khopesh: 'Gylden khopesh',
  was_sceptre: 'Was-scepter',
  eye_of_ra: 'Ras øje',
  nemes: 'Nemes-hovedklæde',
  double_crown: 'Dobbeltkronen',
  blue_crown: 'Den blå krigskrone',
  vulture_crown: 'Gribbekronen',
  anubis_mask: 'Anubismaske',
  khat: 'Linned-khat',
  papyrus_skiff: 'Papyrusbåd',
  felucca: 'Feluk',
  royal_barge: 'Kongebåd',
  eye_banner: 'Horusøje-banner',
  sun_banner: 'Ra-solbanner',
  scarab_banner: 'Skarabæbanner',
  date_wine: 'Dadelvin',
  dates: 'Dadler',
  deben: 'Deben',
  linen: 'Linned',
  papyrus: 'Papyrus',
  pyramid_kit: 'Pyramidesæt',
  ankh: 'Ankh',
  chain_of_maat: 'Maats kæde',
  sphinx_claw: 'Sfinkseklo',
  apophis_scale: 'Apofis-skæl',
  war_chariot: 'Stridsvogn',
  sun_seed: 'Solfrø',
};

/** Item name in a locale (English names live in src/items.mjs). */
export function itemName(locale, item) {
  if (locale === 'en_US') return item.name;
  if (item.kind === 'shield') return SHIELD_NAMES[item.design][1];
  if (DA_ITEMS[item.id]) return DA_ITEMS[item.id];
  throw new Error(`No Danish name for ${item.id}`);
}

/** Block name in a locale. */
export function blockName(locale, b) {
  if (locale === 'en_US') return b.name;
  const n = b.da ?? DA_BLOCKS[b.id];
  if (!n) throw new Error(`No Danish name for block ${b.id}`);
  return n;
}

/** Names of the beings and things, per locale (the website uses the same). */
export const NAMES = {
  en_US: {
    medjay: 'Medjay Guard', spearman: 'Spearman', pharaoh: 'Pharaoh', tomb_robber: 'Tomb Robber', mummy: 'Mummy',
    ibis: 'Sacred Ibis', caravan_camel: 'Caravan Camel', crocodile: 'Nile Crocodile', giant_scorpion: 'Giant Scorpion',
    ra: 'Ra', anubis: 'Anubis', bastet: 'Bastet', living_sphinx: 'Living Sphinx', ammit: 'Ammit', apophis: 'Apophis',
    papyrus_skiff: 'Papyrus Skiff', felucca: 'Felucca', royal_barge: 'Royal Barge',
    eye_banner: 'Eye of Horus Banner', sun_banner: 'Sun of Ra Banner', scarab_banner: 'Scarab Banner',
    war_chariot: 'War Chariot',
  },
  da_DK: {
    medjay: 'Medjay-vagt', spearman: 'Spydmand', pharaoh: 'Farao', tomb_robber: 'Gravrøver', mummy: 'Mumie',
    ibis: 'Hellig ibis', caravan_camel: 'Karavanekamel', crocodile: 'Nilkrokodille', giant_scorpion: 'Kæmpeskorpion',
    ra: 'Ra', anubis: 'Anubis', bastet: 'Bastet', living_sphinx: 'Levende sfinks', ammit: 'Ammit', apophis: 'Apofis',
    papyrus_skiff: 'Papyrusbåd', felucca: 'Feluk', royal_barge: 'Kongebåd',
    eye_banner: 'Horusøje-banner', sun_banner: 'Ra-solbanner', scarab_banner: 'Skarabæbanner',
    war_chariot: 'Stridsvogn',
  },
};

/** Bedrock .lang entries as [key, value] pairs (tools/java.mjs converts them for Java). */
export function langEntries(locale, { creatures, items, blocks, things, version }) {
  const g = GAME[locale];
  const n = NAMES[locale];
  const k = locale === 'en_US' ? 0 : 1;
  return [
    ['pack.description', `${g.description} v${version}`],
    ...creatures.flatMap((m) => [
      [`entity.${NS}:${m.id}.name`, n[m.id]],
      [`item.spawn_egg.entity.${NS}:${m.id}.name`, g.egg(n[m.id])],
    ]),
    ...things.map((t) => [`entity.${NS}:${t.id}.name`, n[t.id]]),
    ...items.map((i) => [`item.${NS}:${i.id}.name`, itemName(locale, i)]),
    ...blocks.map((b) => [`tile.${NS}:${b.id}.name`, blockName(locale, b)]),
    ...Object.entries(MESSAGES).filter(([key]) => key !== 'itemGroup').map(([key, v]) => [`${NS}.${key}`, v[k]]),
    ...Object.entries(INTERACT).map(([key, v]) => [`action.interact.${NS}.${key}`, v[k]]),
    [`itemGroup.${NS}`, MESSAGES.itemGroup[k]],
  ];
}

// ---------------------------------------------------------------- website

export const LANGUAGES = {
  en: { label: 'English', dir: '', htmlLang: 'en', dateLocale: 'en-GB', locale: 'en_US' },
  da: { label: 'Dansk', dir: 'da', htmlLang: 'da', dateLocale: 'da-DK', locale: 'da_DK' },
};


const en = {
  allMods: 'All our mods',
  name: 'Ancient Egypt',
  title: 'Ancient Egypt – Minecraft add-on and mod',
  description: 'Ancient Egypt for Minecraft Bedrock and Java Edition: explore pyramids of great stone blocks, find the secret chamber under the Sphinx and the hidden tombs under the sand, wear the crowns of the pharaohs, ride a camel or a war chariot, sail the Nile in a felucca or the royal barge, hire Medjay guards, fight mummies and tomb robbers, and meet Ra, Anubis and Bastet at the Sun Temple. Free download.',
  tagline: 'Walk like a pharaoh! Build with great blocks of stone and walls of hieroglyphs, explore pyramids and hidden tombs full of gold – and mummies – ride camels and war chariots, sail the Nile, and bring offerings to Ra, Anubis and Bastet at the Sun Temple.',
  download: 'iPad, phone, console & Windows: Bedrock',
  downloadJava: 'Mac & PC: Java Edition',
  which: '<b>Which one do I need?</b> Playing on an <b>iPad</b>, iPhone, Android, Xbox, PlayStation, Switch or Minecraft for Windows? That is <b>Bedrock Edition</b> – take the first download. Playing on a computer with the Minecraft <b>Java Edition</b> launcher (Mac, Windows or Linux)? Take the Java download. Not sure? If you bought Minecraft in the App Store or Google Play, it is Bedrock.',
  bedrockTitle: 'Install on iPad, phone, console or Windows (Bedrock)',
  javaTitle: 'Install on Mac or PC (Java Edition)',
  steps: (link) => [
    `<strong>Download</strong> ${link} on your Windows PC, Android phone or tablet, or iPhone or iPad.`,
    '<strong>Open the file.</strong> Minecraft starts and imports both packs.',
    '<strong>Create or edit a world.</strong> Under <em>Behavior Packs</em>, turn on <em>Ancient Egypt</em>. The resource pack is added automatically.',
    '<strong>Head for the desert</strong> – the pyramids, the Sphinx and the mud-brick houses are there – or craft a boat and sail the river.',
  ],
  javaSteps: (jar, fabric, api, gecko) => [
    `<strong>Install</strong> ${fabric} for Minecraft 26.3.`,
    `<strong>Download</strong> ${jar}, plus ${api} and ${gecko}.`,
    '<strong>Put all three files</strong> in your <em>mods</em> folder and start Minecraft with the Fabric profile.',
    '<strong>Head for the desert</strong>, or find everything in the <em>Ancient Egypt</em> creative tab.',
  ],
  serverNote: (bp, rp) => `Running a server? Use the separate ${bp('behavior pack')} and ${rp('resource pack')}. Xbox, PlayStation and Switch can’t import add-ons from files, but you can join a world or Realm that has the add-on.`,
  upgradeTitle: 'Upgrading to a new version',
  upgradeSteps: [
    '<strong>Download the new version</strong> and open the file. A newer version replaces the one you have, and your worlds use it the next time you load them.',
    '<strong>Still running the old version?</strong> (or Minecraft says it is already installed): go to <em>Settings → Storage</em>, delete Ancient Egypt under both <em>Resource Packs</em> and <em>Behavior Packs</em>, then open the new file again.',
    '<strong>Check the world:</strong> in the world’s <em>Edit</em> screen, under <em>Behavior Packs</em> and <em>Resource Packs</em>, make sure Ancient Egypt is active. A world you imported or downloaded can carry its own old copy: deactivate it there, save, and activate the new one.',
  ],
  upgradeServer: 'On a server, replace the add-on’s folders in <em>behavior_packs</em> and <em>resource_packs</em> with the new ones and restart it.',
  upgradeJava: 'Delete the old Ancient Egypt jar from your <em>mods</em> folder and put the new one in its place. Keep only one version in the folder. If the new version needs a newer Fabric API or GeckoLib, update those too.',
  allVersions: 'All versions',
  latestVersion: 'Latest version',
  released: 'released',
  install: 'Install',
  shipsTitle: 'Boats of the Nile',
  shipsLede: 'Craft a boat and use it on the water. The first seat is at the steering oar: W sets more sail, S takes it in, A and D steer. A boat sails fastest with the wind on the quarter and slowly into it – the wind veers round the compass over a few days. Sneak and hit a boat (when nobody is aboard) to pick it up.',
  ships: {
    papyrus_skiff: 'A little boat of bundled papyrus reeds, its ends curling up. Two seats and a paddle: no wind needed, hold W to paddle.',
    felucca: 'The trading boat of the Nile: four seats, a great slanting lateen sail and a cargo of wine jars and linen.',
    royal_barge: 'Ten seats, a lotus flower rising at the bow and the stern, a golden hull, oars out, a red-and-white striped sail and the pharaoh’s kiosk with its canopy. The fastest boat on the river.',
  },
  beingsTitle: 'People and animals',
  beingsLede: 'Medjay guards and spearmen live in the mud-brick houses. They leave you in peace – and fight anything hostile that comes near. Give one a deben and they may follow you. Tomb robbers and mummies are another matter.',
  kinds: { hostile: 'Hostile', neutral: 'Neutral', passive: 'Peaceful', companion: 'Can be hired', tame: 'Can be tamed', god: 'God', bound: 'Boss – can be bound', mount: 'Can be ridden' },
  whereLabel: 'Where',
  beings: {
    medjay: ['Mud-brick houses, and the desert and savanna by day.', 'A linen headcloth, a copper khopesh and a cowhide shield that turns aside blows from the front. Give him deben to hire him: he follows you, sits when told to and fights at your side.'],
    spearman: ['Mud-brick houses, and the desert and savanna by day.', 'A red headband with a feather, a long spear and the Eye of Horus on his shield. Hire him with deben, like the Medjay.'],
    pharaoh: ['The Sun Temple.', 'The king of Upper and Lower Egypt, in the striped nemes with the cobra on his brow, a false beard and a collar of gold and lapis, with the crook and the flail. Hurt him, and he rallies his people: every guard nearby gets faster and stronger.'],
    tomb_robber: ['The desert at night, and off the feluccas that come up the river.', 'A dark head-wrap, a bronze dagger, a striped shield and a sack for the gold. Robbers go after you, the villagers – and the guards.'],
    mummy: ['Pyramids, hidden tombs and the desert at night.', 'Wrapped from head to foot in old linen, arms reaching out, eyes glowing green. Its touch slows you and makes you hungry. Does not burn in the sun.'],
    ibis: ['Rivers, swamps and the savanna.', 'The bird of Thoth, white with a black head and a long curved beak. Feed it fish to tame it: it follows you, sits when told to, and cries a warning when something hostile comes near. Sneak and use it with an empty hand, and it rides on your shoulder.'],
    caravan_camel: ['The desert.', 'A dromedary in a red-and-gold saddle cloth with tassels and saddle bags. Climb on with an empty hand: two can ride, the one in front steers. Dates heal it.'],
    crocodile: ['Rivers and swamps.', 'The crocodile of Sobek, long and low, lying in the water. It breathes underwater and bites hard. Drops leather.'],
    giant_scorpion: ['The desert and the badlands at night.', 'As big as a dog, its claws held out and its tail arched over its back. Its sting poisons.'],
    ra: ['The Sun Temple.', 'The sun god, with a falcon’s head and the blazing sun disc above it. He fights every monster near him and burns them with sunfire. Bring him gold and he gives you a gift: date wine, a war chariot – or the Eye of Ra.'],
    anubis: ['The Sun Temple.', 'The jackal-headed guide of the dead, in black and gold, with his was-sceptre. He hunts the undead. Bring him linen for the wrappings and he gives you a gift: an Ankh, or now and then his sceptre.'],
    bastet: ['The Sun Temple.', 'The cat goddess, protector of homes, with a sistrum in her hand. Bring her fish and she gives you an Ankh, the key of life – sometimes a Sun Seed.'],
    living_sphinx: ['The desert – rarely, and at the Sphinx.', 'A great lion with the head of a pharaoh, four blocks long and nearly three high. It guards the desert. Drops a Sphinx Claw.'],
    ammit: ['The desert at night – rarely.', 'The Devourer: a crocodile’s head, a lion’s forequarters and the hindquarters of a hippo. A boss. Weaken her, then bind her with the Chain of Ma’at – and she is yours: she follows you and fights for you.'],
    apophis: ['The river at night.', 'The great serpent of chaos, enemy of the sun, purple-black with a cobra’s hood. A boss. He may rise under your boat when you sail the river by night. Drops his scales and a heart of the sea.'],
  },
  godsTitle: 'Gods and monsters',
  godsLede: 'The gods come to the Sun Temple, and the monsters of the old stories walk the land. Bring the gods an offering and they give a gift – once in a while.',
  templeTitle: 'The Sun Temple',
  temple: 'A pylon gateway with two obelisks before it, a court of lotus columns round a sacred pool, and the sanctuary under a ceiling of stars where Ra, Anubis and Bastet come – and the Pharaoh, with a chest of gifts at the golden altar. Very rare in the world; Bastet may give you a Sun Seed to raise your own.',
  placesTitle: 'Places',
  places: [
    ['Pyramids', 'True pyramids of great limestone blocks faced with white casing stone, a golden capstone on top. A passage from the north leads to the burial chamber: hieroglyphs on the walls, a granite sarcophagus, the grave goods – and the mummies who guard them. On Java: /locate structure egypt:pyramid.'],
    ['The Sphinx', 'A lion with a pharaoh’s head lying in the sand, a stele between its paws. Look closely between the paws: a hidden way leads down to a secret chamber under its body. The Living Sphinx keeps watch.'],
    ['Hidden tombs', 'Cut deep into the rock under the desert, like the tombs of the Valley of the Kings. Only a stone doorway shows above the sand. Stairs lead down to a corridor of hieroglyphs and a burial chamber under a ceiling of blue stars, with a sarcophagus, treasure – and mummies.'],
    ['Mud-brick houses', 'In the desert and the savanna: walls of sun-dried brick with a painted frieze, a flat roof of palm beams and papyrus, a date palm at the corner. A Medjay guard and a spearman live there.'],
    ['Raids', 'On a night by the river, a felucca may come ashore near you with four tomb robbers. Beat them, and the felucca is yours: sneak and hit it to pick it up.'],
    ['The Pyramid Kit', 'Builds a little pyramid in front of you, its doorway towards you, with a chamber and a chest inside.'],
  ],
  gearTitle: 'Gear',
  gearLede: 'Everything can be crafted. The pyramids, the tombs and the Pharaoh have the best of it.',
  gear: [
    ['Great stone blocks', 'Great Limestone, Great Granite and white Casing Stone are two blocks wide, high and deep: each block shows its own quarter of one huge stone, so whatever you build reads as massive ashlar courses with a joint every two blocks – like the real pyramids.'],
    ['Hieroglyphs', 'The Hieroglyph Wall carved in sandstone, the painted Hieroglyph Frieze in blue and red, and the gold Cartouche Wall with a king’s name. Plus mud brick, lotus columns, blue faience tiles, the golden capstone, papyrus, palm trunks and fronds.'],
    ['Crowns and headdresses', 'The Nemes headdress with its blue and gold stripes, the Double Crown of Upper and Lower Egypt, the Blue War Crown, the queens’ Vulture Crown, the Anubis Mask and the plain linen Khat – all 3D when worn.'],
    ['Cowhide shields', 'Tall, round-topped shields: plain cowhide, Eye of Horus, Sun of Ra, Scarab, the robbers’ stripes and Apophis scales. Java: hold it up (use it) to block, like a vanilla shield. Bedrock: carry it in either hand and sneak – blows from the front are blocked.'],
    ['Weapons', 'The Khopesh, the sickle sword of Egypt; the Spear; the quick Bronze Dagger; and the Golden Khopesh – better than diamond.'],
    ['Camels and chariots', 'Ride a Caravan Camel through the desert, two in the saddle. The War Chariot, drawn by two white horses with red plumes, races along the ground: climb in and drive.'],
    ['The Eye of Ra', 'From Ra himself. It hits hard, and when you use it a beam of sunfire strikes where you look and sets everything there alight.'],
    ['The Was-Sceptre', 'Anubis’s sceptre of power, from Anubis himself. Better than any sword.'],
    ['The Ankh', 'The key of life: it heals, shields you, makes you stronger and faster for a while, and takes away every bad effect.'],
    ['The Chain of Ma’at', 'The chain of truth and order that binds Ammit: iron, a feather of Ma’at, gold, linen – and a Sphinx Claw.'],
    ['Deben, dates and date wine', 'Deben, rings of copper, hire the guards. Dates feed you and your camel. Date wine heals a little and makes you strong – and a little dizzy.'],
    ['Banners', 'The Eye of Horus, the Sun of Ra and the Scarab, each on a blue and gold pole that flaps in the wind.'],
  ],
  itemsTitle: 'All the items',
  itemsLede: 'Weapons, shields, crowns, boats, banners, the gods’ gifts, the Pyramid Kit, the war chariot and the blocks.',
  footerSource: (src, issues) => `Ancient Egypt is free and open source. ${src('Source code on GitHub')} · ${issues('Report a problem')}`,
  footerLegal: 'Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft. Not affiliated with any film, series or game about Egypt either – all the people, places and gear are our own.',
};

const da = {
  allMods: 'Alle vores mods',
  name: 'Det gamle Egypten',
  title: 'Det gamle Egypten – tilføjelse og mod til Minecraft',
  description: 'Det gamle Egypten til Minecraft Bedrock og Java Edition: udforsk pyramider af store stenblokke, find det hemmelige kammer under sfinksen og de skjulte grave under sandet, bær faraoernes kroner, rid på en kamel eller kør en stridsvogn, sejl på Nilen i en feluk eller kongebåden, hyr medjay-vagter, kæmp mod mumier og gravrøvere, og mød Ra, Anubis og Bastet i Soltemplet. Gratis download.',
  tagline: 'Gå som en farao! Byg med store stenblokke og vægge af hieroglyffer, udforsk pyramider og skjulte grave fulde af guld – og mumier – rid på kameler og kør stridsvogn, sejl på Nilen, og bring offergaver til Ra, Anubis og Bastet i Soltemplet.',
  download: 'iPad, telefon, konsol & Windows: Bedrock',
  downloadJava: 'Mac & pc: Java Edition',
  which: '<b>Hvilken skal jeg bruge?</b> Spiller du på <b>iPad</b>, iPhone, Android, Xbox, PlayStation, Switch eller Minecraft til Windows? Så er det <b>Bedrock Edition</b> – tag den første download. Spiller du på en computer med Minecraft <b>Java Edition</b>-launcheren (Mac, Windows eller Linux)? Så tag Java-downloaden. I tvivl? Hvis Minecraft er købt i App Store eller Google Play, er det Bedrock.',
  bedrockTitle: 'Installér på iPad, telefon, konsol eller Windows (Bedrock)',
  javaTitle: 'Installér på Mac eller pc (Java Edition)',
  steps: (link) => [
    `<strong>Download</strong> ${link} på din Windows-pc, Android-telefon eller -tablet, iPhone eller iPad.`,
    '<strong>Åbn filen.</strong> Minecraft starter og importerer begge pakker.',
    '<strong>Opret eller redigér en verden.</strong> Slå <em>Ancient Egypt</em> til under <em>Adfærdspakker</em>. Ressourcepakken kommer automatisk med.',
    '<strong>Tag til ørkenen</strong> – der ligger pyramiderne, sfinksen og lerstenshusene – eller lav en båd og sejl på floden.',
  ],
  javaSteps: (jar, fabric, api, gecko) => [
    `<strong>Installér</strong> ${fabric} til Minecraft 26.3.`,
    `<strong>Download</strong> ${jar} samt ${api} og ${gecko}.`,
    '<strong>Læg alle tre filer</strong> i din <em>mods</em>-mappe, og start Minecraft med Fabric-profilen.',
    '<strong>Tag til ørkenen</strong>, eller find det hele under fanen <em>Det gamle Egypten</em> i kreativ tilstand.',
  ],
  serverNote: (bp, rp) => `Kører du en server? Brug den separate ${bp('adfærdspakke')} og ${rp('ressourcepakke')}. Xbox, PlayStation og Switch kan ikke importere tilføjelser fra filer, men du kan deltage i en verden eller Realm, der har tilføjelsen.`,
  upgradeTitle: 'Opdatering til en ny version',
  upgradeSteps: [
    '<strong>Hent den nye version</strong>, og åbn filen. En nyere version erstatter den, du har, og dine verdener bruger den, næste gang du åbner dem.',
    '<strong>Kører den gamle version stadig?</strong> (eller siger Minecraft, at den allerede er installeret): Gå til <em>Indstillinger → Lagerplads</em>, slet Ancient Egypt under både <em>Ressourcepakker</em> og <em>Adfærdspakker</em>, og åbn så den nye fil igen.',
    '<strong>Tjek verdenen:</strong> Sørg for, at Ancient Egypt er slået til under <em>Adfærdspakker</em> og <em>Ressourcepakker</em>, når du redigerer verdenen. En verden, du har importeret eller hentet, kan have sin egen gamle kopi med: Slå den fra dér, gem, og slå den nye til.',
  ],
  upgradeServer: 'På en server skal du erstatte tilføjelsens mapper i <em>behavior_packs</em> og <em>resource_packs</em> med de nye og genstarte den.',
  upgradeJava: 'Slet den gamle Ancient Egypt-jar fra din <em>mods</em>-mappe, og læg den nye i stedet. Hav kun én version i mappen. Kræver den nye version en nyere Fabric API eller GeckoLib, så opdatér dem også.',
  allVersions: 'Alle versioner',
  latestVersion: 'Nyeste version',
  released: 'udgivet',
  install: 'Installér',
  shipsTitle: 'Nilens både',
  shipsLede: 'Lav en båd, og brug den på vandet. Den første plads er ved styreåren: W sætter mere sejl, S tager sejl ind, A og D styrer. En båd sejler hurtigst med vinden ind agten for tværs og langsomt op mod den – vinden drejer rundt om kompasset over nogle dage. Snig og slå på en båd (når ingen er om bord) for at samle den op.',
  ships: {
    papyrus_skiff: 'En lille båd af bundtede papyrusrør med enderne krøllet op. To pladser og en pagaj: ingen vind nødvendig, hold W for at pagajere.',
    felucca: 'Nilens handelsbåd: fire pladser, et stort skråt latinersejl og en last af vinkrukker og linned.',
    royal_barge: 'Ti pladser, en lotusblomst i stævnen og agterstavnen, et gyldent skrog, årerne ude, et rød- og hvidstribet sejl og faraoens kiosk med baldakin. Den hurtigste båd på floden.',
  },
  beingsTitle: 'Folk og dyr',
  beingsLede: 'Medjay-vagter og spydmænd bor i lerstenshusene. De lader dig være i fred – og slås mod alt fjendtligt, der kommer nær. Giv en af dem deben, så følger de dig måske. Gravrøvere og mumier er en anden sag.',
  kinds: { hostile: 'Fjendtlig', neutral: 'Neutral', passive: 'Fredelig', companion: 'Kan hyres', tame: 'Kan tæmmes', god: 'Gud', bound: 'Boss – kan bindes', mount: 'Kan rides' },
  whereLabel: 'Hvor',
  beings: {
    medjay: ['Lerstenshuse, og ørkenen og savannen om dagen.', 'Et hovedklæde af linned, en khopesh af kobber og et kohudsskjold, der parerer slag forfra. Giv ham deben for at hyre ham: han følger dig, sætter sig på kommando og kæmper ved din side.'],
    spearman: ['Lerstenshuse, og ørkenen og savannen om dagen.', 'Et rødt pandebånd med en fjer, et langt spyd og Horus’ øje på skjoldet. Hyr ham for deben, ligesom medjayerne.'],
    pharaoh: ['Soltemplet.', 'Kongen af Øvre og Nedre Egypten, i det stribede nemes med kobraen i panden, et kunstigt skæg og en krave af guld og lapis, med stav og plejl. Sår du ham, samler han sit folk: alle vagter i nærheden bliver hurtigere og stærkere.'],
    tomb_robber: ['Ørkenen om natten, og fra de feluker, der kommer op ad floden.', 'Et mørkt hovedklæde, en bronzedolk, et stribet skjold og en sæk til guldet. Røvere går efter dig, landsbyboerne – og vagterne.'],
    mummy: ['Pyramider, skjulte grave og ørkenen om natten.', 'Svøbt fra top til tå i gammelt linned, med armene rakt frem og øjne, der gløder grønt. Dens berøring gør dig langsom og sulten. Brænder ikke i solen.'],
    ibis: ['Floder, sumpe og savannen.', 'Thots fugl, hvid med sort hoved og et langt, krumt næb. Giv den fisk for at tæmme den: den følger dig, sætter sig på kommando og skriger en advarsel, når noget fjendtligt kommer nær. Snig og brug den med tom hånd, så sidder den på din skulder.'],
    caravan_camel: ['Ørkenen.', 'En dromedar med et rødt og gyldent sadeldækken med kvaster og sadeltasker. Stig op med tom hånd: to kan ride, den forreste styrer. Dadler heler den.'],
    crocodile: ['Floder og sumpe.', 'Sobeks krokodille, lang og lav, liggende i vandet. Den kan ånde under vand og bider hårdt. Efterlader læder.'],
    giant_scorpion: ['Ørkenen og de røde klipper om natten.', 'Stor som en hund, med kløerne rakt frem og halen bøjet over ryggen. Dens brod forgifter.'],
    ra: ['Soltemplet.', 'Solguden, med falkehoved og den flammende solskive over det. Han slås mod alle monstre nær ham og brænder dem med solild. Giv ham guld, så giver han dig en gave: dadelvin, en stridsvogn – eller Ras øje.'],
    anubis: ['Soltemplet.', 'De dødes sjakalhovedede fører, i sort og guld, med sit was-scepter. Han jager de udøde. Giv ham linned til svøbene, så giver han dig en gave: en ankh, eller en gang imellem hans scepter.'],
    bastet: ['Soltemplet.', 'Kattegudinden, hjemmenes beskytter, med en sistrum i hånden. Giv hende fisk, så giver hun dig en ankh, livets nøgle – nogle gange et solfrø.'],
    living_sphinx: ['Ørkenen – sjældent, og ved sfinksen.', 'En stor løve med et faraohoved, fire blokke lang og næsten tre høj. Den vogter ørkenen. Efterlader en sfinkseklo.'],
    ammit: ['Ørkenen om natten – sjældent.', 'Sjælesluger: krokodillehoved, løveforkrop og flodhestebagkrop. En boss. Svæk hende, og bind hende så med Maats kæde – så er hun din: hun følger dig og kæmper for dig.'],
    apophis: ['Floden om natten.', 'Kaosslangen, solens fjende, lilla-sort med en kobras hætte. En boss. Han kan stige op under din båd, når du sejler på floden om natten. Efterlader sine skæl og et havets hjerte.'],
  },
  godsTitle: 'Guder og uhyrer',
  godsLede: 'Guderne kommer til Soltemplet, og uhyrerne fra de gamle fortællinger går rundt i landet. Giv guderne et offer, så giver de en gave – en gang imellem.',
  templeTitle: 'Soltemplet',
  temple: 'En pylonport med to obelisker foran, en gård af lotussøjler omkring en hellig dam, og helligdommen under et loft af stjerner, hvor Ra, Anubis og Bastet kommer – og faraoen, med en kiste med gaver ved det gyldne alter. Meget sjældent i verden; Bastet giver dig måske et solfrø, så du kan rejse dit eget.',
  placesTitle: 'Steder',
  places: [
    ['Pyramider', 'Ægte pyramider af store kalkstensblokke beklædt med hvid beklædningssten og med en gylden topsten. En gang fra nordsiden fører ind til gravkammeret: hieroglyffer på væggene, en granitsarkofag, gravgaverne – og mumierne, der vogter dem. På Java: /locate structure egypt:pyramid.'],
    ['Sfinksen', 'En løve med et faraohoved, der ligger i sandet, med en stele mellem poterne. Kig godt efter mellem poterne: en skjult vej fører ned til et hemmeligt kammer under dens krop. Den levende sfinks holder vagt.'],
    ['Skjulte grave', 'Hugget dybt ind i klippen under ørkenen, som gravene i Kongernes Dal. Kun en stendør ses over sandet. Trapper fører ned til en gang af hieroglyffer og et gravkammer under et loft af blå stjerner, med en sarkofag, skatte – og mumier.'],
    ['Lerstenshuse', 'I ørkenen og på savannen: vægge af soltørrede sten med en malet frise, et fladt tag af palmebjælker og papyrus og en daddelpalme ved hjørnet. En medjay-vagt og en spydmand bor der.'],
    ['Røvertogter', 'En nat ved floden kan en feluk gå i land nær dig med fire gravrøvere. Slå dem, så er feluken din: snig og slå på den for at samle den op.'],
    ['Pyramidesættet', 'Bygger en lille pyramide foran dig med indgangen mod dig, med et kammer og en kiste indeni.'],
  ],
  gearTitle: 'Udstyr',
  gearLede: 'Alt kan laves på et arbejdsbord. Pyramiderne, gravene og faraoen har det bedste.',
  gear: [
    ['Store stenblokke', 'Stor kalkstensblok, stor granitblok og hvid beklædningssten er to blokke brede, høje og dybe: hver blok viser sin egen fjerdedel af én kæmpesten, så alt, hvad du bygger, ligner mægtige kvadersten med en fuge for hver anden blok – som de rigtige pyramider.'],
    ['Hieroglyffer', 'Hieroglyfvæggen hugget i sandsten, den malede hieroglyffrise i blåt og rødt, og kartouchevæggen i guld med en konges navn. Desuden lersten, lotussøjler, blå fajancefliser, den gyldne topsten, papyrus, palmestammer og palmeblade.'],
    ['Kroner og hovedklæder', 'Nemes-hovedklædet med blå og gyldne striber, dobbeltkronen for Øvre og Nedre Egypten, den blå krigskrone, dronningernes gribbekrone, anubismasken og den enkle linned-khat – alle i 3D, når du bærer dem.'],
    ['Kohudsskjolde', 'Høje skjolde med rund top: almindelig kohud, Horus’ øje, Ras sol, skarabæ, røvernes striber og Apofis’ skæl. Java: hold det op (brug det) for at parere, som et almindeligt skjold. Bedrock: bær det i en af hænderne og snig – slag forfra pareres.'],
    ['Våben', 'Khopeshen, Egyptens seglsværd; spyddet; den hurtige bronzedolk; og den gyldne khopesh – bedre end diamant.'],
    ['Kameler og stridsvogne', 'Rid gennem ørkenen på en karavanekamel, to i sadlen. Stridsvognen, trukket af to hvide heste med røde fjerbuske, suser hen over jorden: stig op og kør.'],
    ['Ras øje', 'Fra Ra selv. Det slår hårdt, og når du bruger det, rammer en stråle af solild, hvor du kigger, og sætter ild i alt dér.'],
    ['Was-scepteret', 'Anubis’ magtens scepter, fra Anubis selv. Bedre end noget sværd.'],
    ['Ankh', 'Livets nøgle: den heler, skærmer dig, gør dig stærkere og hurtigere et stykke tid og fjerner alle dårlige virkninger.'],
    ['Maats kæde', 'Sandhedens og ordenens kæde, der binder Ammit: jern, en af Maats fjer, guld, linned – og en sfinkseklo.'],
    ['Deben, dadler og dadelvin', 'Deben, ringe af kobber, hyrer vagterne. Dadler mætter dig og din kamel. Dadelvin heler lidt og gør dig stærk – og lidt svimmel.'],
    ['Bannere', 'Horus’ øje, Ras sol og skarabæen, hver på en blå og gylden stang, der blafrer i vinden.'],
  ],
  itemsTitle: 'Alle tingene',
  itemsLede: 'Våben, skjolde, kroner, både, bannere, gudernes gaver, pyramidesættet, stridsvognen og blokkene.',
  footerSource: (src, issues) => `Det gamle Egypten er gratis og open source. ${src('Kildekode på GitHub')} · ${issues('Meld et problem')}`,
  footerLegal: 'Ikke et officielt Minecraft-produkt. Ikke godkendt af eller tilknyttet Mojang eller Microsoft. Heller ikke tilknyttet nogen film, serie eller spil om Egypten – alle folk, steder og alt udstyr er vores egne.',
};

export const STRINGS = { en, da };
