package dk.ulfen.egypt.species;

import java.util.List;

/** The shared numbers in data/egypt/rules.json: date wine and the Ankh, shields, raids, the kit, Apophis, the chariot, the Eye of Ra, the banners and the places. */
public record Rules(Mead mead, Mead apple, Blocking blocking, Raid raid, Kit kit, Apophis apophis, Chariot chariot, Gear.Sunbeam sunbeam, List<Flag> flags, Places places) {
	public record Mead(List<Effect> effects, int hunger) {}

	public record Effect(String id, int seconds, int amplifier) {}

	/** Degrees either side of where you face that count as "the front"; a guard's chance to block; durability. */
	public record Blocking(double arc, double mobChance, int durability, double wear) {}

	/** Checked every `every` seconds at night; 1 in `chance`; not again for `cooldown` minutes. The boat and its crew. */
	public record Raid(int every, int chance, int cooldown, int near, int far, String ship, List<String> crew) {}

	public record Kit(int ahead) {}

	/** Apophis rises: every `every` seconds at night, over `depth` blocks of water, 1 in `chance`, `distance` off. */
	public record Apophis(int every, int chance, int cooldown, int depth, int distance) {}

	public record Chariot(double speed, float width, float height, double health, List<List<Double>> seats) {}

	public record Flag(String id, float width, float height, double health) {}

	public record Folk(String id, List<Integer> at) {}

	public record Place(List<Folk> folk, List<Integer> chest, List<Integer> door, int skirt, List<Integer> size, int seedAhead) {}

	public record Places(Place house, Place pyramid, Place sphinx, Place tomb, Place temple, Place kit) {}
}
