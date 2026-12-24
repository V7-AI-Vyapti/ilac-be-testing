import type { SearchResult } from '../types.js';
import { mapSolverResultForApi } from './map-solver-result.util.js';

function mapGreedySearchResult(
    greedyPath: SearchResult,
): Record<string, unknown> {
    return mapSolverResultForApi(
        greedyPath as unknown as Record<string, unknown>,
    );
}

export { mapGreedySearchResult };
