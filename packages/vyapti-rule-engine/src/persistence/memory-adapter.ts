import type {
    EnginePack,
    EngineRule,
    EngineRun,
    EngineScenario,
    FactCatalogEntry,
} from '../types/engine.types.js';
import type {
    PackListArgs,
    PageResult,
    RuleEnginePersistenceAdapter,
    RuleListArgs,
    RunListArgs,
} from '../types/persistence.types.js';

class MemoryRuleEnginePersistenceAdapter
    implements RuleEnginePersistenceAdapter
{
    private readonly packs = new Map<string, EnginePack>();
    private readonly rules = new Map<string, EngineRule>();
    private readonly facts = new Map<string, FactCatalogEntry[]>();
    private readonly scenarios = new Map<string, EngineScenario[]>();
    private readonly runs = new Map<string, EngineRun>();

    async listPacks(args: PackListArgs): Promise<PageResult<EnginePack>> {
        const rows: EnginePack[] = [];
        for (const pack of this.packs.values()) {
            if (args.status && pack.status !== args.status) {
                continue;
            }
            if (args.search && !packMatchesSearch(pack, args.search)) {
                continue;
            }
            rows.push(clone(pack));
        }
        rows.sort(function comparePacks(left, right) {
            return compareValues(
                packSortValue(left, args.sortBy),
                packSortValue(right, args.sortBy),
                args.sortOrder,
            );
        });
        return page(rows, args.skip, args.take);
    }

    async findPack(args: { packCode: string }): Promise<EnginePack | null> {
        for (const pack of this.packs.values()) {
            if (pack.code === args.packCode) {
                return clone(pack);
            }
        }
        return null;
    }

    async findActivePackByScope(args: {
        scopeKey: string;
    }): Promise<EnginePack | null> {
        for (const pack of this.packs.values()) {
            if (pack.scopeKey === args.scopeKey && pack.status === 'active') {
                return clone(pack);
            }
        }
        return null;
    }

    async createPack(args: { pack: EnginePack }): Promise<EnginePack> {
        this.packs.set(args.pack.id, clone(args.pack));
        return clone(args.pack);
    }

    async savePack(args: { pack: EnginePack }): Promise<EnginePack> {
        this.packs.set(args.pack.id, clone(args.pack));
        return clone(args.pack);
    }

    async listRules(args: RuleListArgs): Promise<PageResult<EngineRule>> {
        const rows: EngineRule[] = [];
        for (const rule of this.rules.values()) {
            if (rule.packId !== args.packId || rule.deletedAt) {
                continue;
            }
            if (args.scopeKey && rule.scopeKey !== args.scopeKey) {
                continue;
            }
            if (args.scopeStep && rule.scopeStep !== args.scopeStep) {
                continue;
            }
            if (args.type && rule.type !== args.type) {
                continue;
            }
            if (args.search && !rule.name.includes(args.search)) {
                continue;
            }
            rows.push(clone(rule));
        }
        rows.sort(function compareRules(left, right) {
            return compareValues(
                ruleSortValue(left, args.sortBy),
                ruleSortValue(right, args.sortBy),
                args.sortOrder,
            );
        });
        return page(rows, args.skip, args.take);
    }

    async listActiveRules(args: {
        packId: string;
        scopeKey: string;
        scopeStep: string;
    }): Promise<EngineRule[]> {
        const rows: EngineRule[] = [];
        for (const rule of this.rules.values()) {
            if (rule.packId !== args.packId || rule.deletedAt || !rule.isActive) {
                continue;
            }
            if (rule.approvalStatus !== 'approved') {
                continue;
            }
            if (rule.scopeKey !== args.scopeKey || rule.scopeStep !== args.scopeStep) {
                continue;
            }
            rows.push(clone(rule));
        }
        return rows;
    }

    async listPackRules(args: { packId: string }): Promise<EngineRule[]> {
        const rows: EngineRule[] = [];
        for (const rule of this.rules.values()) {
            if (rule.packId === args.packId && !rule.deletedAt) {
                rows.push(clone(rule));
            }
        }
        return rows;
    }

    async findRule(args: { ruleId: string }): Promise<EngineRule | null> {
        const rule = this.rules.get(args.ruleId);
        if (!rule || rule.deletedAt) {
            return null;
        }
        return clone(rule);
    }

    async createRule(args: { rule: EngineRule }): Promise<EngineRule> {
        this.rules.set(args.rule.id, clone(args.rule));
        return clone(args.rule);
    }

    async saveRule(args: { rule: EngineRule }): Promise<EngineRule> {
        this.rules.set(args.rule.id, clone(args.rule));
        return clone(args.rule);
    }

    async listFacts(args: { packId: string }): Promise<FactCatalogEntry[]> {
        return clone(this.facts.get(args.packId) ?? []);
    }

    async replaceFacts(args: {
        packId: string;
        facts: FactCatalogEntry[];
    }): Promise<FactCatalogEntry[]> {
        this.facts.set(args.packId, clone(args.facts));
        return clone(args.facts);
    }

    async listScenarios(args: {
        packId: string;
        scopeKey: string | null;
        scopeStep: string | null;
    }): Promise<EngineScenario[]> {
        const rows: EngineScenario[] = [];
        for (const scenario of this.scenarios.get(args.packId) ?? []) {
            if (args.scopeKey && scenario.scopeKey !== args.scopeKey) {
                continue;
            }
            if (args.scopeStep && scenario.scopeStep !== args.scopeStep) {
                continue;
            }
            rows.push(clone(scenario));
        }
        return rows;
    }

    async replaceScenarios(args: {
        packId: string;
        scenarios: EngineScenario[];
    }): Promise<EngineScenario[]> {
        this.scenarios.set(args.packId, clone(args.scenarios));
        return clone(args.scenarios);
    }

    async createRun(args: { run: EngineRun }): Promise<EngineRun> {
        this.runs.set(args.run.id, clone(args.run));
        return clone(args.run);
    }

    async saveRun(args: { run: EngineRun }): Promise<EngineRun> {
        this.runs.set(args.run.id, clone(args.run));
        return clone(args.run);
    }

    async findRun(args: { runId: string }): Promise<EngineRun | null> {
        const run = this.runs.get(args.runId);
        return run ? clone(run) : null;
    }

    async listRuns(args: RunListArgs): Promise<PageResult<EngineRun>> {
        const rows: EngineRun[] = [];
        for (const run of this.runs.values()) {
            if (args.packCode && run.packCode !== args.packCode) {
                continue;
            }
            if (args.scopeKey && run.scopeKey !== args.scopeKey) {
                continue;
            }
            if (args.scopeStep && run.scopeStep !== args.scopeStep) {
                continue;
            }
            if (args.userId && run.userId !== args.userId) {
                continue;
            }
            if (args.status && run.status !== args.status) {
                continue;
            }
            rows.push(clone(run));
        }
        rows.sort(function compareRuns(left, right) {
            return compareValues(
                runSortValue(left, args.sortBy),
                runSortValue(right, args.sortBy),
                args.sortOrder,
            );
        });
        return page(rows, args.skip, args.take);
    }

    async findLatestRun(args: {
        userId: string;
        scopeKey: string;
        scopeStep: string | null;
    }): Promise<EngineRun | null> {
        let latest: EngineRun | null = null;
        for (const run of this.runs.values()) {
            if (run.userId !== args.userId || run.scopeKey !== args.scopeKey) {
                continue;
            }
            if (args.scopeStep && run.scopeStep !== args.scopeStep) {
                continue;
            }
            if (!latest || run.createdAt > latest.createdAt) {
                latest = run;
            }
        }
        return latest ? clone(latest) : null;
    }

    async listLatestRunsByScope(args: {
        userId: string;
        scopeKey: string;
    }): Promise<EngineRun[]> {
        const latestByStep = new Map<string, EngineRun>();
        for (const run of this.runs.values()) {
            if (run.userId !== args.userId || run.scopeKey !== args.scopeKey) {
                continue;
            }
            const current = latestByStep.get(run.scopeStep);
            if (!current || run.createdAt > current.createdAt) {
                latestByStep.set(run.scopeStep, run);
            }
        }
        const rows: EngineRun[] = [];
        for (const run of latestByStep.values()) {
            rows.push(clone(run));
        }
        return rows;
    }
}

function createMemoryRuleEnginePersistenceAdapter(): RuleEnginePersistenceAdapter {
    return new MemoryRuleEnginePersistenceAdapter();
}

function packMatchesSearch(pack: EnginePack, search: string): boolean {
    return pack.code.includes(search) || pack.displayName.includes(search);
}

function packSortValue(
    pack: EnginePack,
    sortBy: PackListArgs['sortBy'],
): string | number {
    if (sortBy === 'displayName') {
        return pack.displayName;
    }
    if (sortBy === 'status') {
        return pack.status;
    }
    if (sortBy === 'version') {
        return pack.version;
    }
    return pack.code;
}

function ruleSortValue(
    rule: EngineRule,
    sortBy: RuleListArgs['sortBy'],
): string | number {
    if (sortBy === 'priority') {
        return rule.priority;
    }
    if (sortBy === 'type') {
        return rule.type;
    }
    if (sortBy === 'scopeStep') {
        return rule.scopeStep;
    }
    return rule.name;
}

function runSortValue(
    run: EngineRun,
    sortBy: RunListArgs['sortBy'],
): string {
    if (sortBy === 'scopeKey') {
        return run.scopeKey;
    }
    if (sortBy === 'scopeStep') {
        return run.scopeStep;
    }
    if (sortBy === 'status') {
        return run.status;
    }
    return run.createdAt;
}

function compareValues(
    left: string | number,
    right: string | number,
    sortOrder: 'ASC' | 'DESC',
): number {
    if (left === right) {
        return 0;
    }
    const direction = sortOrder === 'DESC' ? -1 : 1;
    return left < right ? -1 * direction : 1 * direction;
}

function page<T>(rows: T[], skip: number, take: number): PageResult<T> {
    return {
        rows: rows.slice(skip, skip + take),
        total: rows.length,
    };
}

function clone<T>(value: T): T {
    return JSON.parse(JSON.stringify(value)) as T;
}

export {
    MemoryRuleEnginePersistenceAdapter,
    createMemoryRuleEnginePersistenceAdapter,
};
