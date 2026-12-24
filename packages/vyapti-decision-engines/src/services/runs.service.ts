import { Inject, Injectable } from '@nestjs/common';
import {
    CONFIGURATION_KINDS,
    DECISION_ENGINE_ERROR_CODES,
    DECISION_ENGINE_MESSAGES,
    RUN_STATUS,
} from '../decision-engines.constants.js';
import {
    DECISION_ENGINE_MODULE_OPTIONS,
    DECISION_ENGINE_PERSISTENCE_ADAPTER,
} from '../decision-engines.tokens.js';
import type {
    ListRunsQueryDto,
    RejectRunRequestDto,
} from '../schema/engine.schema.js';
import type { ResolvedDecisionEngineModuleOptions } from '../types/module.types.js';
import type { DecisionEnginePersistenceAdapter } from '../types/persistence.types.js';
import type { EngineRun } from '../types/engine.types.js';
import { nowIso } from '../utils/assert-key.util.js';
import { throwEngineError } from '../utils/throw-engine-error.util.js';
import { EngineStore } from './engine-store.service.js';

@Injectable()
class RunsService {
    constructor(
        @Inject(DECISION_ENGINE_PERSISTENCE_ADAPTER)
        private readonly persistence: DecisionEnginePersistenceAdapter,
        @Inject(DECISION_ENGINE_MODULE_OPTIONS)
        private readonly options: ResolvedDecisionEngineModuleOptions,
        private readonly store: EngineStore,
    ) {}

    async listEngineRuns(query: ListRunsQueryDto) {
        return this.persistence.listRuns({
            configurationCode: query.configurationCode?.trim()
                ? query.configurationCode.trim()
                : null,
            userId: query.userId?.trim() ? query.userId.trim() : null,
            runStatus: query.runStatus ?? null,
            skip: (query.page - 1) * query.limit,
            take: query.limit,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
        });
    }

    async getEngineRun(runId: string): Promise<EngineRun> {
        return this.store.fetchRunOrThrow(runId);
    }

    async confirmEngineRun(args: {
        userId: string;
        runId: string;
    }): Promise<EngineRun> {
        const run = await this.store.fetchRunOrThrow(args.runId);
        this.assertProposed(run);
        this.assertConfirmable(run);
        if (this.options.onConfirm) {
            await this.options.onConfirm({ userId: args.userId, run });
        }
        run.runStatus = RUN_STATUS.CONFIRMED;
        run.confirmedBy = args.userId;
        run.confirmedAt = nowIso();
        run.updatedAt = run.confirmedAt;
        return this.persistence.saveRun({ run });
    }

    async rejectEngineRun(args: {
        userId: string;
        runId: string;
        payload: RejectRunRequestDto;
    }): Promise<EngineRun> {
        const run = await this.store.fetchRunOrThrow(args.runId);
        this.assertProposed(run);
        run.runStatus = RUN_STATUS.REJECTED;
        run.rejectedBy = args.userId;
        run.rejectedAt = nowIso();
        run.rejectReason = args.payload.reason;
        run.updatedAt = run.rejectedAt;
        return this.persistence.saveRun({ run });
    }

    private assertProposed(run: EngineRun): void {
        if (run.runStatus !== RUN_STATUS.PROPOSED) {
            throwEngineError({
                status: 'conflict',
                code: DECISION_ENGINE_ERROR_CODES.RUN_ALREADY_DECIDED,
                message: DECISION_ENGINE_MESSAGES.RUN_ALREADY_DECIDED,
            });
        }
    }

    private assertConfirmable(run: EngineRun): void {
        if (!run.result) {
            throwEngineError({
                status: 'bad_request',
                code: DECISION_ENGINE_ERROR_CODES.ENGINE_INFEASIBLE,
                message: DECISION_ENGINE_MESSAGES.ENGINE_INFEASIBLE,
            });
        }
        if (
            run.kind === CONFIGURATION_KINDS.CSP &&
            run.result.feasible !== true
        ) {
            throwEngineError({
                status: 'bad_request',
                code: DECISION_ENGINE_ERROR_CODES.ENGINE_INFEASIBLE,
                message: DECISION_ENGINE_MESSAGES.ENGINE_INFEASIBLE,
            });
        }
        if (
            run.kind === CONFIGURATION_KINDS.SEARCH &&
            run.result.found !== true
        ) {
            throwEngineError({
                status: 'bad_request',
                code: DECISION_ENGINE_ERROR_CODES.ENGINE_INFEASIBLE,
                message: DECISION_ENGINE_MESSAGES.ENGINE_INFEASIBLE,
            });
        }
        if (run.kind === CONFIGURATION_KINDS.SEARCH) {
            this.assertComparedPathsFound(run);
        }
    }

    private assertComparedPathsFound(run: EngineRun): void {
        if (!isCompareSearchRun(run.result)) {
            return;
        }

        const astarFound = run.result.astar.found === true;
        const greedyFound = run.result.greedy.found === true;
        if (astarFound && greedyFound) {
            return;
        }

        throwEngineError({
            status: 'bad_request',
            code: DECISION_ENGINE_ERROR_CODES.ENGINE_INFEASIBLE,
            message: DECISION_ENGINE_MESSAGES.ENGINE_INFEASIBLE,
        });
    }
}

function isCompareSearchRun(
    solverOutcome: Record<string, unknown> | null,
): solverOutcome is {
    astar: { found: unknown };
    greedy: { found: unknown };
} {
    if (!solverOutcome) {
        return false;
    }

    return (
        hasFoundFlag(solverOutcome.astar) && hasFoundFlag(solverOutcome.greedy)
    );
}

function hasFoundFlag(value: unknown): value is { found: unknown } {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
        return false;
    }

    return 'found' in value;
}

export { RunsService };
