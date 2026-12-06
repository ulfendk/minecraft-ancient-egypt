package dk.ulfen.egypt.item;

import dk.ulfen.egypt.entity.BeingLogic;
import dk.ulfen.egypt.species.Gear;
import net.minecraft.core.particles.ParticleTypes;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.Level;
import net.minecraft.world.phys.HitResult;
import net.minecraft.world.phys.Vec3;
import org.jspecify.annotations.Nullable;

/** The Eye of Ra: hits hard, and when you use it a beam of sunfire strikes where you look (as scripts/gods.js on Bedrock). */
public class SunbeamItem extends Item {
	private final Gear.Sunbeam beam;

	public SunbeamItem(Gear.Sunbeam beam, Properties props) {
		super(props);
		this.beam = beam;
	}

	/** Where the beam strikes: what the player looks at, up to the range; null if nothing. */
	public static @Nullable Vec3 target(Player player, double range) {
		HitResult hit = player.pick(range, 1.0F, true);
		if (hit.getType() == HitResult.Type.MISS) return null;
		return hit.getLocation();
	}

	@Override
	public InteractionResult use(Level level, Player player, InteractionHand hand) {
		ItemStack stack = player.getItemInHand(hand);
		if (!(level instanceof ServerLevel server)) return InteractionResult.SUCCESS;
		Vec3 at = target(player, this.beam.range());
		if (at == null) return InteractionResult.PASS;
		// A line of flame from the eye to where it strikes.
		Vec3 from = player.getEyePosition();
		Vec3 d = at.subtract(from);
		int n = (int) Math.ceil(d.length() / 0.7);
		for (int k = 0; k <= n; k++) {
			Vec3 p = from.add(d.scale(k / (double) n));
			server.sendParticles(ParticleTypes.FLAME, p.x, p.y, p.z, 1, 0, 0, 0, 0);
		}
		BeingLogic.burn(server, player, at, this.beam.radius(), this.beam.seconds(), (float) this.beam.damage());
		player.getCooldowns().addCooldown(stack, this.beam.cooldown() * 20);
		stack.hurtAndBreak(1, player, hand);
		return InteractionResult.SUCCESS;
	}
}
