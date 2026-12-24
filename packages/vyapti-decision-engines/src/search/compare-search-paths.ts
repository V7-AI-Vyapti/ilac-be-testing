import {
    DECISION_ENGINE_ERRORS,
    SEARCH_TRACE_EVENTS,
} from '../constants.js';
import type {
    CompareSearchPathsResult,
    EngineTraceEvent,
    PathComparison,
    SearchInput,
    SearchResult,
} from '../types.js';
import { prepareSearch } from './prepare-search.js';
import { searchGreedyPath } from './search-greedy-path.js';
import { searchShortestPath } from './search-shortest-path.js';

function compareSearchPaths(input: SearchInput): CompareSearchPathsResult {
    const checkTrace: EngineTraceEvent[] = [];
    const prepared = prepareSearch(input, checkTrace);
    if (!prepared.ready) {
        return failedCompare(prepared.failedSearch);
    }

    const astar = searchShortestPath({
        ...input,
        compare: false,
    });
    const greedy = searchGreedyPath(input);
    const comparison = buildPathComparison(astar, greedy);
    const trace = collectCompareTrace(astar, greedy, comparison);
    return {
        found: astar.found && greedy.found,
        astar,
        greedy,
        comparison,
        trace,
        errorCode: compareErrorCode(astar, greedy),
    };
}

function buildPathComparison(
    astar: SearchResult,
    greedy: SearchResult,
): PathComparison {
    return {
        samePath: pathsMatch(astar.path, greedy.path),
        cheaperAlgorithm: cheaperAlgorithm(astar, greedy),
        astarCost: astar.totalCost,
        greedyCost: greedy.totalCost,
        astarExpanded: astar.expansionOrder.length,
        greedyExpanded: greedy.expansionOrder.length,
        summary: comparisonSummary(astar, greedy),
    };
}

function pathsMatch(left: string[], right: string[]): boolean {
    if (left.length !== right.length) {
        return false;
    }
    for (let index = 0; index < left.length; index += 1) {
        if (left[index] !== right[index]) {
            return false;
        }
    }
    return true;
}

function cheaperAlgorithm(
    astar: SearchResult,
    greedy: SearchResult,
): PathComparison['cheaperAlgorithm'] {
    if (!astar.found && !greedy.found) {
        return null;
    }
    if (!astar.found) {
        return 'greedy';
    }
    if (!greedy.found) {
        return 'astar';
    }
    if (astar.totalCost === null || greedy.totalCost === null) {
        return null;
    }
    if (astar.totalCost < greedy.totalCost) {
        return 'astar';
    }
    if (greedy.totalCost < astar.totalCost) {
        return 'greedy';
    }
    return 'tie';
}

function comparisonSummary(astar: SearchResult, greedy: SearchResult): string {
    if (!astar.found && !greedy.found) {
        return 'Neither A* nor greedy found a path from start to goal.';
    }
    if (!astar.found) {
        return `Greedy found ${greedy.path.join(' → ')} at cost ${greedy.totalCost}. A* found no path.`;
    }
    if (!greedy.found) {
        return `A* found ${astar.path.join(' → ')} at cost ${astar.totalCost}. Greedy found no path.`;
    }
    return `A* found ${astar.path.join(' → ')} at cost ${astar.totalCost}. Greedy found ${greedy.path.join(' → ')} at cost ${greedy.totalCost}.`;
}

function collectCompareTrace(
    astar: SearchResult,
    greedy: SearchResult,
    comparison: PathComparison,
): EngineTraceEvent[] {
    const trace: EngineTraceEvent[] = [];
    for (const event of astar.trace) {
        trace.push(event);
    }
    for (const event of greedy.trace) {
        trace.push(event);
    }
    trace.push({
        event: SEARCH_TRACE_EVENTS.COMPARE,
        detail: comparison,
    });
    return trace;
}

function compareErrorCode(
    astar: SearchResult,
    greedy: SearchResult,
): string | null {
    if (astar.found && greedy.found) {
        return null;
    }
    return DECISION_ENGINE_ERRORS.BAD_REQUEST;
}

function failedCompare(
    failedSearch: SearchResult,
): CompareSearchPathsResult {
    return {
        found: false,
        astar: failedSearch,
        greedy: failedSearch,
        comparison: {
            samePath: true,
            cheaperAlgorithm: null,
            astarCost: null,
            greedyCost: null,
            astarExpanded: 0,
            greedyExpanded: 0,
            summary: failedSearch.reason,
        },
        trace: failedSearch.trace,
        errorCode: failedSearch.errorCode,
    };
}

export { compareSearchPaths };
