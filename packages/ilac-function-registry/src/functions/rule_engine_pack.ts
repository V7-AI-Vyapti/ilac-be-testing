import { getEntityWithName } from '@vyapti/core';
import type {
    EngineRule,
    EngineRunResult,
    FactMap,
    PackSettings,
} from '@vyapti/rule-engine';
import { isRow, readId, readText, toRow, type Row } from './rows.js';
import type { DataSource } from 'typeorm';

const RULE_ENGINE_PACK_ENTITY = 'rule_engine_pack';
const RULE_ENGINE_RULE_ENTITY = 'rule_engine_rule';

async function runRulePack(
    dataSource: DataSource,
    args: {
        scopeKey: string;
        scopeStep: string;
        facts: FactMap;
    },
): Promise<EngineRunResult | null> {
    const pack = await findActivePack(dataSource, args.scopeKey);

    if (!pack) {
        return null;
    }

    const rules = await loadPackRules(
        dataSource,
        readText(pack, 'pack_id'),
        args.scopeKey,
        args.scopeStep,
    );

    if (rules.length === 0) {
        return null;
    }

    const { runRuleEngine } = await import('@vyapti/rule-engine');

    return runRuleEngine({
        facts: args.facts,
        rules,
        scopeKey: args.scopeKey,
        scopeStep: args.scopeStep,
        settings: readPackSettings(pack),
    });
}

async function findActivePack(
    dataSource: DataSource,
    scopeKey: string,
): Promise<Row | null> {
    try {
        const model = getEntityWithName(RULE_ENGINE_PACK_ENTITY, dataSource);
        const pack = await model.one({
            scope_key: scopeKey,
            status: 'active',
        });

        if (!pack) {
            return null;
        }

        return toRow(pack);
    } catch {
        return null;
    }
}

async function loadPackRules(
    dataSource: DataSource,
    packId: string,
    scopeKey: string,
    scopeStep: string,
): Promise<EngineRule[]> {
    const model = getEntityWithName(RULE_ENGINE_RULE_ENTITY, dataSource);
    const rows = await model.filter({
        pack_id: packId,
        scope_key: scopeKey,
        scope_step: scopeStep,
        is_active: true,
        approval_status: 'approved',
    });

    return rows.map(function toEngineRule(row: unknown): EngineRule {
        return toEngineRuleRecord(toRow(row));
    });
}

function toEngineRuleRecord(row: Row): EngineRule {
    return {
        id: readText(row, 'rule_id'),
        packId: readText(row, 'pack_id'),
        packCode: readText(row, 'pack_code'),
        name: readText(row, 'name'),
        type: readText(row, 'rule_type') as EngineRule['type'],
        scopeKey: readText(row, 'scope_key'),
        scopeStep: readText(row, 'scope_step'),
        description: readText(row, 'description') || null,
        priority: readId(row, 'priority'),
        salience:
            row.salience === null || row.salience === undefined
                ? null
                : readId(row, 'salience'),
        conditions: isRow(row.conditions)
            ? (row.conditions as EngineRule['conditions'])
            : {},
        event: isRow(row.event)
            ? (row.event as EngineRule['event'])
            : { type: 'add-fact', params: { fact: '', value: null } },
        contradictionGroup: readText(row, 'contradiction_group') || null,
        mutuallyExclusiveGroup:
            readText(row, 'mutually_exclusive_group') || null,
        explanationTemplate: readText(row, 'explanation_template') || null,
        isActive: row.is_active === true,
        approvalStatus: readText(
            row,
            'approval_status',
        ) as EngineRule['approvalStatus'],
        version: readId(row, 'version'),
        createdAt: readText(row, 'created_at'),
        updatedAt: readText(row, 'updated_at'),
        deletedAt: readText(row, 'deleted_at') || null,
    };
}

function readPackSettings(pack: Row): Partial<PackSettings> | undefined {
    if (!isRow(pack.settings)) {
        return undefined;
    }

    const settings: Partial<PackSettings> = {};

    if (typeof pack.settings.maxPasses === 'number') {
        settings.maxPasses = pack.settings.maxPasses;
    }

    if (typeof pack.settings.maxRecommendations === 'number') {
        settings.maxRecommendations = pack.settings.maxRecommendations;
    }

    if (typeof pack.settings.includeHiddenFacts === 'boolean') {
        settings.includeHiddenFacts = pack.settings.includeHiddenFacts;
    }

    return settings;
}

export { runRulePack };
