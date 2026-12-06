package dk.ulfen.egypt;

import dk.ulfen.egypt.species.SpeciesRegistry;
import net.fabricmc.api.ModInitializer;

public class Egypt implements ModInitializer {
	public static final String MOD_ID = "egypt";

	@Override
	public void onInitialize() {
		SpeciesRegistry.load();
		EgyptRegistry.register();
		Raids.register();
		ApophisRising.register();
	}
}
