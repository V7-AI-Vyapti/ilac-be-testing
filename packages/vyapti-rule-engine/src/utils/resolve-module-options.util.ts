import type {
    ResolvedRuleEngineModuleOptions,
    RuleEngineModuleOptions,
} from '../types/module.types.js';

function resolveRuleEngineModuleOptions(
    options: RuleEngineModuleOptions,
): ResolvedRuleEngineModuleOptions {
    return {
        routePrefix: options.routePrefix,
        canConfigureEngine: options.canConfigureEngine,
        loadFacts: options.loadFacts ?? null,
        listKnownFacts: options.listKnownFacts ?? null,
    };
}

export { resolveRuleEngineModuleOptions };
