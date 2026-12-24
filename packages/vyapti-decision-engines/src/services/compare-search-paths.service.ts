import { Inject, Injectable } from '@nestjs/common';
import { DECISION_ENGINE_PERSISTENCE_ADAPTER } from '../decision-engines.tokens.js';
import { compareSearchPaths } from '../search/compare-search-paths.js';
import type { SearchSolveRequestDto } from '../schema/engine.schema.js';
import type { DecisionEnginePersistenceAdapter } from '../types/persistence.types.js';
import { mapCompareSearchPathsResult } from '../utils/compare-search-paths.util.js';
import { optionalSearchConfiguration } from '../utils/optional-search-configuration.util.js';
import { buildPostedSearchRun } from '../utils/posted-search-run.util.js';
import { rejectInadmissibleHeuristic } from '../utils/reject-inadmissible-heuristic.util.js';
import { searchSolveInput } from '../utils/search-solve-input.util.js';
import { EngineStore } from './engine-store.service.js';

@Injectable()
class CompareSearchPathsService {
    constructor(
        @Inject(DECISION_ENGINE_PERSISTENCE_ADAPTER)
        private readonly persistence: DecisionEnginePersistenceAdapter,
        private readonly store: EngineStore,
    ) {}

    async compareSearchPaths(args: {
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

        const comparedPaths = compareSearchPaths(input);
        rejectInadmissibleHeuristic(comparedPaths.errorCode);

        const run = await this.persistence.createRun({
            run: buildPostedSearchRun({
                userId: args.userId,
                engineConfiguration,
                input,
                solverOutcome: comparedPaths as unknown as Record<
                    string,
                    unknown
                >,
                explanationTrace: comparedPaths.trace,
            }),
        });

        return {
            ...mapCompareSearchPathsResult(comparedPaths),
            runId: run.id,
            runStatus: run.runStatus,
        };
    }
}

export { CompareSearchPathsService };
