import type {
    ConfigurationKind,
    EngineCapacity,
    EngineConfiguration,
    EngineConstraint,
    EngineDataset,
    EngineRun,
    RunStatus,
    SortOrder,
} from './engine.types.js';

type PageResult<T> = {
    rows: T[];
    total: number;
};

type ConfigurationListArgs = {
    search: string | null;
    kind: ConfigurationKind | null;
    skip: number;
    take: number;
    sortBy: 'code' | 'title' | 'kind';
    sortOrder: SortOrder;
};

type RunListArgs = {
    configurationCode: string | null;
    userId: string | null;
    runStatus: RunStatus | null;
    skip: number;
    take: number;
    sortBy: 'createdAt' | 'configurationCode' | 'runStatus';
    sortOrder: SortOrder;
};

type DecisionEnginePersistenceAdapter = {
    listEngineConfigurations(
        args: ConfigurationListArgs,
    ): Promise<PageResult<EngineConfiguration>>;
    findEngineConfiguration(args: {
        configurationCode: string;
    }): Promise<EngineConfiguration | null>;
    createEngineConfiguration(args: {
        engineConfiguration: EngineConfiguration;
    }): Promise<EngineConfiguration>;
    saveEngineConfiguration(args: {
        engineConfiguration: EngineConfiguration;
    }): Promise<EngineConfiguration>;
    listConstraints(args: {
        configurationId: string;
    }): Promise<EngineConstraint[]>;
    findConstraint(args: {
        constraintId: string;
    }): Promise<EngineConstraint | null>;
    createConstraint(args: {
        constraint: EngineConstraint;
    }): Promise<EngineConstraint>;
    saveConstraint(args: {
        constraint: EngineConstraint;
    }): Promise<EngineConstraint>;
    listCapacities(args: {
        configurationId: string;
    }): Promise<EngineCapacity[]>;
    findCapacity(args: {
        configurationId: string;
        capacitySlot: string;
    }): Promise<EngineCapacity | null>;
    createCapacity(args: { capacity: EngineCapacity }): Promise<EngineCapacity>;
    saveCapacity(args: { capacity: EngineCapacity }): Promise<EngineCapacity>;
    listDatasets(args: { configurationId: string }): Promise<EngineDataset[]>;
    findDataset(args: {
        configurationId: string;
        datasetCode: string;
    }): Promise<EngineDataset | null>;
    createDataset(args: { dataset: EngineDataset }): Promise<EngineDataset>;
    saveDataset(args: { dataset: EngineDataset }): Promise<EngineDataset>;
    createRun(args: { run: EngineRun }): Promise<EngineRun>;
    saveRun(args: { run: EngineRun }): Promise<EngineRun>;
    findRun(args: { runId: string }): Promise<EngineRun | null>;
    listRuns(args: RunListArgs): Promise<PageResult<EngineRun>>;
};

export type {
    ConfigurationListArgs,
    DecisionEnginePersistenceAdapter,
    PageResult,
    RunListArgs,
};
