package dk.ulfen.egypt.client;

import dk.ulfen.egypt.EgyptRegistry;
import dk.ulfen.egypt.species.SpeciesRegistry;
import net.fabricmc.api.ClientModInitializer;
import net.minecraft.client.renderer.entity.EntityRendererProvider;
import net.minecraft.client.renderer.entity.EntityRenderers;
import net.minecraft.world.entity.EntityType;

public class EgyptClient implements ClientModInitializer {
	@Override
	public void onInitializeClient() {
		EgyptRegistry.TYPES.forEach((id, type) -> geo(type, id, SpeciesRegistry.get(id).glow(), 1, 0.4F));
		EgyptRegistry.SHIPS.forEach((id, type) -> geo(type, id, false, SpeciesRegistry.ship(id).scale(), SpeciesRegistry.ship(id).width() * 0.5F));
		EgyptRegistry.FLAGS.forEach((id, type) -> geo(type, id, false, 1, 0.2F));
		geo(EgyptRegistry.CHARIOT, "war_chariot", false, 1, 0.8F);
	}

	@SuppressWarnings({ "unchecked", "rawtypes" })
	private static void geo(EntityType<?> type, String id, boolean glow, float scale, float shadow) {
		EntityRenderers.register((EntityType) type, (EntityRendererProvider) ctx -> new BeingRenderer(ctx, id, glow, scale, shadow));
	}
}
