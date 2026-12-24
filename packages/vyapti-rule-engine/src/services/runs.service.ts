import { Inject, Injectable } from '@nestjs/common';
import {
    ENGINE_ERROR_CODES,
    ENGINE_MESSAGES,
} from '../rule-engine.constants.js';
import { ENGINE_PERSISTENCE_ADAPTER } from '../rule-engine.tokens.js';
import { runRuleEngine } from '../engine/run-engine.js';
import {
    explainFact,
    explainRecommendation,
    verifyRunOutput,
} from '../engine/explain-run.js';
import type {
    ListRunsQueryDto,
    TraceQueryDto,
    VerifyRunRequestDto,
} from '../schema/engine.schema.js';
import type { RuleEnginePersistenceAdapter } from '../types/persistence.types.js';
import type { EngineRun, TraceEvent } from '../types/engine.types.js';
import { nowIso } from '../utils/assert-key.util.js';
import { throwEngineError } from '../utils/throw-engine-error.util.js';
import { RuleStore } from './rule-store.service.js';
import { toRun } from './packs.service.js';

@Injectable()
class RunsService {
    constructor(
        @Inject(ENGINE_PERSISTENCE_ADAPTER)
        private readonly persistence: RuleEnginePersistenceAdapter,
        private readonly store: RuleStore,
    ) {}

    async list(query: ListRunsQueryDto) {
        return this.persistence.listRuns({
            packCode: query.packCode ?? null,
            scopeKey: query.scopeKey ?? null,
            scopeStep: query.scopeStep ?? null,
            userId: query.userId ?? null,
            status: query.status ?? null,
            skip: (query.page - 1) * query.limit,
            take: query.limit,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
        });
    }

    async get(runId: string): Promise<EngineRun> {
        return this.store.fetchRunOrThrow(runId);
    }

    async explainFact(args: { runId: string; factKey: string }) {
        const run = await this.store.fetchRunOrThrow(args.runId);
        const explained = explainFact({ run, factKey: args.factKey });
        if (!explained) {
            throwEngineError({
                status: 'not_found',
                code: ENGINE_ERROR_CODES.RUN_NOT_FOUND,
                message: ENGINE_MESSAGES.RUN_NOT_FOUND,
            });
        }
        return explained;
    }

    async recommendations(runId: string) {
        const run = await this.store.fetchRunOrThrow(runId);
        return run.recommendations;
    }

    async trace(args: { runId: string; query: TraceQueryDto }) {
        const run = await this.store.fetchRunOrThrow(args.runId);
        if (run.traces.length === 0) {
            throwEngineError({
                status: 'not_found',
                code: ENGINE_ERROR_CODES.TRACE_NOT_FOUND,
                message: ENGINE_MESSAGES.TRACE_NOT_FOUND,
            });
        }
        return {
            runId: run.id,
            scopeKey: run.scopeKey,
            scopeStep: run.scopeStep,
            packVersion: run.packVersion,
            status: run.status,
            summary: {
                inputFactCount: Object.keys(run.inputFacts).length,
                derivedFactCount: Object.keys(run.derivedFacts ?? {}).length,
                flagCount: run.flags.length,
                recommendationCount: run.recommendations.length,
                passCount: Number(run.engineMeta?.passCount ?? 0),
                rulesLoaded: Number(run.engineMeta?.rulesLoaded ?? 0),
                rulesMatched: Number(run.engineMeta?.rulesMatched ?? 0),
            },
            output: {
                derivedFacts: run.derivedFacts ?? {},
                flags: run.flags,
                recommendations: run.recommendations,
            },
            events: filterTrace(run.traces, args.query),
        };
    }

    async traceFact(args: { runId: string; factKey: string }) {
        return this.explainFact(args);
    }

    async traceRecommendation(args: { runId: string; code: string }) {
        const run = await this.store.fetchRunOrThrow(args.runId);
        const explained = explainRecommendation({
            run,
            code: args.code,
        });
        if (!explained) {
            throwEngineError({
                status: 'not_found',
                code: ENGINE_ERROR_CODES.RUN_NOT_FOUND,
                message: ENGINE_MESSAGES.RUN_NOT_FOUND,
            });
        }
        return explained;
    }

    async verify(args: {
        runId: string;
        userId: string;
        payload: VerifyRunRequestDto;
    }) {
        let run = await this.store.fetchRunOrThrow(args.runId);
        if (args.payload.rerun) {
            run = await this.rerun(run);
        }
        const verified = verifyRunOutput({
            run,
            expect: args.payload.expect,
        });
        if (!verified.verified) {
            throwEngineError({
                status: 'bad_request',
                code: ENGINE_ERROR_CODES.TRACE_VERIFY_FAILED,
                message: ENGINE_MESSAGES.TRACE_VERIFY_FAILED,
                details: verified.mismatches,
            });
        }
        return {
            runId: run.id,
            verified: true,
            mismatches: [],
        };
    }

    private async rerun(run: EngineRun): Promise<EngineRun> {
        const pack = await this.store.fetchPackOrThrow(run.packCode);
        const rules = await this.persistence.listActiveRules({
            packId: pack.id,
            scopeKey: run.scopeKey,
            scopeStep: run.scopeStep,
        });
        const result = runRuleEngine({
            facts: run.inputFacts,
            rules,
            scopeKey: run.scopeKey,
            scopeStep: run.scopeStep,
            settings: pack.settings,
        });
        const next = toRun({
            pack,
            userId: run.userId,
            scopeKey: run.scopeKey,
            scopeStep: run.scopeStep,
            trigger: run.trigger,
            result,
        });
        next.updatedAt = nowIso();
        return this.persistence.createRun({ run: next });
    }
}

function filterTrace(events: TraceEvent[], query: TraceQueryDto): TraceEvent[] {
    const kept: TraceEvent[] = [];
    for (const event of events) {
        if (query.phase && event.phase !== query.phase) {
            continue;
        }
        if (query.eventType && event.eventType !== query.eventType) {
            continue;
        }
        if (query.ruleName && event.ruleName !== query.ruleName) {
            continue;
        }
        kept.push(event);
    }
    return kept;
}

export { RunsService };
