import { Inject, Injectable } from '@nestjs/common';
import {
    APPROVAL_STATUS,
    ENGINE_DEFAULTS,
    ENGINE_ERROR_CODES,
    ENGINE_MESSAGES,
} from '../rule-engine.constants.js';
import { ENGINE_PERSISTENCE_ADAPTER } from '../rule-engine.tokens.js';
import { verifyRulePack } from '../engine/verify-pack.js';
import { newId } from '../engine/values.js';
import type {
    CreateRuleRequestDto,
    ListRulesQueryDto,
    UpdateRuleRequestDto,
} from '../schema/engine.schema.js';
import type { RuleEnginePersistenceAdapter } from '../types/persistence.types.js';
import type { ConditionNode, EngineRule, RuleEvent } from '../types/engine.types.js';
import { assertKey, nowIso } from '../utils/assert-key.util.js';
import { throwEngineError } from '../utils/throw-engine-error.util.js';
import { RuleStore } from './rule-store.service.js';

@Injectable()
class RulesService {
    constructor(
        @Inject(ENGINE_PERSISTENCE_ADAPTER)
        private readonly persistence: RuleEnginePersistenceAdapter,
        private readonly store: RuleStore,
    ) {}

    async list(args: { packCode: string; query: ListRulesQueryDto }) {
        const pack = await this.store.fetchPackOrThrow(assertKey(args.packCode));
        return this.persistence.listRules({
            packId: pack.id,
            scopeKey: args.query.scopeKey ?? null,
            scopeStep: args.query.scopeStep ?? null,
            type: args.query.type ?? null,
            search: args.query.search?.trim() ? args.query.search.trim() : null,
            skip: (args.query.page - 1) * args.query.limit,
            take: args.query.limit,
            sortBy: args.query.sortBy,
            sortOrder: args.query.sortOrder,
        });
    }

    async listForStep(args: { scopeKey: string; scopeStep: string }) {
        const pack = await this.persistence.findActivePackByScope({
            scopeKey: assertKey(args.scopeKey),
        });
        if (!pack) {
            throwEngineError({
                status: 'not_found',
                code: ENGINE_ERROR_CODES.PACK_NOT_FOUND,
                message: ENGINE_MESSAGES.PACK_NOT_FOUND,
            });
        }
        return this.persistence.listActiveRules({
            packId: pack.id,
            scopeKey: assertKey(args.scopeKey),
            scopeStep: assertKey(args.scopeStep),
        });
    }

    async create(args: {
        packCode: string;
        payload: CreateRuleRequestDto;
    }): Promise<EngineRule> {
        const pack = await this.store.fetchWritablePackOrThrow(
            assertKey(args.packCode),
        );
        if (args.payload.scopeKey !== pack.scopeKey) {
            throwEngineError({
                status: 'bad_request',
                code: ENGINE_ERROR_CODES.BAD_REQUEST,
                message: ENGINE_MESSAGES.VALUE_REQUIRED,
            });
        }
        await this.assertUniqueName(pack.id, args.payload.name);
        const timestamp = nowIso();
        const rule = toRule({
            packId: pack.id,
            packCode: pack.code,
            payload: args.payload,
            timestamp,
        });
        await this.assertHorn(pack.id, rule);
        pack.status = 'draft';
        pack.updatedAt = timestamp;
        await this.persistence.savePack({ pack });
        return this.persistence.createRule({ rule });
    }

    async get(ruleId: string): Promise<EngineRule> {
        return this.store.fetchRuleOrThrow(ruleId);
    }

    async update(args: {
        ruleId: string;
        payload: UpdateRuleRequestDto;
    }): Promise<EngineRule> {
        const existing = await this.store.fetchRuleOrThrow(args.ruleId);
        const pack = await this.store.fetchWritablePackOrThrow(existing.packCode);
        if (args.payload.name !== existing.name) {
            await this.assertUniqueName(pack.id, args.payload.name);
        }
        const rule = toRule({
            packId: pack.id,
            packCode: pack.code,
            payload: args.payload,
            timestamp: existing.createdAt,
            existing,
        });
        await this.assertHorn(pack.id, rule);
        pack.status = 'draft';
        pack.updatedAt = nowIso();
        await this.persistence.savePack({ pack });
        return this.persistence.saveRule({ rule });
    }

    async remove(ruleId: string): Promise<EngineRule> {
        const rule = await this.store.fetchRuleOrThrow(ruleId);
        const pack = await this.store.fetchWritablePackOrThrow(rule.packCode);
        rule.deletedAt = nowIso();
        rule.updatedAt = nowIso();
        pack.status = 'draft';
        pack.updatedAt = nowIso();
        await this.persistence.savePack({ pack });
        return this.persistence.saveRule({ rule });
    }

    private async assertUniqueName(packId: string, name: string): Promise<void> {
        const rules = await this.persistence.listPackRules({ packId });
        for (const rule of rules) {
            if (rule.name === name) {
                throwEngineError({
                    status: 'conflict',
                    code: ENGINE_ERROR_CODES.RULE_NAME_EXISTS,
                    message: ENGINE_MESSAGES.RULE_NAME_EXISTS,
                });
            }
        }
    }

    private async assertHorn(packId: string, rule: EngineRule): Promise<void> {
        const facts = await this.persistence.listFacts({ packId });
        const verification = verifyRulePack({
            rules: [rule],
            facts,
        });
        if (!verification.hornValid) {
            const issue = verification.issues[0];
            throwEngineError({
                status: 'bad_request',
                code: issue?.code ?? ENGINE_ERROR_CODES.BAD_REQUEST,
                message: issue?.message ?? ENGINE_MESSAGES.VALUE_REQUIRED,
                details: verification.issues,
            });
        }
    }
}

function toRule(args: {
    packId: string;
    packCode: string;
    payload: CreateRuleRequestDto;
    timestamp: string;
    existing?: EngineRule;
}): EngineRule {
    const timestamp = nowIso();
    return {
        id: args.existing?.id ?? newId(),
        packId: args.packId,
        packCode: args.packCode,
        name: args.payload.name.trim(),
        type: args.payload.type,
        scopeKey: assertKey(args.payload.scopeKey),
        scopeStep: assertKey(args.payload.scopeStep),
        description: args.payload.description ?? null,
        priority: args.payload.priority ?? ENGINE_DEFAULTS.PRIORITY,
        salience: args.payload.salience ?? null,
        conditions: args.payload.conditions as ConditionNode,
        event: args.payload.event as RuleEvent,
        contradictionGroup: args.payload.contradictionGroup ?? null,
        mutuallyExclusiveGroup: args.payload.mutuallyExclusiveGroup ?? null,
        explanationTemplate: args.payload.explanationTemplate ?? null,
        isActive: true,
        approvalStatus: APPROVAL_STATUS.APPROVED,
        version: (args.existing?.version ?? 0) + 1,
        createdAt: args.existing?.createdAt ?? args.timestamp,
        updatedAt: timestamp,
        deletedAt: null,
    };
}

export { RulesService };
