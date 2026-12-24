import { Inject, Injectable } from '@nestjs/common';
import {
    ENGINE_ERROR_CODES,
    ENGINE_MESSAGES,
    PACK_STATUS,
    RECOMMENDATION_STATUS,
} from '../rule-engine.constants.js';
import {
    ENGINE_MODULE_OPTIONS,
    ENGINE_PERSISTENCE_ADAPTER,
} from '../rule-engine.tokens.js';
import { runRuleEngine } from '../engine/run-engine.js';
import type { RuntimeRunRequestDto } from '../schema/engine.schema.js';
import type { ResolvedRuleEngineModuleOptions } from '../types/module.types.js';
import type { RuleEnginePersistenceAdapter } from '../types/persistence.types.js';
import type { EngineRun, FactMap } from '../types/engine.types.js';
import { assertKey } from '../utils/assert-key.util.js';
import { throwEngineError } from '../utils/throw-engine-error.util.js';
import { toRun } from './packs.service.js';

@Injectable()
class RuntimeService {
    constructor(
        @Inject(ENGINE_PERSISTENCE_ADAPTER)
        private readonly persistence: RuleEnginePersistenceAdapter,
        @Inject(ENGINE_MODULE_OPTIONS)
        private readonly options: ResolvedRuleEngineModuleOptions,
    ) {}

    async run(args: {
        userId: string;
        scopeKey: string;
        scopeStep: string;
        payload: RuntimeRunRequestDto;
    }): Promise<EngineRun> {
        const scopeKey = assertKey(args.scopeKey);
        const scopeStep = assertKey(args.scopeStep);
        const pack = await this.persistence.findActivePackByScope({ scopeKey });
        if (!pack || pack.status !== PACK_STATUS.ACTIVE) {
            throwEngineError({
                status: 'not_found',
                code: ENGINE_ERROR_CODES.PACK_NOT_ACTIVE,
                message: ENGINE_MESSAGES.PACK_NOT_ACTIVE,
            });
        }
        const facts = await this.resolveFacts({
            userId: args.userId,
            scopeKey,
            scopeStep,
            packCode: pack.code,
            posted: args.payload.facts,
        });
        const rules = await this.persistence.listActiveRules({
            packId: pack.id,
            scopeKey,
            scopeStep,
        });
        const result = runRuleEngine({
            facts,
            rules,
            scopeKey,
            scopeStep,
            settings: pack.settings,
        });
        if (result.status === 'failed') {
            throwEngineError({
                status: 'internal',
                code: ENGINE_ERROR_CODES.INFERENCE_MAX_PASSES,
                message: ENGINE_MESSAGES.INFERENCE_MAX_PASSES,
            });
        }
        const run = toRun({
            pack,
            userId: args.userId,
            scopeKey,
            scopeStep,
            trigger: args.payload.trigger ?? 'manual',
            result,
        });
        return this.persistence.createRun({ run });
    }

    async latestStepRecommendations(args: {
        userId: string;
        scopeKey: string;
        scopeStep: string;
    }) {
        const run = await this.requireLatest(args);
        return activeRecommendations(run);
    }

    async latestScopeRecommendations(args: {
        userId: string;
        scopeKey: string;
    }) {
        const runs = await this.persistence.listLatestRunsByScope({
            userId: args.userId,
            scopeKey: assertKey(args.scopeKey),
        });
        const grouped: Record<string, unknown> = {};
        for (const run of runs) {
            grouped[run.scopeStep] = activeRecommendations(run);
        }
        return grouped;
    }

    async latestStepRun(args: {
        userId: string;
        scopeKey: string;
        scopeStep: string;
    }): Promise<EngineRun> {
        return this.requireLatest(args);
    }

    async latestScopeRun(args: {
        userId: string;
        scopeKey: string;
    }): Promise<EngineRun> {
        const run = await this.persistence.findLatestRun({
            userId: args.userId,
            scopeKey: assertKey(args.scopeKey),
            scopeStep: null,
        });
        if (!run) {
            throwEngineError({
                status: 'not_found',
                code: ENGINE_ERROR_CODES.RUN_NOT_FOUND,
                message: ENGINE_MESSAGES.RUN_NOT_FOUND,
            });
        }
        return run;
    }

    async latestStepTrace(args: {
        userId: string;
        scopeKey: string;
        scopeStep: string;
    }) {
        const run = await this.requireLatest(args);
        return {
            runId: run.id,
            scopeKey: run.scopeKey,
            scopeStep: run.scopeStep,
            packVersion: run.packVersion,
            status: run.status,
            output: {
                derivedFacts: run.derivedFacts ?? {},
                flags: run.flags,
                recommendations: run.recommendations,
            },
            events: run.traces,
        };
    }

    private async requireLatest(args: {
        userId: string;
        scopeKey: string;
        scopeStep: string;
    }): Promise<EngineRun> {
        const run = await this.persistence.findLatestRun({
            userId: args.userId,
            scopeKey: assertKey(args.scopeKey),
            scopeStep: assertKey(args.scopeStep),
        });
        if (!run) {
            throwEngineError({
                status: 'not_found',
                code: ENGINE_ERROR_CODES.RUN_NOT_FOUND,
                message: ENGINE_MESSAGES.RUN_NOT_FOUND,
            });
        }
        return run;
    }

    private async resolveFacts(args: {
        userId: string;
        scopeKey: string;
        scopeStep: string;
        packCode: string;
        posted?: FactMap;
    }): Promise<FactMap> {
        if (args.posted) {
            return args.posted;
        }
        if (!this.options.loadFacts) {
            throwEngineError({
                status: 'bad_request',
                code: ENGINE_ERROR_CODES.FACTS_REQUIRED,
                message: ENGINE_MESSAGES.FACTS_REQUIRED,
            });
        }
        return this.options.loadFacts({
            userId: args.userId,
            scopeKey: args.scopeKey,
            scopeStep: args.scopeStep,
            packCode: args.packCode,
        });
    }
}

function activeRecommendations(run: EngineRun) {
    const items = [];
    for (const item of run.recommendations) {
        if (item.status === RECOMMENDATION_STATUS.ACTIVE) {
            items.push(item);
        }
    }
    return items;
}

export { RuntimeService };
