// Every being in the add-on, in the order they appear in the creative menu and on the website.
import { medjay, mummy, pharaoh, spearman, tombRobber } from './egyptians.mjs';
import { camel, crocodile, ibis, scorpion } from './animals.mjs';
import { anubis, bastet, ra } from './gods.mjs';
import { ammit, apophis, sphinx } from './monsters.mjs';

export const CREATURES = [medjay, spearman, pharaoh, tombRobber, mummy, ibis, camel, crocodile, scorpion, ra, anubis, bastet, sphinx, ammit, apophis];

export const KINDS = ['hostile', 'neutral', 'passive', 'companion'];
for (const c of CREATURES) {
  if (!KINDS.includes(c.kind)) throw new Error(`${c.id}: unknown kind ${c.kind}`);
  if (c.kind === 'companion' && !c.tame) throw new Error(`${c.id}: companions need tame items`);
}
