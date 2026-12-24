import { Inject, Injectable } from '@nestjs/common';
import { ENGINE_PERSISTENCE_ADAPTER } from '../rule-engine.tokens.js';
import { runRuleEngine } from '../engine/run-engine.js';
import { verifyRunOutput } from '../engine/explain-run.js';
import { newId } from '../engine/values.js';
import type {
    ListScenariosQueryDto,
    ReplaceScenariosRequestDto,
} from '../schema/engine.schema.js';
import type { RuleEnginePersistenceAdapter } from '../types/persistence.types.js';
import type { EngineScenario } from '../types/engine.types.js';
import { assertKey } from '../utils/assert-key.util.js';
import { RuleStore } from './rule-store.service.js';
import { toRun } from './packs.service.js';

@Injectable()
class ScenariosService {
    constructor(
        @Inject(ENGINE_PERSISTENCE_ADAPTER)
        private readonly persistence: RuleEnginePersistenceAdapter,
        private readonly store: RuleStore,
    ) {}

    async list(args: {
        packCode: string;
        query: ListScenariosQueryDto;
    }): Promise<EngineScenario[]> {
        const pack = await this.store.fetchPackOrThrow(assertKey(args.packCode));
        return this.persistence.listScenarios({
            packId: pack.id,
            scopeKey: args.query.scopeKey ?? null,
            scopeStep: args.query.scopeStep ?? null,
        });
    }

    async replace(args: {
        packCode: string;
        payload: ReplaceScenariosRequestDto;
    }): Promise<EngineScenario[]> {
        const pack = await this.store.fetchWritablePackOrThrow(
            assertKey(args.packCode),
        );
        const scenarios: EngineScenario[] = [];
        for (const item of args.payload.scenarios) {
            scenarios.push({
                id: newId(),
                packId: pack.id,
                scopeKey: item.scopeKey,
                scopeStep: item.scopeStep,
                code: item.code,
                title: item.title,
                facts: item.facts,
                expect: item.expect,
                required: item.required ?? true,
                isActive: true,
            });
        }
        return this.persistence.replaceScenarios({
            packId: pack.id,
            scenarios,
        });
    }

    async run(packCode: string) {
        const pack = await this.store.fetchPackOrThrow(assertKey(packCode));
        const scenarios = await this.persistence.listScenarios({
            packId: pack.id,
            scopeKey: null,
            scopeStep: null,
        });
        const rules = await this.persistence.listPackRules({ packId: pack.id });
        const results = [];
        for (const scenario of scenarios) {
            if (!scenario.isActive) {
                continue;
            }
            const engineResult = runRuleEngine({
                facts: scenario.facts,
                rules,
                scopeKey: scenario.scopeKey,
                scopeStep: scenario.scopeStep,
                settings: pack.settings,
            });
            const run = toRun({
                pack,
                userId: 'system',
                scopeKey: scenario.scopeKey,
                scopeStep: scenario.scopeStep,
                trigger: 'playground',
                result: engineResult,
            });
            const verified = verifyRunOutput({
                run,
                expect: scenario.expect,
            });
            results.push({
                code: scenario.code,
                passed: verified.verified,
                mismatches: verified.mismatches,
                derivedFacts: engineResult.derivedFacts,
                recommendationCodes: activeCodes(engineResult.recommendations),
            });
        }
        return results;
    }
}

function activeCodes(
    recommendations: Array<{ status: string; code: string }>,
): string[] {
    const codes: string[] = [];
    for (const item of recommendations) {
        if (item.status === 'active') {
            codes.push(item.code);
        }
    }
    return codes;
}

export { ScenariosService };
