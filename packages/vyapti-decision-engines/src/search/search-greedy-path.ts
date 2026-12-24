import { DECISION_ENGINE_ERRORS } from '../constants.js';
import type { EngineTraceEvent, SearchInput, SearchResult } from '../types.js';
import { prepareSearch, recordSkippedAndPath } from './prepare-search.js';
import { skippedFrom, walkGraph } from './walk-graph.js';
import type { WalkResult } from './walk-graph.js';

function searchGreedyPath(input: SearchInput): SearchResult {
    const trace: EngineTraceEvent[] = [];
    const prepared = prepareSearch(input, trace);
    if (!prepared.ready) {
        return prepared.failedSearch;
    }

    return finishGreedySearch(input, prepared.heuristic, trace);
}

function finishGreedySearch(
    input: SearchInput,
    heuristic: Record<string, number>,
    trace: EngineTraceEvent[],
): SearchResult {
    const walk = runGreedy(input, heuristic, trace);
    const skippedNodes = skippedFrom(input, walk.expanded);
    recordSkippedAndPath(walk, skippedNodes, trace);
    return {
        found: walk.found,
        path: walk.path,
        totalCost: walk.cost,
        expansionOrder: walk.expanded,
        skippedNodes,
        reason: greedyReason(walk, skippedNodes),
        compare: null,
        trace,
        errorCode: walk.found ? null : DECISION_ENGINE_ERRORS.BAD_REQUEST,
    };
}

function runGreedy(
    input: SearchInput,
    heuristic: Record<string, number>,
    trace: EngineTraceEvent[],
): WalkResult {
    return walkGraph({
        input,
        score: function greedyScore(node) {
            return node.h;
        },
        heuristic,
        useHeuristic: true,
        visit: 'first',
        trace,
        recordExpand: true,
    });
}

function greedyReason(walk: WalkResult, skippedNodes: string[]): string {
    if (!walk.found) {
        return 'No path from start to goal.';
    }
    const skipped =
        skippedNodes.length === 0
            ? 'No nodes were skipped.'
            : `${skippedNodes.join(', ')} skipped.`;
    return `Greedy found ${walk.path.join(' → ')} at cost ${walk.cost}. ${skipped}`;
}

export { searchGreedyPath };
