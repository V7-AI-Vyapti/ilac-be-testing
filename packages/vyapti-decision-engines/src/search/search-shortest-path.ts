import {
    DECISION_ENGINE_ERRORS,
    SEARCH_TRACE_EVENTS,
} from '../constants.js';
import type {
    EngineTraceEvent,
    SearchInput,
    SearchResult,
} from '../types.js';
import {
    failedSearch,
    prepareSearch,
    recordSkippedAndPath,
} from './prepare-search.js';
import { skippedFrom, toCompare, walkGraph } from './walk-graph.js';
import type { WalkResult } from './walk-graph.js';

function searchShortestPath(input: SearchInput): SearchResult {
    const trace: EngineTraceEvent[] = [];
    const prepared = prepareSearch(input, trace);
    if (!prepared.ready) {
        return prepared.failedSearch;
    }

    return finishSearch(input, prepared.heuristic, trace);
}

function finishSearch(
    input: SearchInput,
    heuristic: Record<string, number>,
    trace: EngineTraceEvent[],
): SearchResult {
    const walk = runAStar(input, heuristic, trace);
    const skippedNodes = skippedFrom(input, walk.expanded);
    recordSkippedAndPath(walk, skippedNodes, trace);
    const compare = input.compare
        ? compareSearches(input, heuristic, trace)
        : null;
    return {
        found: walk.found,
        path: walk.path,
        totalCost: walk.cost,
        expansionOrder: walk.expanded,
        skippedNodes,
        reason: searchReason(walk, skippedNodes),
        compare,
        trace,
        errorCode: walk.found ? null : DECISION_ENGINE_ERRORS.BAD_REQUEST,
    };
}

function runAStar(
    input: SearchInput,
    heuristic: Record<string, number>,
    trace: EngineTraceEvent[],
): WalkResult {
    return walkGraph({
        input,
        score: function aStarScore(node) {
            return node.f;
        },
        heuristic,
        useHeuristic: true,
        visit: 'best',
        trace,
        recordExpand: true,
    });
}

function compareSearches(
    input: SearchInput,
    heuristic: Record<string, number>,
    trace: EngineTraceEvent[],
): SearchResult['compare'] {
    const silent: EngineTraceEvent[] = [];
    const breadthFirst = walkGraph({
        input,
        score: function breadthFirstScore(node) {
            return node.order;
        },
        heuristic,
        useHeuristic: false,
        visit: 'first',
        trace: silent,
        recordExpand: false,
    });
    const uniformCost = walkGraph({
        input,
        score: function uniformCostScore(node) {
            return node.g;
        },
        heuristic,
        useHeuristic: false,
        visit: 'best',
        trace: silent,
        recordExpand: false,
    });
    const greedy = walkGraph({
        input,
        score: function greedyScore(node) {
            return node.h;
        },
        heuristic,
        useHeuristic: true,
        visit: 'first',
        trace: silent,
        recordExpand: false,
    });
    const compare = {
        breadthFirst: toCompare(breadthFirst),
        uniformCost: toCompare(uniformCost),
        greedy: toCompare(greedy),
    };
    trace.push({
        event: SEARCH_TRACE_EVENTS.COMPARE,
        detail: compare,
    });
    return compare;
}

function searchReason(walk: WalkResult, skippedNodes: string[]): string {
    if (!walk.found) {
        return 'No path from start to goal.';
    }
    const skipped =
        skippedNodes.length === 0
            ? 'No nodes were skipped.'
            : `${skippedNodes.join(', ')} skipped.`;
    return `A* found ${walk.path.join(' → ')} at cost ${walk.cost}. ${skipped}`;
}

export { searchShortestPath };
