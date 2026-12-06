package dk.ulfen.egypt;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import dk.ulfen.egypt.entity.ShipEntity;
import dk.ulfen.egypt.species.Rules;
import dk.ulfen.egypt.species.SpeciesRegistry;
import net.fabricmc.fabric.api.event.lifecycle.v1.ServerTickEvents;
import net.minecraft.core.BlockPos;
import net.minecraft.network.chat.Component;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.tags.FluidTags;
import net.minecraft.world.Difficulty;
import net.minecraft.world.entity.EntitySpawnReason;
import net.minecraft.world.entity.Mob;
import net.minecraft.world.level.Level;
import org.jspecify.annotations.Nullable;

/**
 * Apophis rises: now and then, when a player is out on the river in a boat at night, the
 * serpent of chaos comes up out of the water near them (as scripts/apophis.js on Bedrock).
 */
public final class ApophisRising {
	private static final Map<UUID, Long> LAST = new HashMap<>();

	private ApophisRising() {}

	/** Blocks of water under `at`, counting down from the surface (found within 4 blocks below). */
	public static int depth(ServerLevel level, BlockPos at) {
		BlockPos p = at;
		for (int k = 0; k < 4 && !level.getFluidState(p).is(FluidTags.WATER); k++) p = p.below();
		int d = 0;
		while (d < 64 && level.getFluidState(p.below(d)).is(FluidTags.WATER)) d++;
		return d;
	}

	/** Apophis rises a little way off, under the surface. Returns him, or null if the water is too shallow. */
	public static @Nullable Mob rise(ServerLevel level, BlockPos at) {
		Rules.Apophis s = SpeciesRegistry.rules().apophis();
		for (int k = 0; k < 12; k++) {
			double a = level.getRandom().nextDouble() * Math.PI * 2;
			BlockPos p = BlockPos.containing(at.getX() + Math.cos(a) * s.distance(), at.getY(), at.getZ() + Math.sin(a) * s.distance());
			if (depth(level, p) < s.depth()) continue;
			Mob m = EgyptRegistry.type("apophis").create(level, EntitySpawnReason.EVENT);
			if (m == null) return null;
			m.snapTo(p.getX() + 0.5, p.getY() - 2, p.getZ() + 0.5, level.getRandom().nextFloat() * 360, 0);
			level.addFreshEntity(m);
			for (ServerPlayer pl : level.players()) {
				if (pl.blockPosition().distSqr(at) > 96 * 96) continue;
				pl.sendOverlayMessage(Component.translatable(Egypt.MOD_ID + ".apophis"));
				level.playSound(null, pl.blockPosition(), SoundEvents.ELDER_GUARDIAN_CURSE, SoundSource.HOSTILE, 1.5F, 0.6F);
			}
			return m;
		}
		return null;
	}

	private static void tick(ServerLevel level) {
		Rules.Apophis s = SpeciesRegistry.rules().apophis();
		if (level.dimension() != Level.OVERWORLD || level.getGameTime() % (s.every() * 20L) != 0) return;
		if (level.getDifficulty() == Difficulty.PEACEFUL) return;
		long time = level.getDefaultClockTime() % 24000;
		if (time < 13000 || time > 22500) return;
		long now = level.getGameTime();
		for (ServerPlayer p : level.players()) {
			if (!(p.getVehicle() instanceof ShipEntity ship)) continue;
			if (now - LAST.getOrDefault(p.getUUID(), Long.MIN_VALUE / 2) < s.cooldown() * 60L * 20) continue;
			if (level.getRandom().nextInt(s.chance()) != 0) continue;
			if (depth(level, ship.blockPosition()) < s.depth()) continue;
			LAST.put(p.getUUID(), now);
			rise(level, ship.blockPosition());
		}
	}

	static void register() {
		ServerTickEvents.END_LEVEL_TICK.register(ApophisRising::tick);
	}
}
