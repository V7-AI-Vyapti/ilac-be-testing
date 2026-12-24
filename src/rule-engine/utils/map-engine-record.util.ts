import type {
    EnginePack,
    EngineRule,
    EngineRun,
    EngineScenario,
    FactCatalogEntry,
    PackSettings,
} from '@vyapti/rule-engine';
import {
    readBoolean,
    readJson,
    readNullableNumber,
    readNullableString,
    readNumber,
    readString,
} from './read-record.util';

function mapPackRecord(row: unknown): EnginePack {
    return {
        id: readString(row, 'pack_id'),
        code: readString(row, 'code'),
        scopeKey: readString(row, 'scope_key'),
        displayName: readString(row, 'display_name'),
        status: readString(row, 'status') as EnginePack['status'],
        version: readNumber(row, 'version'),
        settings: readJson(row, 'settings') as PackSettings,
        createdAt: readString(row, 'created_at'),
        updatedAt: readString(row, 'updated_at'),
    };
}

function mapRuleRecord(row: unknown): EngineRule {
    return {
        id: readString(row, 'rule_id'),
        packId: readString(row, 'pack_id'),
        packCode: readString(row, 'pack_code'),
        name: readString(row, 'name'),
        type: readString(row, 'rule_type') as EngineRule['type'],
        scopeKey: readString(row, 'scope_key'),
        scopeStep: readString(row, 'scope_step'),
        description: readNullableString(row, 'description'),
        priority: readNumber(row, 'priority'),
        salience: readNullableNumber(row, 'salience'),
        conditions: readJson(row, 'conditions') as EngineRule['conditions'],
        event: readJson(row, 'event') as EngineRule['event'],
        contradictionGroup: readNullableString(row, 'contradiction_group'),
        mutuallyExclusiveGroup: readNullableString(
            row,
            'mutually_exclusive_group',
        ),
        explanationTemplate: readNullableString(row, 'explanation_template'),
        isActive: readBoolean(row, 'is_active'),
        approvalStatus: readString(
            row,
            'approval_status',
        ) as EngineRule['approvalStatus'],
        version: readNumber(row, 'version'),
        createdAt: readString(row, 'created_at'),
        updatedAt: readString(row, 'updated_at'),
        deletedAt: readNullableString(row, 'deleted_at'),
    };
}

function mapFactRecord(row: unknown): FactCatalogEntry {
    return {
        id: readString(row, 'fact_id'),
        packId: readString(row, 'pack_id'),
        scopeKey: readString(row, 'scope_key'),
        scopeStep: readNullableString(row, 'scope_step'),
        factKey: readString(row, 'fact_key'),
        source: readString(row, 'source') as FactCatalogEntry['source'],
        valueKind: readNullableString(row, 'value_kind'),
    };
}

function mapScenarioRecord(row: unknown): EngineScenario {
    return {
        id: readString(row, 'scenario_id'),
        packId: readString(row, 'pack_id'),
        scopeKey: readString(row, 'scope_key'),
        scopeStep: readString(row, 'scope_step'),
        code: readString(row, 'code'),
        title: readString(row, 'title'),
        facts: readJson(row, 'facts') as EngineScenario['facts'],
        expect: readJson(row, 'expect') as EngineScenario['expect'],
        required: readBoolean(row, 'required'),
        isActive: readBoolean(row, 'is_active'),
    };
}

function mapRunRecord(row: unknown): EngineRun {
    const payload = readJson(row, 'payload') as Omit<
        EngineRun,
        | 'id'
        | 'packId'
        | 'packCode'
        | 'packVersion'
        | 'userId'
        | 'scopeKey'
        | 'scopeStep'
        | 'trigger'
        | 'status'
        | 'createdAt'
        | 'updatedAt'
    >;
    return {
        id: readString(row, 'run_id'),
        packId: readString(row, 'pack_id'),
        packCode: readString(row, 'pack_code'),
        packVersion: readNumber(row, 'pack_version'),
        userId: readString(row, 'user_id'),
        scopeKey: readString(row, 'scope_key'),
        scopeStep: readString(row, 'scope_step'),
        trigger: readString(row, 'trigger'),
        status: readString(row, 'status') as EngineRun['status'],
        inputFacts: payload.inputFacts ?? {},
        closedFacts: payload.closedFacts ?? null,
        derivedFacts: payload.derivedFacts ?? null,
        flags: payload.flags ?? [],
        recommendations: payload.recommendations ?? [],
        workingFacts: payload.workingFacts ?? [],
        justifications: payload.justifications ?? [],
        traces: payload.traces ?? [],
        engineMeta: payload.engineMeta ?? null,
        error: payload.error ?? null,
        createdAt: readString(row, 'created_at'),
        updatedAt: readString(row, 'updated_at'),
    };
}

export {
    mapFactRecord,
    mapPackRecord,
    mapRuleRecord,
    mapRunRecord,
    mapScenarioRecord,
};
