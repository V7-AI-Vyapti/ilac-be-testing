import {
    CONFIGURATION_KINDS,
    RUN_SOURCES,
    RUN_STATUS,
} from '../decision-engines.constants.js';
import type { EngineConfiguration, EngineRun } from '../types/engine.types.js';
import type { SearchInput } from '../types.js';
import { newId, nowIso } from './assert-key.util.js';

function buildPostedSearchRun(args: {
    userId: string;
    engineConfiguration: EngineConfiguration | null;
    input: SearchInput;
    solverOutcome: Record<string, unknown>;
    explanationTrace: unknown;
}): EngineRun {
    const timestamp = nowIso();

    return {
        id: newId(),
        configurationId: args.engineConfiguration?.id ?? 'posted',
        configurationCode: args.engineConfiguration?.code ?? 'posted',
        datasetId: null,
        source: RUN_SOURCES.POSTED,
        userId: args.userId,
        kind: CONFIGURATION_KINDS.SEARCH,
        inputSnapshot: args.input as unknown as Record<string, unknown>,
        result: args.solverOutcome,
        explanationTrace: args.explanationTrace,
        runStatus: RUN_STATUS.PROPOSED,
        confirmedBy: null,
        confirmedAt: null,
        rejectedBy: null,
        rejectedAt: null,
        rejectReason: null,
        createdAt: timestamp,
        updatedAt: timestamp,
    };
}

export { buildPostedSearchRun };
