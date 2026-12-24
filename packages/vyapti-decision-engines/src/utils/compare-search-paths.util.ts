import type {
    CompareSearchPathsResult,
    SearchResult,
} from '../types.js';
import { mapSolverResultForApi } from './map-solver-result.util.js';

function mapCompareSearchPathsResult(
    comparedPaths: CompareSearchPathsResult,
): Record<string, unknown> {
    return {
        found: comparedPaths.found,
        astar: mapNestedSearchResult(comparedPaths.astar),
        greedy: mapNestedSearchResult(comparedPaths.greedy),
        comparison: comparedPaths.comparison,
        explanationTrace: comparedPaths.trace,
        errorCode: comparedPaths.errorCode,
    };
}

function mapNestedSearchResult(
    searchOutcome: SearchResult,
): Record<string, unknown> {
    return mapSolverResultForApi(
        searchOutcome as unknown as Record<string, unknown>,
    );
}

export { mapCompareSearchPathsResult };
