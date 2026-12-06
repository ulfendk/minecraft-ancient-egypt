package dk.ulfen.egypt.species;

import org.jspecify.annotations.Nullable;

/**
 * One item of the mod, from data/egypt/items.json (src/items.mjs). `kind` is one of
 * basic, food, sword, sunbeam, shield, ship, flag, hat, drink, apple, chariot, kit, tree;
 * `design` is a shield's painting, `sunbeam` the Eye of Ra's beam, `food` what dates do.
 */
public record Gear(String id, String kind, int stack, @Nullable Sword sword, @Nullable Hat hat, @Nullable String design, @Nullable Sunbeam sunbeam, @Nullable Food food) {
	/** The Eye of Ra: up to `range` blocks; everything within `radius` burns for `seconds` and takes `damage`. */
	public record Sunbeam(int range, int cooldown, double radius, double damage, int seconds) {}

	public record Sword(float damage, float speed, int durability, String tier, String repair, int enchant) {}

	public record Hat(int armor) {}

	public record Food(int hunger, float saturation) {}
}
