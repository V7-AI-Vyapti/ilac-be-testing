import {
    DECISION_ENGINE_ERROR_CODES,
    DECISION_ENGINE_MESSAGES,
} from '../decision-engines.constants.js';
import { throwEngineError } from './throw-engine-error.util.js';

function rejectInadmissibleHeuristic(errorCode: string | null): void {
    if (errorCode !== DECISION_ENGINE_ERROR_CODES.HEURISTIC_NOT_ADMISSIBLE) {
        return;
    }

    throwEngineError({
        status: 'bad_request',
        code: DECISION_ENGINE_ERROR_CODES.HEURISTIC_NOT_ADMISSIBLE,
        message: DECISION_ENGINE_MESSAGES.HEURISTIC_NOT_ADMISSIBLE,
    });
}

export { rejectInadmissibleHeuristic };
