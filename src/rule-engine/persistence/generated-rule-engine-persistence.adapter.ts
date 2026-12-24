import { ILike } from 'typeorm';
import type {
    EnginePack,
    EngineRule,
    EngineRun,
    EngineScenario,
    FactCatalogEntry,
    PackListArgs,
    PageResult,
    RuleEnginePersistenceAdapter,
    RuleListArgs,
    RunListArgs,
} from '@vyapti/rule-engine';
import { RuleEngineFact } from '../entities/rule-engine-fact.entity';
import { RuleEnginePack } from '../entities/rule-engine-pack.entity';
import { RuleEngineRule } from '../entities/rule-engine-rule.entity';
import { RuleEngineRun } from '../entities/rule-engine-run.entity';
import { RuleEngineScenario } from '../entities/rule-engine-scenario.entity';
import {
    RuleEngineFactWriteSchema,
    RuleEnginePackWriteSchema,
    RuleEngineRuleWriteSchema,
    RuleEngineRunWriteSchema,
    RuleEngineScenarioWriteSchema,
} from '../schema/rule-engine-write.schema';
import {
    mapFactRecord,
    mapPackRecord,
    mapRuleRecord,
    mapRunRecord,
    mapScenarioRecord,
} from '../utils/map-engine-record.util';
import { readPrimaryKey } from '../utils/read-record.util';

const PACK_SORT_COLUMNS = {
    code: 'code',
    displayName: 'display_name',
    status: 'status',
    version: 'version',
} as const;

const RULE_SORT_COLUMNS = {
    name: 'name',
    priority: 'priority',
    type: 'rule_type',
    scopeStep: 'scope_step',
} as const;

const RUN_SORT_COLUMNS = {
    createdAt: 'created_at',
    scopeKey: 'scope_key',
    scopeStep: 'scope_step',
    status: 'status',
} as const;

class GeneratedRuleEnginePersistenceAdapter
    implements RuleEnginePersistenceAdapter
{
    async listPacks(args: PackListArgs): Promise<PageResult<EnginePack>> {
        const where = packListWhere(args);
        const [rows, total] = await Promise.all([
            RuleEnginePack.filter(where, {
                skip: args.skip,
                take: args.take,
                order: { [PACK_SORT_COLUMNS[args.sortBy]]: args.sortOrder },
            }),
            RuleEnginePack.countOf(where),
        ]);
        return { rows: mapPacks(rows), total };
    }

    async findPack(args: { packCode: string }): Promise<EnginePack | null> {
        const row = await RuleEnginePack.one({ code: args.packCode });
        return row ? mapPackRecord(row) : null;
    }

    async findActivePackByScope(args: {
        scopeKey: string;
    }): Promise<EnginePack | null> {
        const row = await RuleEnginePack.one({
            scope_key: args.scopeKey,
            status: 'active',
        });
        return row ? mapPackRecord(row) : null;
    }

    async createPack(args: { pack: EnginePack }): Promise<EnginePack> {
        const payload = RuleEnginePackWriteSchema.parse(toPackRow(args.pack));
        await RuleEnginePack.createOne(payload);
        const created = await this.findPack({ packCode: args.pack.code });
        if (!created) {
            throw new Error('Pack was not created');
        }
        return created;
    }

    async savePack(args: { pack: EnginePack }): Promise<EnginePack> {
        const existing = await RuleEnginePack.one({ pack_id: args.pack.id });
        if (!existing) {
            throw new Error('Pack was not found');
        }
        const payload = RuleEnginePackWriteSchema.parse(toPackRow(args.pack));
        await RuleEnginePack.updateByPk(
            readPrimaryKey(existing, 'rule_engine_pack_id'),
            payload,
        );
        const saved = await this.findPack({ packCode: args.pack.code });
        if (!saved) {
            throw new Error('Pack was not saved');
        }
        return saved;
    }

    async listRules(args: RuleListArgs): Promise<PageResult<EngineRule>> {
        const where = ruleListWhere(args);
        const [rows, total] = await Promise.all([
            RuleEngineRule.filter(where, {
                skip: args.skip,
                take: args.take,
                order: { [RULE_SORT_COLUMNS[args.sortBy]]: args.sortOrder },
            }),
            RuleEngineRule.countOf(where),
        ]);
        return { rows: mapRules(rows), total };
    }

    async listActiveRules(args: {
        packId: string;
        scopeKey: string;
        scopeStep: string;
    }): Promise<EngineRule[]> {
        const rows = await RuleEngineRule.filter({
            pack_id: args.packId,
            scope_key: args.scopeKey,
            scope_step: args.scopeStep,
            is_active: true,
            approval_status: 'approved',
        });
        return keepLiveRules(mapRules(rows));
    }

    async listPackRules(args: { packId: string }): Promise<EngineRule[]> {
        const rows = await RuleEngineRule.filter({ pack_id: args.packId });
        return keepLiveRules(mapRules(rows));
    }

    async findRule(args: { ruleId: string }): Promise<EngineRule | null> {
        const row = await RuleEngineRule.one({ rule_id: args.ruleId });
        if (!row) {
            return null;
        }
        const rule = mapRuleRecord(row);
        return rule.deletedAt ? null : rule;
    }

    async createRule(args: { rule: EngineRule }): Promise<EngineRule> {
        const payload = RuleEngineRuleWriteSchema.parse(toRuleRow(args.rule));
        await RuleEngineRule.createOne(payload);
        const created = await this.findRule({ ruleId: args.rule.id });
        if (!created) {
            throw new Error('Rule was not created');
        }
        return created;
    }

    async saveRule(args: { rule: EngineRule }): Promise<EngineRule> {
        const existing = await RuleEngineRule.one({ rule_id: args.rule.id });
        if (!existing) {
            throw new Error('Rule was not found');
        }
        const payload = RuleEngineRuleWriteSchema.parse(toRuleRow(args.rule));
        await RuleEngineRule.updateByPk(
            readPrimaryKey(existing, 'rule_engine_rule_id'),
            payload,
        );
        if (args.rule.deletedAt) {
            return args.rule;
        }
        const saved = await this.findRule({ ruleId: args.rule.id });
        if (!saved) {
            throw new Error('Rule was not saved');
        }
        return saved;
    }

    async listFacts(args: { packId: string }): Promise<FactCatalogEntry[]> {
        const rows = await RuleEngineFact.filter({ pack_id: args.packId });
        return mapFacts(rows);
    }

    async replaceFacts(args: {
        packId: string;
        facts: FactCatalogEntry[];
    }): Promise<FactCatalogEntry[]> {
        const existing = await RuleEngineFact.filter({ pack_id: args.packId });
        for (const row of existing) {
            await RuleEngineFact.deleteByPk(
                readPrimaryKey(row, 'rule_engine_fact_id'),
            );
        }
        for (const fact of args.facts) {
            const payload = RuleEngineFactWriteSchema.parse(toFactRow(fact));
            await RuleEngineFact.createOne(payload);
        }
        return this.listFacts({ packId: args.packId });
    }

    async listScenarios(args: {
        packId: string;
        scopeKey: string | null;
        scopeStep: string | null;
    }): Promise<EngineScenario[]> {
        const where: Record<string, unknown> = { pack_id: args.packId };
        if (args.scopeKey) {
            where.scope_key = args.scopeKey;
        }
        if (args.scopeStep) {
            where.scope_step = args.scopeStep;
        }
        const rows = await RuleEngineScenario.filter(where);
        return mapScenarios(rows);
    }

    async replaceScenarios(args: {
        packId: string;
        scenarios: EngineScenario[];
    }): Promise<EngineScenario[]> {
        const existing = await RuleEngineScenario.filter({
            pack_id: args.packId,
        });
        for (const row of existing) {
            await RuleEngineScenario.deleteByPk(
                readPrimaryKey(row, 'rule_engine_scenario_id'),
            );
        }
        for (const scenario of args.scenarios) {
            const payload = RuleEngineScenarioWriteSchema.parse(
                toScenarioRow(scenario),
            );
            await RuleEngineScenario.createOne(payload);
        }
        return this.listScenarios({
            packId: args.packId,
            scopeKey: null,
            scopeStep: null,
        });
    }

    async createRun(args: { run: EngineRun }): Promise<EngineRun> {
        const payload = RuleEngineRunWriteSchema.parse(toRunRow(args.run));
        await RuleEngineRun.createOne(payload);
        const created = await this.findRun({ runId: args.run.id });
        if (!created) {
            throw new Error('Run was not created');
        }
        return created;
    }

    async saveRun(args: { run: EngineRun }): Promise<EngineRun> {
        const existing = await RuleEngineRun.one({ run_id: args.run.id });
        if (!existing) {
            throw new Error('Run was not found');
        }
        const payload = RuleEngineRunWriteSchema.parse(toRunRow(args.run));
        await RuleEngineRun.updateByPk(
            readPrimaryKey(existing, 'rule_engine_run_id'),
            payload,
        );
        const saved = await this.findRun({ runId: args.run.id });
        if (!saved) {
            throw new Error('Run was not saved');
        }
        return saved;
    }

    async findRun(args: { runId: string }): Promise<EngineRun | null> {
        const row = await RuleEngineRun.one({ run_id: args.runId });
        return row ? mapRunRecord(row) : null;
    }

    async listRuns(args: RunListArgs): Promise<PageResult<EngineRun>> {
        const where = runListWhere(args);
        const [rows, total] = await Promise.all([
            RuleEngineRun.filter(where, {
                skip: args.skip,
                take: args.take,
                order: { [RUN_SORT_COLUMNS[args.sortBy]]: args.sortOrder },
            }),
            RuleEngineRun.countOf(where),
        ]);
        return { rows: mapRuns(rows), total };
    }

    async findLatestRun(args: {
        userId: string;
        scopeKey: string;
        scopeStep: string | null;
    }): Promise<EngineRun | null> {
        const where: Record<string, unknown> = {
            user_id: args.userId,
            scope_key: args.scopeKey,
        };
        if (args.scopeStep) {
            where.scope_step = args.scopeStep;
        }
        const rows = await RuleEngineRun.filter(where, {
            take: 1,
            order: { created_at: 'DESC' },
        });
        if (rows.length === 0) {
            return null;
        }
        return mapRunRecord(rows[0]);
    }

    async listLatestRunsByScope(args: {
        userId: string;
        scopeKey: string;
    }): Promise<EngineRun[]> {
        const rows = await RuleEngineRun.filter(
            {
                user_id: args.userId,
                scope_key: args.scopeKey,
            },
            { order: { created_at: 'DESC' } },
        );
        const latest = new Map<string, EngineRun>();
        for (const row of rows) {
            const run = mapRunRecord(row);
            if (!latest.has(run.scopeStep)) {
                latest.set(run.scopeStep, run);
            }
        }
        const result: EngineRun[] = [];
        for (const run of latest.values()) {
            result.push(run);
        }
        return result;
    }
}

function toPackRow(pack: EnginePack) {
    return {
        pack_id: pack.id,
        code: pack.code,
        scope_key: pack.scopeKey,
        display_name: pack.displayName,
        status: pack.status,
        version: pack.version,
        settings: pack.settings,
        created_at: pack.createdAt,
        updated_at: pack.updatedAt,
    };
}

function toRuleRow(rule: EngineRule) {
    return {
        rule_id: rule.id,
        pack_id: rule.packId,
        pack_code: rule.packCode,
        name: rule.name,
        rule_type: rule.type,
        scope_key: rule.scopeKey,
        scope_step: rule.scopeStep,
        description: rule.description,
        priority: rule.priority,
        salience: rule.salience,
        conditions: rule.conditions,
        event: rule.event,
        contradiction_group: rule.contradictionGroup,
        mutually_exclusive_group: rule.mutuallyExclusiveGroup,
        explanation_template: rule.explanationTemplate,
        is_active: rule.isActive,
        approval_status: rule.approvalStatus,
        version: rule.version,
        created_at: rule.createdAt,
        updated_at: rule.updatedAt,
        deleted_at: rule.deletedAt,
    };
}

function toFactRow(fact: FactCatalogEntry) {
    return {
        fact_id: fact.id,
        pack_id: fact.packId,
        scope_key: fact.scopeKey,
        scope_step: fact.scopeStep,
        fact_key: fact.factKey,
        source: fact.source,
        value_kind: fact.valueKind,
    };
}

function toScenarioRow(scenario: EngineScenario) {
    return {
        scenario_id: scenario.id,
        pack_id: scenario.packId,
        scope_key: scenario.scopeKey,
        scope_step: scenario.scopeStep,
        code: scenario.code,
        title: scenario.title,
        facts: scenario.facts,
        expect: scenario.expect,
        required: scenario.required,
        is_active: scenario.isActive,
    };
}

function toRunRow(run: EngineRun) {
    return {
        run_id: run.id,
        pack_id: run.packId,
        pack_code: run.packCode,
        pack_version: run.packVersion,
        user_id: run.userId,
        scope_key: run.scopeKey,
        scope_step: run.scopeStep,
        trigger: run.trigger,
        status: run.status,
        payload: {
            inputFacts: run.inputFacts,
            closedFacts: run.closedFacts,
            derivedFacts: run.derivedFacts,
            flags: run.flags,
            recommendations: run.recommendations,
            workingFacts: run.workingFacts,
            justifications: run.justifications,
            traces: run.traces,
            engineMeta: run.engineMeta,
            error: run.error,
        },
        created_at: run.createdAt,
        updated_at: run.updatedAt,
    };
}

function packListWhere(
    args: PackListArgs,
): Record<string, unknown> | Array<Record<string, unknown>> {
    const statusWhere = args.status ? { status: args.status } : {};
    if (!args.search) {
        return statusWhere;
    }
    return [
        { ...statusWhere, code: ILike(`%${args.search}%`) },
        { ...statusWhere, display_name: ILike(`%${args.search}%`) },
    ];
}

function ruleListWhere(args: RuleListArgs): Record<string, unknown> {
    const where: Record<string, unknown> = { pack_id: args.packId };
    if (args.scopeKey) {
        where.scope_key = args.scopeKey;
    }
    if (args.scopeStep) {
        where.scope_step = args.scopeStep;
    }
    if (args.type) {
        where.rule_type = args.type;
    }
    if (args.search) {
        where.name = ILike(`%${args.search}%`);
    }
    return where;
}

function runListWhere(args: RunListArgs): Record<string, unknown> {
    const where: Record<string, unknown> = {};
    if (args.packCode) {
        where.pack_code = args.packCode;
    }
    if (args.scopeKey) {
        where.scope_key = args.scopeKey;
    }
    if (args.scopeStep) {
        where.scope_step = args.scopeStep;
    }
    if (args.userId) {
        where.user_id = args.userId;
    }
    if (args.status) {
        where.status = args.status;
    }
    return where;
}

function mapPacks(rows: unknown[]): EnginePack[] {
    const mapped: EnginePack[] = [];
    for (const row of rows) {
        mapped.push(mapPackRecord(row));
    }
    return mapped;
}

function mapRules(rows: unknown[]): EngineRule[] {
    const mapped: EngineRule[] = [];
    for (const row of rows) {
        mapped.push(mapRuleRecord(row));
    }
    return mapped;
}

function mapFacts(rows: unknown[]): FactCatalogEntry[] {
    const mapped: FactCatalogEntry[] = [];
    for (const row of rows) {
        mapped.push(mapFactRecord(row));
    }
    return mapped;
}

function mapScenarios(rows: unknown[]): EngineScenario[] {
    const mapped: EngineScenario[] = [];
    for (const row of rows) {
        mapped.push(mapScenarioRecord(row));
    }
    return mapped;
}

function mapRuns(rows: unknown[]): EngineRun[] {
    const mapped: EngineRun[] = [];
    for (const row of rows) {
        mapped.push(mapRunRecord(row));
    }
    return mapped;
}

function keepLiveRules(rules: EngineRule[]): EngineRule[] {
    const live: EngineRule[] = [];
    for (const rule of rules) {
        if (!rule.deletedAt) {
            live.push(rule);
        }
    }
    return live;
}

function createGeneratedRuleEnginePersistenceAdapter(): RuleEnginePersistenceAdapter {
    return new GeneratedRuleEnginePersistenceAdapter();
}

export {
    GeneratedRuleEnginePersistenceAdapter,
    createGeneratedRuleEnginePersistenceAdapter,
};
