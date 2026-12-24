import type { SearchAlgorithm } from '../types/engine.types.js';
import type { SearchInput, SearchResult } from '../types.js';
import { searchGreedyPath } from './search-greedy-path.js';
import { searchShortestPath } from './search-shortest-path.js';

function solveSearchPath(args: {
    algorithm: SearchAlgorithm | undefined;
    input: SearchInput;
}): SearchResult {
    if (args.algorithm === 'greedy') {
        return searchGreedyPath(args.input);
    }
    return searchShortestPath(args.input);
}

export { solveSearchPath };
