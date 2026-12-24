import { Inject, Injectable } from '@nestjs/common';
import {
    ENGINE_ERROR_CODES,
    ENGINE_MESSAGES,
    PACK_STATUS,
} from '../rule-engine.constants.js';
import {
    ENGINE_MODULE_OPTIONS,
    ENGINE_PERSISTENCE_ADAPTER,
} from '../rule-engine.tokens.js';
import { runRuleEngine } from '../engine/run-engine.js';
import { splitDisjunctiveRules, verifyRulePack } from '../engine/verify-pack.js';
import { verifyRunOutput } from '../engine/explain-run.js';
import type {
    CreatePackRequestDto,
    ListPacksQueryDto,
    PlaygroundRequestDto,
    ReplaceFactsRequestDto,
    UpdatePackRequestDto,
    ValidatePackRequestDto,
} from '../schema/engine.schema.js';
import type { ResolvedRuleEngineModuleOptions } from '../types/module.types.js';
import type { RuleEnginePersistenceAdapter } from '../types/persistence.types.js';
import type {
    EnginePack,
    EngineRun,
    FactCatalogEntry,
} from '../types/engine.types.js';
import { assertKey, nowIso } from '../utils/assert-key.util.js';
import { defaultPackSettings } from '../utils/default-settings.util.js';
import { throwEngineError } from '../utils/throw-engine-error.util.js';
import { newId } from '../engine/values.js';
import { RuleStore } from './rule-store.service.js';

@Injectable()
class PacksService {
    constructor(
        @Inject(ENGINE_PERSISTENCE_ADAPTER)
        private readonly persistence: RuleEnginePersistenceAdapter,
        @Inject(ENGINE_MODULE_OPTIONS)
        private readonly options: ResolvedRuleEngineModuleOptions,
        private readonly store: RuleStore,
    ) {}

    async list(query: ListPacksQueryDto) {
        return this.persistence.listPacks({
            search: query.search?.trim() ? query.search.trim() : null,
            status: query.status ?? null,
            skip: (query.page - 1) * query.limit,
            take: query.limit,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
        });
    }

    async create(payload: CreatePackRequestDto): Promise<EnginePack> {
        const code = assertKey(payload.code);
        const existing = await this.persistence.findPack({ packCode: code });
        if (existing) {
            throwEngineError({
                status: 'conflict',
                code: ENGINE_ERROR_CODES.PACK_CODE_EXISTS,
                message: ENGINE_MESSAGES.PACK_CODE_EXISTS,
            });
        }
        const timestamp = nowIso();
        return this.persistence.createPack({
            pack: {
                id: newId(),
                code,
                scopeKey: assertKey(payload.scopeKey),
                displayName: payload.displayName.trim(),
                status: PACK_STATUS.DRAFT,
                version: 1,
                settings: defaultPackSettings(payload.settings),
                createdAt: timestamp,
                updatedAt: timestamp,
            },
        });
    }

    async get(packCode: string): Promise<EnginePack> {
        return this.store.fetchPackOrThrow(assertKey(packCode));
    }

    async update(args: {
        packCode: string;
        payload: UpdatePackRequestDto;
    }): Promise<EnginePack> {
        const pack = await this.store.fetchWritablePackOrThrow(
            assertKey(args.packCode),
        );
        pack.displayName = args.payload.displayName.trim();
        pack.settings = defaultPackSettings(args.payload.settings ?? pack.settings);
        pack.status = PACK_STATUS.DRAFT;
        pack.updatedAt = nowIso();
        return this.persistence.savePack({ pack });
    }

    async archive(packCode: string): Promise<EnginePack> {
        const pack = await this.store.fetchPackOrThrow(assertKey(packCode));
        pack.status = PACK_STATUS.ARCHIVED;
        pack.updatedAt = nowIso();
        return this.persistence.savePack({ pack });
    }

    async validate(args: {
        packCode: string;
        payload: ValidatePackRequestDto;
    }) {
        const pack = await this.store.fetchPackOrThrow(assertKey(args.packCode));
        const rules = await this.persistence.listPackRules({ packId: pack.id });
        const facts = await this.persistence.listFacts({ packId: pack.id });
        return verifyRulePack({
            rules,
            facts,
            scopeKey: args.payload.scopeKey ?? null,
            scopeStep: args.payload.scopeStep ?? null,
            failOnWarnings: args.payload.failOnWarnings ?? false,
        });
    }

    async fix(packCode: string) {
        const pack = await this.store.fetchWritablePackOrThrow(assertKey(packCode));
        const rules = await this.persistence.listPackRules({ packId: pack.id });
        const split = splitDisjunctiveRules(rules);
        for (const rule of split) {
            const existing = await this.persistence.findRule({ ruleId: rule.id });
            if (existing) {
                await this.persistence.saveRule({ rule });
            } else {
                await this.persistence.createRule({ rule });
            }
        }
        for (const rule of rules) {
            if (rule.conditions.any && rule.conditions.any.length > 0) {
                rule.deletedAt = nowIso();
                rule.updatedAt = nowIso();
                await this.persistence.saveRule({ rule });
            }
        }
        return this.validate({
            packCode: pack.code,
            payload: {},
        });
    }

    async publish(packCode: string): Promise<EnginePack> {
        const pack = await this.store.fetchWritablePackOrThrow(assertKey(packCode));
        const rules = await this.persistence.listPackRules({ packId: pack.id });
        const facts = await this.persistence.listFacts({ packId: pack.id });
        const verification = verifyRulePack({ rules, facts });
        if (!verification.valid) {
            throwEngineError({
                status: 'bad_request',
                code: ENGINE_ERROR_CODES.RULE_PACK_INVALID,
                message: ENGINE_MESSAGES.RULE_PACK_INVALID,
                details: verification.issues,
            });
        }
        await this.assertRequiredScenarios(pack, rules);
        pack.status = PACK_STATUS.ACTIVE;
        pack.version += 1;
        pack.updatedAt = nowIso();
        return this.persistence.savePack({ pack });
    }

    async listFacts(packCode: string): Promise<FactCatalogEntry[]> {
        const pack = await this.store.fetchPackOrThrow(assertKey(packCode));
        return this.persistence.listFacts({ packId: pack.id });
    }

    async replaceFacts(args: {
        packCode: string;
        payload: ReplaceFactsRequestDto;
    }): Promise<FactCatalogEntry[]> {
        const pack = await this.store.fetchWritablePackOrThrow(
            assertKey(args.packCode),
        );
        const facts: FactCatalogEntry[] = [];
        for (const item of args.payload.facts) {
            facts.push({
                id: newId(),
                packId: pack.id,
                scopeKey: item.scopeKey,
                scopeStep: item.scopeStep ?? null,
                factKey: item.factKey,
                source: item.source,
                valueKind: item.valueKind ?? null,
            });
        }
        return this.persistence.replaceFacts({ packId: pack.id, facts });
    }

    async syncFacts(packCode: string): Promise<FactCatalogEntry[]> {
        const pack = await this.store.fetchWritablePackOrThrow(assertKey(packCode));
        if (!this.options.listKnownFacts) {
            return this.persistence.listFacts({ packId: pack.id });
        }
        const incoming = await this.options.listKnownFacts({
            packCode: pack.code,
            scopeKey: pack.scopeKey,
        });
        const existing = await this.persistence.listFacts({ packId: pack.id });
        const merged = mergeFacts(existing, incoming, pack.id);
        return this.persistence.replaceFacts({ packId: pack.id, facts: merged });
    }

    async playground(args: {
        packCode: string;
        userId: string;
        payload: PlaygroundRequestDto;
    }) {
        const pack = await this.store.fetchPackOrThrow(assertKey(args.packCode));
        const rules = await this.persistence.listActiveRules({
            packId: pack.id,
            scopeKey: args.payload.scopeKey,
            scopeStep: args.payload.scopeStep,
        });
        const result = runRuleEngine({
            facts: args.payload.facts,
            rules,
            scopeKey: args.payload.scopeKey,
            scopeStep: args.payload.scopeStep,
            settings: pack.settings,
        });
        if (!args.payload.persist) {
            return result;
        }
        const run = toRun({
            pack,
            userId: args.userId,
            scopeKey: args.payload.scopeKey,
            scopeStep: args.payload.scopeStep,
            trigger: 'playground',
            result,
        });
        await this.persistence.createRun({ run });
        return { ...result, runId: run.id };
    }

    private async assertRequiredScenarios(
        pack: EnginePack,
        rules: Awaited<ReturnType<RuleEnginePersistenceAdapter['listPackRules']>>,
    ): Promise<void> {
        const scenarios = await this.persistence.listScenarios({
            packId: pack.id,
            scopeKey: null,
            scopeStep: null,
        });
        for (const scenario of scenarios) {
            if (!scenario.required || !scenario.isActive) {
                continue;
            }
            const result = runRuleEngine({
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
                result,
            });
            const verified = verifyRunOutput({
                run,
                expect: scenario.expect,
            });
            if (!verified.verified) {
                throwEngineError({
                    status: 'bad_request',
                    code: ENGINE_ERROR_CODES.SCENARIO_FAILED,
                    message: ENGINE_MESSAGES.SCENARIO_FAILED,
                    details: {
                        scenario: scenario.code,
                        mismatches: verified.mismatches,
                    },
                });
            }
        }
    }
}

function mergeFacts(
    existing: FactCatalogEntry[],
    incoming: FactCatalogEntry[],
    packId: string,
): FactCatalogEntry[] {
    const byKey = new Map<string, FactCatalogEntry>();
    for (const fact of existing) {
        byKey.set(fact.factKey, fact);
    }
    for (const fact of incoming) {
        byKey.set(fact.factKey, { ...fact, packId });
    }
    const merged: FactCatalogEntry[] = [];
    for (const fact of byKey.values()) {
        merged.push(fact);
    }
    return merged;
}

function toRun(args: {
    pack: EnginePack;
    userId: string;
    scopeKey: string;
    scopeStep: string;
    trigger: string;
    result: ReturnType<typeof runRuleEngine>;
}): EngineRun {
    const timestamp = nowIso();
    return {
        id: newId(),
        packId: args.pack.id,
        packCode: args.pack.code,
        packVersion: args.pack.version,
        userId: args.userId,
        scopeKey: args.scopeKey,
        scopeStep: args.scopeStep,
        trigger: args.trigger,
        status: args.result.status === 'completed' ? 'completed' : 'failed',
        inputFacts: args.result.inputFacts,
        closedFacts: args.result.closedFacts,
        derivedFacts: args.result.derivedFacts,
        flags: args.result.flags,
        recommendations: args.result.recommendations,
        workingFacts: args.result.workingFacts,
        justifications: args.result.justifications,
        traces: args.result.traces,
        engineMeta: {
            passCount: args.result.passCount,
            rulesLoaded: args.result.rulesLoaded,
            rulesMatched: args.result.rulesMatched,
        },
        error:
            args.result.status === 'failed'
                ? {
                      code: args.result.errorCode,
                      message: args.result.errorMessage,
                  }
                : null,
        createdAt: timestamp,
        updatedAt: timestamp,
    };
}

export { PacksService, toRun };
