import {
    DECISION_ENGINE_ERRORS,
    SEARCH_TRACE_EVENTS,
} from '../constants.js';
import type { EngineTraceEvent, SearchInput, SearchResult } from '../types.js';
import { assertAdmissibleHeuristic } from './assert-admissible-heuristic.js';
import { nodeById } from './graph.js';
import { buildHeuristic } from './heuristics.js';
import type { WalkResult } from './walk-graph.js';

type PreparedSearch =
    | { ready: true; heuristic: Record<string, number> }
    | { ready: false; failedSearch: SearchResult };

function prepareSearch(
    input: SearchInput,
    trace: EngineTraceEvent[],
): PreparedSearch {
    const invalid = validateSearchInput(input);
    if (invalid) {
        return {
            ready: false,
            failedSearch: failedSearch(
                invalid.reason,
                invalid.errorCode,
                trace,
            ),
        };
    }

    const heuristic = buildHeuristic(input);
    if (!heuristic.ok) {
        return {
            ready: false,
            failedSearch: failedSearch(
                heuristic.reason,
                heuristic.errorCode,
                trace,
            ),
        };
    }

    if (!recordAdmissibleCheck(input, heuristic.values, trace)) {
        return {
            ready: false,
            failedSearch: failedSearch(
                'Heuristic overestimates remaining cost',
                DECISION_ENGINE_ERRORS.HEURISTIC_NOT_ADMISSIBLE,
                trace,
            ),
        };
    }

    return { ready: true, heuristic: heuristic.values };
}

function recordAdmissibleCheck(
    input: SearchInput,
    heuristic: Record<string, number>,
    trace: EngineTraceEvent[],
): boolean {
    const admissible = assertAdmissibleHeuristic({
        nodes: input.nodes,
        edges: input.edges,
        goal: input.goal,
        heuristic,
    });

    trace.push({
        event: SEARCH_TRACE_EVENTS.HEURISTIC_CHECK,
        detail: {
            admissible: admissible.admissible,
            values: heuristic,
            violations: admissible.violations,
        },
    });

    return admissible.admissible;
}

function recordSkippedAndPath(
    walk: WalkResult,
    skippedNodes: string[],
    trace: EngineTraceEvent[],
): void {
    for (const nodeId of skippedNodes) {
        trace.push({
            event: SEARCH_TRACE_EVENTS.SKIP,
            detail: { nodeId },
        });
    }

    if (!walk.found) {
        return;
    }

    trace.push({
        event: SEARCH_TRACE_EVENTS.PATH_FOUND,
        detail: { path: walk.path, cost: walk.cost },
    });
}

function validateSearchInput(
    input: SearchInput,
): { errorCode: string; reason: string } | null {
    if (!nodeById(input.nodes, input.start)) {
        return {
            errorCode: DECISION_ENGINE_ERRORS.BAD_REQUEST,
            reason: `Unknown start node ${input.start}`,
        };
    }

    if (!nodeById(input.nodes, input.goal)) {
        return {
            errorCode: DECISION_ENGINE_ERRORS.BAD_REQUEST,
            reason: `Unknown goal node ${input.goal}`,
        };
    }

    return null;
}

function failedSearch(
    reason: string,
    errorCode: string,
    trace: EngineTraceEvent[],
): SearchResult {
    return {
        found: false,
        path: [],
        totalCost: null,
        expansionOrder: [],
        skippedNodes: [],
        reason,
        compare: null,
        trace,
        errorCode,
    };
}

export { failedSearch, prepareSearch, recordSkippedAndPath };
export type { PreparedSearch };
