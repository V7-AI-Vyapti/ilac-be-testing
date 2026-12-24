import type {
    EngineCapacity,
    EngineConfiguration,
    EngineConstraint,
    EngineDataset,
    EngineRun,
} from '../types/engine.types.js';
import type {
    ConfigurationListArgs,
    DecisionEnginePersistenceAdapter,
    PageResult,
    RunListArgs,
} from '../types/persistence.types.js';

class MemoryDecisionEnginePersistenceAdapter
    implements DecisionEnginePersistenceAdapter
{
    private readonly engineConfigurations = new Map<
        string,
        EngineConfiguration
    >();
    private readonly constraints = new Map<string, EngineConstraint>();
    private readonly capacities = new Map<string, EngineCapacity>();
    private readonly datasets = new Map<string, EngineDataset>();
    private readonly runs = new Map<string, EngineRun>();

    async listEngineConfigurations(
        args: ConfigurationListArgs,
    ): Promise<PageResult<EngineConfiguration>> {
        const rows: EngineConfiguration[] = [];
        for (const engineConfiguration of this.engineConfigurations.values()) {
            if (args.kind && engineConfiguration.kind !== args.kind) {
                continue;
            }
            if (
                args.search &&
                !engineConfigurationMatchesSearch(
                    engineConfiguration,
                    args.search,
                )
            ) {
                continue;
            }
            rows.push(clone(engineConfiguration));
        }
        rows.sort(function compareEngineConfigurations(left, right) {
            return compareValues(
                engineConfigurationSortValue(left, args.sortBy),
                engineConfigurationSortValue(right, args.sortBy),
                args.sortOrder,
            );
        });
        return page(rows, args.skip, args.take);
    }

    async findEngineConfiguration(args: {
        configurationCode: string;
    }): Promise<EngineConfiguration | null> {
        for (const engineConfiguration of this.engineConfigurations.values()) {
            if (engineConfiguration.code === args.configurationCode) {
                return clone(engineConfiguration);
            }
        }
        return null;
    }

    async createEngineConfiguration(args: {
        engineConfiguration: EngineConfiguration;
    }): Promise<EngineConfiguration> {
        this.engineConfigurations.set(
            args.engineConfiguration.id,
            clone(args.engineConfiguration),
        );
        return clone(args.engineConfiguration);
    }

    async saveEngineConfiguration(args: {
        engineConfiguration: EngineConfiguration;
    }): Promise<EngineConfiguration> {
        this.engineConfigurations.set(
            args.engineConfiguration.id,
            clone(args.engineConfiguration),
        );
        return clone(args.engineConfiguration);
    }

    async listConstraints(args: {
        configurationId: string;
    }): Promise<EngineConstraint[]> {
        const rows: EngineConstraint[] = [];
        for (const constraint of this.constraints.values()) {
            if (constraint.configurationId === args.configurationId) {
                rows.push(clone(constraint));
            }
        }
        return rows;
    }

    async findConstraint(args: {
        constraintId: string;
    }): Promise<EngineConstraint | null> {
        const constraint = this.constraints.get(args.constraintId);
        return constraint ? clone(constraint) : null;
    }

    async createConstraint(args: {
        constraint: EngineConstraint;
    }): Promise<EngineConstraint> {
        this.constraints.set(args.constraint.id, clone(args.constraint));
        return clone(args.constraint);
    }

    async saveConstraint(args: {
        constraint: EngineConstraint;
    }): Promise<EngineConstraint> {
        this.constraints.set(args.constraint.id, clone(args.constraint));
        return clone(args.constraint);
    }

    async listCapacities(args: {
        configurationId: string;
    }): Promise<EngineCapacity[]> {
        const rows: EngineCapacity[] = [];
        for (const capacity of this.capacities.values()) {
            if (capacity.configurationId === args.configurationId) {
                rows.push(clone(capacity));
            }
        }
        return rows;
    }

    async findCapacity(args: {
        configurationId: string;
        capacitySlot: string;
    }): Promise<EngineCapacity | null> {
        for (const capacity of this.capacities.values()) {
            if (
                capacity.configurationId === args.configurationId &&
                capacity.capacitySlot === args.capacitySlot
            ) {
                return clone(capacity);
            }
        }
        return null;
    }

    async createCapacity(args: {
        capacity: EngineCapacity;
    }): Promise<EngineCapacity> {
        this.capacities.set(args.capacity.id, clone(args.capacity));
        return clone(args.capacity);
    }

    async saveCapacity(args: {
        capacity: EngineCapacity;
    }): Promise<EngineCapacity> {
        this.capacities.set(args.capacity.id, clone(args.capacity));
        return clone(args.capacity);
    }

    async listDatasets(args: {
        configurationId: string;
    }): Promise<EngineDataset[]> {
        const rows: EngineDataset[] = [];
        for (const dataset of this.datasets.values()) {
            if (dataset.configurationId === args.configurationId) {
                rows.push(clone(dataset));
            }
        }
        return rows;
    }

    async findDataset(args: {
        configurationId: string;
        datasetCode: string;
    }): Promise<EngineDataset | null> {
        for (const dataset of this.datasets.values()) {
            if (
                dataset.configurationId === args.configurationId &&
                dataset.code === args.datasetCode
            ) {
                return clone(dataset);
            }
        }
        return null;
    }

    async createDataset(args: {
        dataset: EngineDataset;
    }): Promise<EngineDataset> {
        this.datasets.set(args.dataset.id, clone(args.dataset));
        return clone(args.dataset);
    }

    async saveDataset(args: { dataset: EngineDataset }): Promise<EngineDataset> {
        this.datasets.set(args.dataset.id, clone(args.dataset));
        return clone(args.dataset);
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
            if (
                args.configurationCode &&
                run.configurationCode !== args.configurationCode
            ) {
                continue;
            }
            if (args.userId && run.userId !== args.userId) {
                continue;
            }
            if (args.runStatus && run.runStatus !== args.runStatus) {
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
}

function engineConfigurationMatchesSearch(
    engineConfiguration: EngineConfiguration,
    search: string,
): boolean {
    const needle = search.toLowerCase();
    return (
        engineConfiguration.code.toLowerCase().includes(needle) ||
        engineConfiguration.title.toLowerCase().includes(needle)
    );
}

function engineConfigurationSortValue(
    engineConfiguration: EngineConfiguration,
    sortBy: ConfigurationListArgs['sortBy'],
): string {
    if (sortBy === 'title') {
        return engineConfiguration.title;
    }
    if (sortBy === 'kind') {
        return engineConfiguration.kind;
    }
    return engineConfiguration.code;
}

function runSortValue(run: EngineRun, sortBy: RunListArgs['sortBy']): string {
    if (sortBy === 'configurationCode') {
        return run.configurationCode;
    }
    if (sortBy === 'runStatus') {
        return run.runStatus;
    }
    return run.createdAt;
}

function compareValues(
    left: string,
    right: string,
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

function createMemoryDecisionEnginePersistenceAdapter(): DecisionEnginePersistenceAdapter {
    return new MemoryDecisionEnginePersistenceAdapter();
}

export {
    MemoryDecisionEnginePersistenceAdapter,
    createMemoryDecisionEnginePersistenceAdapter,
};
