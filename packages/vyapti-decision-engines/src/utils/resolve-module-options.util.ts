import type {
    DecisionEngineModuleOptions,
    ResolvedDecisionEngineModuleOptions,
} from '../types/module.types.js';

function resolveDecisionEngineModuleOptions(
    options: DecisionEngineModuleOptions,
): ResolvedDecisionEngineModuleOptions {
    return {
        routePrefix: options.routePrefix,
        canConfigureEngine: options.canConfigureEngine,
        loadLiveInput: options.loadLiveInput ?? null,
        onConfirm: options.onConfirm ?? null,
    };
}

export { resolveDecisionEngineModuleOptions };
