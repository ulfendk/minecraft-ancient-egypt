package dk.ulfen.egypt.test;

import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.List;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;

import dk.ulfen.egypt.EgyptRegistry;
import dk.ulfen.egypt.Sea;
import dk.ulfen.egypt.Raids;
import dk.ulfen.egypt.entity.Being;
import dk.ulfen.egypt.entity.FlagEntity;
import dk.ulfen.egypt.entity.Hostile;
import dk.ulfen.egypt.entity.ShoulderBird;
import dk.ulfen.egypt.entity.ShipEntity;
import dk.ulfen.egypt.entity.Ally;
import dk.ulfen.egypt.entity.RiverSerpent;
import dk.ulfen.egypt.entity.Chariot;
import dk.ulfen.egypt.entity.BeingLogic;
import dk.ulfen.egypt.ApophisRising;
import dk.ulfen.egypt.item.TempleSeedItem;
import dk.ulfen.egypt.block.BigBlock;
import dk.ulfen.egypt.entity.CaravanCamel;
import net.minecraft.world.effect.MobEffectInstance;
import dk.ulfen.egypt.item.KitItem;
import dk.ulfen.egypt.species.Gear;
import dk.ulfen.egypt.species.ShipSpec;
import dk.ulfen.egypt.species.Species;
import dk.ulfen.egypt.species.SpeciesRegistry;
import net.fabricmc.fabric.api.gametest.v1.GameTest;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.effect.MobEffects;
import net.minecraft.world.item.Items;
import net.minecraft.core.component.DataComponents;
import net.minecraft.world.item.component.ItemAttributeModifiers;
import net.minecraft.core.registries.Registries;
import net.minecraft.gametest.framework.GameTestHelper;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.entity.EquipmentSlot;
import net.minecraft.world.entity.Mob;
import net.minecraft.world.entity.ai.attributes.Attributes;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.phys.AABB;
import net.minecraft.world.phys.Vec3;

/**
 * Server-side checks run by `./gradlew runGameTest` (and in CI): every being spawns as the
 * right kind and size, the water model matches the Bedrock one, the royal barge sails, shields
 * block (from the front only), the crowns are worn on the head, guards are hired and the ibis
 * tamed, the camel carries two, the Pharaoh rallies and the mummy's touch slows, the Pyramid
 * Kit turns its doorway towards you, raids come ashore, the great blocks take their corners,
 * the gods give gifts, Ammit is bound, the Eye of Ra burns, and the places bring their people.
 */
public class EgyptGameTests {
	private static <T extends Mob> T spawn(GameTestHelper helper, String id, int x, int z) {
		T m = helper.spawn(EgyptRegistry.<T>type(id), new BlockPos(x, 1, z));
		m.setNoAi(true);
		return m;
	}

	@GameTest(maxTicks = 100)
	public void everyBeingSpawns(GameTestHelper helper) {
		int x = 1;
		for (Species s : SpeciesRegistry.all()) {
			Mob m = spawn(helper, s.id(), x % 8, 1 + (x / 8) * 4);
			x += 2;
			Class<?> expected = s.mount() != null ? CaravanCamel.class : s.water() ? RiverSerpent.class : s.hostile() ? Hostile.class : s.shoulder() ? ShoulderBird.class : Ally.class;
			if (!expected.isInstance(m)) helper.fail(s.id() + " is a " + m.getClass().getSimpleName());
			if (Math.abs(m.getBbHeight() - s.height()) > 0.01F) helper.fail(s.id() + " is " + m.getBbHeight() + " tall, expected " + s.height());
			if (Math.abs(m.getMaxHealth() - s.health()) > 0.01) helper.fail(s.id() + " has " + m.getMaxHealth() + " health");
		}
		helper.succeed();
	}

	/** Sea.java agrees with src/lib/sea.mjs on every fixture tools/java.mjs wrote. */
	@GameTest(maxTicks = 20)
	public void seaMatchesJs(GameTestHelper helper) {
		JsonArray fixtures;
		try (InputStream in = EgyptGameTests.class.getResourceAsStream("/data/egypt/sea_fixtures.json")) {
			fixtures = new Gson().fromJson(new InputStreamReader(in, StandardCharsets.UTF_8), JsonArray.class);
		} catch (IOException e) {
			throw new IllegalStateException(e);
		}
		int checked = 0;
		for (JsonElement el : fixtures) {
			JsonObject f = el.getAsJsonObject();
			ShipSpec ship = SpeciesRegistry.ship(f.get("ship").getAsString());
			JsonObject w = f.getAsJsonObject("wind");
			Sea.Env env = new Sea.Env(true, false, false, new Sea.Wind(w.get("yaw").getAsDouble(), w.get("strength").getAsDouble()));
			Sea.State s = Sea.State.initial(f.get("start").getAsDouble());
			JsonArray inputs = f.getAsJsonArray("inputs"), states = f.getAsJsonArray("states");
			for (int t = 0; t < inputs.size(); t++) {
				JsonArray in = inputs.get(t).getAsJsonArray(), want = states.get(t).getAsJsonArray();
				Sea.Step r = Sea.step(s, in.get(0).getAsInt(), in.get(1).getAsInt(), ship.sea(), env);
				s = r.state();
				double[] got = { s.yaw(), s.speed(), s.sail(), r.vx(), r.vz() };
				for (int k = 0; k < got.length; k++) {
					if (Math.abs(got[k] - want.get(k).getAsDouble()) > 1e-4) helper.fail(ship.id() + " tick " + t + " value " + k + ": " + got[k] + " vs " + want.get(k));
				}
				checked++;
			}
		}
		if (checked == 0) helper.fail("No sea fixtures");
		helper.succeed();
	}

	/** The royal barge on open water (a pool well longer than she is) sails ahead with full sail. */
	@GameTest(maxTicks = 200)
	public void bargeSails(GameTestHelper helper) {
		BlockPos corner = helper.absolutePos(new BlockPos(-20, 30, -20));
		for (int x = 0; x < 48; x++) for (int z = 0; z < 48; z++) {
			helper.getLevel().setBlock(corner.offset(x, 0, z), Blocks.STONE.defaultBlockState(), 2);
			helper.getLevel().setBlock(corner.offset(x, 1, z), Blocks.WATER.defaultBlockState(), 2);
		}
		ShipEntity ship = helper.spawn(EgyptRegistry.SHIPS.get("royal_barge"), new BlockPos(4, 32, 4));
		Vec3 start = ship.position();
		ship.testInput = new int[] { 1, 0 };
		helper.succeedWhen(() -> helper.assertTrue(ship.position().distanceTo(start) > 1.0 && ship.sea().sail() > 0.5, "The barge has not sailed: " + ship.position()));
	}

	/** A papyrus skiff paddled hard at the shore stops dead with its bow at the land, not in it. */
	@GameTest(maxTicks = 300)
	public void shipRamsLand(GameTestHelper helper) {
		for (int x = 0; x < 8; x++) for (int z = 0; z < 8; z++) {
			helper.setBlock(new BlockPos(x, 1, z), x < 6 ? Blocks.WATER : Blocks.STONE);
			helper.setBlock(new BlockPos(x, 2, z), x < 6 ? Blocks.AIR : Blocks.STONE);
		}
		ShipEntity ship = helper.spawn(EgyptRegistry.SHIPS.get("papyrus_skiff"), new BlockPos(1, 2, 4));
		ship.setYRot(-90);
		ship.setSea(Sea.State.initial(-90));
		ship.testInput = new int[] { 1, 0 };
		double shore = helper.absolutePos(new BlockPos(6, 0, 0)).getX();
		helper.runAfterDelay(200, () -> {
			if (!ship.isAlive()) helper.fail("The boat is gone");
			if (ship.getX() + ship.spec.reach() > shore + 0.6) helper.fail("The bow ran " + (ship.getX() + ship.spec.reach() - shore) + " blocks into the land");
			if (ship.getX() < shore - ship.spec.reach() - 1.5) helper.fail("The boat never reached the shore: " + ship.getX());
			if (ship.sea().speed() != 0) helper.fail("The boat is still pushing at the land: " + ship.sea().speed());
			helper.succeed();
		});
	}

	/** Shields block like a vanilla shield; a guard catches blows from the front, never from behind. */
	@GameTest(maxTicks = 40)
	public void shieldsBlock(GameTestHelper helper) {
		for (Gear g : SpeciesRegistry.gear()) {
			if (!g.kind().equals("shield")) continue;
			ItemStack stack = new ItemStack(EgyptRegistry.item(g.id()));
			if (stack.get(DataComponents.BLOCKS_ATTACKS) == null) helper.fail(g.id() + " does not block");
			if (stack.getMaxDamage() < 100) helper.fail(g.id() + " has no durability");
		}
		Ally w = spawn(helper, "medjay", 2, 2);
		Hostile robber = spawn(helper, "tomb_robber", 2, 4);
		w.setYRot(0);
		w.setYHeadRot(0);
		w.yBodyRot = 0;
		var front = helper.getLevel().damageSources().mobAttack(robber);
		if (!w.logic().wouldBlock(front, 0)) helper.fail("The guard did not block a blow from the front");
		if (w.logic().wouldBlock(front, 0.99F)) helper.fail("The guard blocked beyond his chance");
		robber.teleportTo(robber.getX(), robber.getY(), w.getZ() - 2);
		if (w.logic().wouldBlock(front, 0)) helper.fail("The guard blocked a blow from behind");
		helper.succeed();
	}

	/** Banners and the chariot spawn; the crowns are worn on the head; the blocks are there; dates are food. */
	@GameTest(maxTicks = 60)
	public void gearWorks(GameTestHelper helper) {
		for (var type : EgyptRegistry.FLAGS.values()) if (!(helper.spawn(type, new BlockPos(1, 1, 1)) instanceof FlagEntity)) helper.fail("Banner");
		if (!(helper.spawn(EgyptRegistry.CHARIOT, new BlockPos(5, 1, 5)) instanceof Chariot)) helper.fail("No chariot");
		for (String hat : List.of("nemes", "double_crown", "blue_crown", "vulture_crown", "anubis_mask", "khat")) {
			ItemStack stack = new ItemStack(EgyptRegistry.item(hat));
			var equippable = stack.get(DataComponents.EQUIPPABLE);
			if (equippable == null || equippable.slot() != EquipmentSlot.HEAD) helper.fail(hat + " is not worn on the head");
			double armor = stack.getOrDefault(DataComponents.ATTRIBUTE_MODIFIERS, ItemAttributeModifiers.EMPTY).compute(Attributes.ARMOR, 0, EquipmentSlot.HEAD);
			if (armor < 1) helper.fail(hat + " gives no armour as a helmet");
		}
		for (String b : List.of("great_limestone", "mud_brick", "hieroglyph_wall", "golden_capstone", "scarab_wall_shield")) {
			if (EgyptRegistry.BLOCKS.get(b) == null) helper.fail("No block " + b);
		}
		if (new ItemStack(EgyptRegistry.item("dates")).get(DataComponents.FOOD) == null) helper.fail("Dates are not food");
		helper.succeed();
	}

	/** A great block knows its corner from where it is; turned a quarter, the corners turn with it. */
	@GameTest(maxTicks = 20)
	public void greatBlocks(GameTestHelper helper) {
		BigBlock block = (BigBlock) EgyptRegistry.BLOCKS.get("great_limestone");
		var st = block.at(new BlockPos(11, -60, -9));
		if (st.getValue(BigBlock.QX) != 1 || st.getValue(BigBlock.QY) != 0 || st.getValue(BigBlock.QZ) != 1) helper.fail("Wrong corner at 11,-60,-9: " + st);
		var turned = st.rotate(net.minecraft.world.level.block.Rotation.CLOCKWISE_90);
		if (turned.getValue(BigBlock.QX) != 0 || turned.getValue(BigBlock.QZ) != 1) helper.fail("Turned corner: " + turned);
		helper.setBlock(new BlockPos(2, 1, 2), st);
		helper.succeed();
	}

	/** Guards take deben and follow; the ibis takes fish and perches; the camel carries two. */
	@GameTest(maxTicks = 100)
	public void hireTameAndRide(GameTestHelper helper) {
		var player = helper.makeMockServerPlayerInLevel();
		Ally w = spawn(helper, "medjay", 2, 2);
		player.setItemInHand(InteractionHand.MAIN_HAND, new ItemStack(EgyptRegistry.item("deben"), 64));
		for (int k = 0; k < 60 && !w.isTame(); k++) w.mobInteract(player, InteractionHand.MAIN_HAND);
		if (!w.isTame() || !w.isOwnedBy(player)) helper.fail("The guard was not hired");
		ShoulderBird r = spawn(helper, "ibis", 4, 4);
		player.setItemInHand(InteractionHand.MAIN_HAND, new ItemStack(Items.COD, 64));
		for (int k = 0; k < 60 && !r.isTame(); k++) r.mobInteract(player, InteractionHand.MAIN_HAND);
		if (!r.isTame() || !r.isOwnedBy(player)) helper.fail("The ibis was not tamed");
		if (!r.perch(player) || !r.isPerched()) helper.fail("The ibis did not perch");
		CaravanCamel camel = spawn(helper, "caravan_camel", 6, 2);
		if (!camel.isFood(new ItemStack(EgyptRegistry.item("dates")))) helper.fail("Dates do not feed the camel");
		helper.runAfterDelay(2, () -> {
			if (camel.getItemBySlot(EquipmentSlot.SADDLE).isEmpty()) helper.fail("The camel has no saddle");
			helper.succeed();
		});
	}

	/** The Pharaoh rallies his people; the mummy's touch slows and starves; the scorpion poisons. */
	@GameTest(maxTicks = 60)
	public void powers(GameTestHelper helper) {
		Ally pharaoh = spawn(helper, "pharaoh", 2, 2);
		Ally guard = spawn(helper, "spearman", 4, 2);
		if (pharaoh.logic().rally(helper.getLevel()) < 2) helper.fail("The rally reached no one");
		if (guard.getActiveEffects().isEmpty()) helper.fail("The spearman was not rallied");
		Hostile mummy = spawn(helper, "mummy", 5, 5);
		mummy.logic().afterHit(guard);
		if (!guard.hasEffect(MobEffects.SLOWNESS) || !guard.hasEffect(MobEffects.HUNGER)) helper.fail("The mummy's touch did not slow and starve");
		Hostile scorpion = spawn(helper, "giant_scorpion", 2, 6);
		scorpion.logic().afterHit(pharaoh);
		if (!pharaoh.hasEffect(MobEffects.POISON)) helper.fail("The scorpion did not poison");
		helper.succeed();
	}

	/** The kit builds the pyramid with its doorway where you asked, whichever way it is turned. */
	@GameTest(maxTicks = 40)
	public void kitBuildsTowardsYou(GameTestHelper helper) {
		BlockPos door = helper.absolutePos(new BlockPos(4, 60, 4));
		for (Direction facing : List.of(Direction.NORTH, Direction.EAST)) {
			BlockPos d = facing == Direction.NORTH ? door : door.offset(40, 0, 0);
			if (KitItem.build(helper.getLevel(), d, KitItem.turnFor(facing)) == null) helper.fail("No pyramid template");
			if (!helper.getLevel().getBlockState(d).isAir()) helper.fail("The doorway is blocked (" + facing + "): " + helper.getLevel().getBlockState(d));
			BlockPos inside = d.relative(facing, 3);
			if (!helper.getLevel().getBlockState(inside).isAir()) helper.fail("No passage behind the doorway (" + facing + "): " + helper.getLevel().getBlockState(inside));
			if (!helper.getLevel().getBlockState(inside.above(2)).is(EgyptRegistry.BLOCKS.get("hieroglyph_wall"))) helper.fail("The pyramid is not behind the doorway (" + facing + "): " + helper.getLevel().getBlockState(inside.above(2)));
		}
		helper.succeed();
	}

	/** A raid finds water near a player and comes ashore with its crew. */
	@GameTest(maxTicks = 40)
	public void raidComesAshore(GameTestHelper helper) {
		for (int x = 4; x < 8; x++) for (int z = 0; z < 8; z++) for (int y = 1; y <= 2; y++) helper.setBlock(new BlockPos(x, y, z), Blocks.WATER);
		for (int x = 0; x < 4; x++) for (int z = 0; z < 8; z++) helper.setBlock(new BlockPos(x, 2, z), Blocks.SAND);
		ServerLevel level = helper.getLevel();
		Raids.Landing landing = Raids.findLanding(level, helper.absolutePos(new BlockPos(1, 3, 3)), 4, 6);
		if (landing == null) helper.fail("No landing found");
		List<Mob> crew = Raids.raid(level, landing);
		if (crew.size() != SpeciesRegistry.rules().raid().crew().size()) helper.fail(crew.size() + " robbers");
		if (level.getEntitiesOfClass(ShipEntity.class, new AABB(landing.water()).inflate(3)).isEmpty()) helper.fail("No felucca");
		helper.succeed();
	}

	private static void structure(GameTestHelper helper, String name, int people, int chests) {
		if (helper.getLevel().registryAccess().lookupOrThrow(Registries.STRUCTURE).getValue(EgyptRegistry.id(name)) == null) helper.fail("No " + name + " structure");
		AABB area = helper.getBounds();
		List<Mob> folk = helper.getLevel().getEntitiesOfClass(Mob.class, area, m -> m instanceof Being || m instanceof FlagEntity);
		if (folk.size() != people) helper.fail(folk.size() + " people in the " + name + ", expected " + people);
		for (Mob p : folk) if (!p.isPersistenceRequired() && p instanceof Hostile) helper.fail("Someone in the " + name + " may despawn");
		long found = BlockPos.betweenClosedStream(area.deflate(0.5)).filter(p -> helper.getLevel().getBlockState(p).is(Blocks.CHEST)).count();
		if (found != chests) helper.fail(found + " chests in the " + name);
		helper.succeed();
	}

	@GameTest(structure = "egypt:house", maxTicks = 60)
	public void house(GameTestHelper helper) {
		structure(helper, "house", 2, 1);
	}

	@GameTest(structure = "egypt:pyramid", maxTicks = 60)
	public void pyramid(GameTestHelper helper) {
		structure(helper, "pyramid", 3, 1);
	}

	@GameTest(structure = "egypt:sphinx", maxTicks = 60)
	public void sphinx(GameTestHelper helper) {
		structure(helper, "sphinx", 2, 1);
	}

	@GameTest(structure = "egypt:tomb", maxTicks = 60)
	public void tomb(GameTestHelper helper) {
		structure(helper, "tomb", 2, 1);
	}

	@GameTest(structure = "egypt:temple", maxTicks = 60)
	public void temple(GameTestHelper helper) {
		structure(helper, "temple", 8, 1);
	}

	/** The gods take their offerings and give gifts, then make you wait. */
	@GameTest(maxTicks = 40)
	public void godsGiveGifts(GameTestHelper helper) {
		var player = helper.makeMockServerPlayerInLevel();
		player.setGameMode(net.minecraft.world.level.GameType.SURVIVAL);
		Ally ra = spawn(helper, "ra", 2, 2);
		if (ra.offer(player, new ItemStack(Items.DIRT)) != null) helper.fail("Ra took dirt");
		ItemStack gold = new ItemStack(Items.GOLD_INGOT, 4);
		ItemStack gift = ra.offer(player, gold);
		if (gift == null || gift.isEmpty()) helper.fail("Ra gave nothing for gold");
		if (gold.getCount() != 3) helper.fail("Ra did not take the gold");
		if (ra.offer(player, gold) != null) helper.fail("Ra gave a second gift at once");
		Ally bastet = spawn(helper, "bastet", 4, 4);
		if (bastet.offer(player, new ItemStack(Items.COD)) == null) helper.fail("Bastet gave nothing for a fish");
		Ally anubis = spawn(helper, "anubis", 6, 2);
		if (anubis.offer(player, new ItemStack(EgyptRegistry.item("linen"))) == null) helper.fail("Anubis gave nothing for linen");
		helper.succeed();
	}

	/** The Chain of Ma'at won't hold Ammit at full strength, but binds her once she is weakened. */
	@GameTest(maxTicks = 40)
	public void ammitIsBound(GameTestHelper helper) {
		var player = helper.makeMockServerPlayerInLevel();
		Ally ammit = spawn(helper, "ammit", 3, 3);
		player.setItemInHand(InteractionHand.MAIN_HAND, new ItemStack(EgyptRegistry.item("chain_of_maat")));
		ammit.mobInteract(player, InteractionHand.MAIN_HAND);
		if (ammit.isTame()) helper.fail("Ammit was bound at full strength");
		ammit.setHealth(ammit.getMaxHealth() * 0.2F);
		ammit.mobInteract(player, InteractionHand.MAIN_HAND);
		if (!ammit.isTame() || !ammit.isOwnedBy(player)) helper.fail("The chain did not bind a weakened Ammit");
		helper.succeed();
	}

	/** Ra's sunfire, the Eye of Ra's beam, the chariot's driving, the Ankh. */
	@GameTest(maxTicks = 60)
	public void godlyPowers(GameTestHelper helper) {
		ServerLevel level = helper.getLevel();
		Ally ra = spawn(helper, "ra", 2, 2);
		Hostile sphinx = spawn(helper, "living_sphinx", 5, 5);
		ra.setTarget(sphinx);
		if (!ra.logic().sunfire(level)) helper.fail("Ra sent no sunfire");
		if (!sphinx.isOnFire()) helper.fail("Ra's sunfire did not burn");
		if (!BeingLogic.hunted(ra.species(), sphinx)) helper.fail("Ra does not hunt the sphinx");
		Hostile scorpion = spawn(helper, "giant_scorpion", 1, 7);
		if (BeingLogic.burn(level, null, scorpion.position(), 2.5, 5, 4) < 1) helper.fail("The beam struck nothing");
		if (Chariot.drive(1).z <= 0 || Chariot.drive(-1).z >= 0 || Chariot.drive(-1).z < -0.5) helper.fail("The chariot does not drive forward and slowly back");
		var player = helper.makeMockServerPlayerInLevel();
		player.addEffect(new MobEffectInstance(MobEffects.POISON, 200, 0));
		ItemStack ankh = new ItemStack(EgyptRegistry.item("ankh"));
		ankh.finishUsingItem(level, player);
		if (player.hasEffect(MobEffects.POISON)) helper.fail("The Ankh did not cure poison");
		if (!player.hasEffect(MobEffects.ABSORPTION)) helper.fail("The Ankh gave no absorption");
		helper.succeed();
	}

	/** A Sun Seed raises the temple; the river's depth is measured for Apophis. */
	@GameTest(maxTicks = 40)
	public void seedAndRiver(GameTestHelper helper) {
		ServerLevel level = helper.getLevel();
		BlockPos centre = helper.absolutePos(new BlockPos(4, 100, 4));
		BlockPos corner = TempleSeedItem.grow(level, centre);
		if (corner == null) helper.fail("No temple template");
		var chest = SpeciesRegistry.rules().places().temple().chest();
		BlockPos at = corner.offset(chest.get(0), SpeciesRegistry.rules().places().temple().skirt() + chest.get(1), chest.get(2));
		if (!level.getBlockState(at).is(Blocks.CHEST)) helper.fail("No chest in the raised temple: " + level.getBlockState(at));
		for (int y = 1; y <= 3; y++) helper.setBlock(new BlockPos(2, y, 2), Blocks.WATER);
		int d = ApophisRising.depth(level, helper.absolutePos(new BlockPos(2, 4, 2)));
		if (d != 3) helper.fail("The water is " + d + " deep, not 3");
		helper.succeed();
	}
}
