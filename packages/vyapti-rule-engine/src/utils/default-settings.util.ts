import { ENGINE_DEFAULTS } from '../rule-engine.constants.js';
import type { PackSettings } from '../types/engine.types.js';

function defaultPackSettings(
    settings?: Partial<PackSettings> | null,
): PackSettings {
    return {
        maxPasses: settings?.maxPasses ?? ENGINE_DEFAULTS.MAX_PASSES,
        maxRecommendations:
            settings?.maxRecommendations ?? ENGINE_DEFAULTS.MAX_RECOMMENDATIONS,
        includeHiddenFacts: settings?.includeHiddenFacts ?? false,
    };
}

export { defaultPackSettings };
