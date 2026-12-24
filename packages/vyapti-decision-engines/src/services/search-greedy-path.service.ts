import { Inject, Injectable } from '@nestjs/common';
import { DECISION_ENGINE_PERSISTENCE_ADAPTER } from '../decision-engines.tokens.js';
import { searchGreedyPath } from '../search/search-greedy-path.js';
import type { SearchSolveRequestDto } from '../schema/engine.schema.js';
import type { DecisionEnginePersistenceAdapter } from '../types/persistence.types.js';
import { mapGreedySearchResult } from '../utils/search-greedy-path.util.js';
import { optionalSearchConfiguration } from '../utils/optional-search-configuration.util.js';
import { buildPostedSearchRun } from '../utils/posted-search-run.util.js';
import { rejectInadmissibleHeuristic } from '../utils/reject-inadmissible-heuristic.util.js';
import { searchSolveInput } from '../utils/search-solve-input.util.js';
import { EngineStore } from './engine-store.service.js';

@Injectable()
class SearchGreedyPathService {
    constructor(
        @Inject(DECISION_ENGINE_PERSISTENCE_ADAPTER)
        private readonly persistence: DecisionEnginePersistenceAdapter,
        private readonly store: EngineStore,
    ) {}

    async searchGreedyPath(args: {
        userId: string;
        payload: SearchSolveRequestDto;
    }) {
        const engineConfiguration = await optionalSearchConfiguration({
            store: this.store,
            configurationCode: args.payload.configurationCode,
        });

        const input = searchSolveInput({
            engineConfiguration,
            payload: args.payload,
        });

        const greedyPath = searchGreedyPath(input);
        rejectInadmissibleHeuristic(greedyPath.errorCode);

        const run = await this.persistence.createRun({
            run: buildPostedSearchRun({
                userId: args.userId,
                engineConfiguration,
                input,
                solverOutcome: greedyPath as unknown as Record<string, unknown>,
                explanationTrace: greedyPath.trace,
            }),
        });

        return {
            ...mapGreedySearchResult(greedyPath),
            runId: run.id,
            runStatus: run.runStatus,
        };
    }
}

export { SearchGreedyPathService };
