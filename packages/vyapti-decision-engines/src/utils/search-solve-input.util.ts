import { applyEngineConfigurationToSearch } from '../engine/apply-engine-configuration.js';
import type { SearchSolveRequestDto } from '../schema/engine.schema.js';
import type { EngineConfiguration } from '../types/engine.types.js';
import type { SearchInput } from '../types.js';

function searchInputFromPayload(
    payload: SearchSolveRequestDto,
): SearchInput {
    return {
        nodes: payload.nodes,
        edges: payload.edges,
        start: payload.start,
        goal: payload.goal,
        heuristicMode: payload.heuristicMode,
        heuristic: payload.heuristic,
        compare: payload.compare,
    };
}

function searchSolveInput(args: {
    engineConfiguration: EngineConfiguration | null;
    payload: SearchSolveRequestDto;
}): SearchInput {
    if (!args.engineConfiguration) {
        return searchInputFromPayload(args.payload);
    }

    return applyEngineConfigurationToSearch({
        engineConfiguration: args.engineConfiguration,
        payload: args.payload as unknown as Record<string, unknown>,
    });
}

export { searchInputFromPayload, searchSolveInput };
