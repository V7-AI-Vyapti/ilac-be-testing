import type {
    ConfigurationKind,
    EngineConfigurationSettings,
    SearchAlgorithm,
} from '../types/engine.types.js';

function defaultEngineConfigurationSettings(
    kind: ConfigurationKind,
    incoming?: Partial<EngineConfigurationSettings>,
): EngineConfigurationSettings {
    return {
        valueOrder: incoming?.valueOrder ?? ['Mon', 'Tue', 'Wed'],
        ownerLimitPerValue: incoming?.ownerLimitPerValue ?? 1,
        heuristicMode:
            incoming?.heuristicMode ??
            (kind === 'search' ? 'levelClimb' : 'explicit'),
        compare: incoming?.compare ?? kind === 'search',
        algorithm: searchAlgorithm(incoming?.algorithm),
    };
}

function searchAlgorithm(
    algorithm: SearchAlgorithm | undefined,
): SearchAlgorithm {
    if (algorithm === 'greedy') {
        return 'greedy';
    }
    return 'astar';
}

export { defaultEngineConfigurationSettings, searchAlgorithm };
