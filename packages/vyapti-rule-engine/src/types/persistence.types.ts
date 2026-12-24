import type {
    EnginePack,
    EngineRule,
    EngineRun,
    EngineScenario,
    FactCatalogEntry,
    SortOrder,
} from './engine.types.js';

type PageResult<T> = {
    rows: T[];
    total: number;
};

type PackListArgs = {
    search: string | null;
    status: EnginePack['status'] | null;
    skip: number;
    take: number;
    sortBy: 'code' | 'displayName' | 'status' | 'version';
    sortOrder: SortOrder;
};

type RuleListArgs = {
    packId: string;
    scopeKey: string | null;
    scopeStep: string | null;
    type: EngineRule['type'] | null;
    search: string | null;
    skip: number;
    take: number;
    sortBy: 'name' | 'priority' | 'type' | 'scopeStep';
    sortOrder: SortOrder;
};

type RunListArgs = {
    packCode: string | null;
    scopeKey: string | null;
    scopeStep: string | null;
    userId: string | null;
    status: EngineRun['status'] | null;
    skip: number;
    take: number;
    sortBy: 'createdAt' | 'scopeKey' | 'scopeStep' | 'status';
    sortOrder: SortOrder;
};

type RuleEnginePersistenceAdapter = {
    listPacks(args: PackListArgs): Promise<PageResult<EnginePack>>;
    findPack(args: { packCode: string }): Promise<EnginePack | null>;
    findActivePackByScope(args: { scopeKey: string }): Promise<EnginePack | null>;
    createPack(args: { pack: EnginePack }): Promise<EnginePack>;
    savePack(args: { pack: EnginePack }): Promise<EnginePack>;
    listRules(args: RuleListArgs): Promise<PageResult<EngineRule>>;
    listActiveRules(args: {
        packId: string;
        scopeKey: string;
        scopeStep: string;
    }): Promise<EngineRule[]>;
    listPackRules(args: { packId: string }): Promise<EngineRule[]>;
    findRule(args: { ruleId: string }): Promise<EngineRule | null>;
    createRule(args: { rule: EngineRule }): Promise<EngineRule>;
    saveRule(args: { rule: EngineRule }): Promise<EngineRule>;
    listFacts(args: { packId: string }): Promise<FactCatalogEntry[]>;
    replaceFacts(args: {
        packId: string;
        facts: FactCatalogEntry[];
    }): Promise<FactCatalogEntry[]>;
    listScenarios(args: {
        packId: string;
        scopeKey: string | null;
        scopeStep: string | null;
    }): Promise<EngineScenario[]>;
    replaceScenarios(args: {
        packId: string;
        scenarios: EngineScenario[];
    }): Promise<EngineScenario[]>;
    createRun(args: { run: EngineRun }): Promise<EngineRun>;
    saveRun(args: { run: EngineRun }): Promise<EngineRun>;
    findRun(args: { runId: string }): Promise<EngineRun | null>;
    listRuns(args: RunListArgs): Promise<PageResult<EngineRun>>;
    findLatestRun(args: {
        userId: string;
        scopeKey: string;
        scopeStep: string | null;
    }): Promise<EngineRun | null>;
    listLatestRunsByScope(args: {
        userId: string;
        scopeKey: string;
    }): Promise<EngineRun[]>;
};

export type {
    PackListArgs,
    PageResult,
    RuleEnginePersistenceAdapter,
    RuleListArgs,
    RunListArgs,
};
