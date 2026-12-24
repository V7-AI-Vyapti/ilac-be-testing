import { ILike } from 'typeorm';
import type {
    ConfigurationListArgs,
    DecisionEnginePersistenceAdapter,
    EngineCapacity,
    EngineConfiguration,
    EngineConstraint,
    EngineDataset,
    EngineRun,
    PageResult,
    RunListArgs,
} from '@vyapti/decision-engines';
import { DecisionEngineCapacity } from '../entities/decision-engine-capacity.entity';
import { DecisionEngineConfiguration } from '../entities/decision-engine-configuration.entity';
import { DecisionEngineConstraint } from '../entities/decision-engine-constraint.entity';
import { DecisionEngineDataset } from '../entities/decision-engine-dataset.entity';
import { DecisionEngineRun } from '../entities/decision-engine-run.entity';
import {
    DecisionEngineCapacityWriteSchema,
    DecisionEngineConfigurationWriteSchema,
    DecisionEngineConstraintWriteSchema,
    DecisionEngineDatasetWriteSchema,
    DecisionEngineRunWriteSchema,
} from '../schema/decision-engine-write.schema';
import {
    mapCapacityRecord,
    mapConstraintRecord,
    mapDatasetRecord,
    mapEngineConfigurationRecord,
    mapRunRecord,
} from '../utils/map-engine-record.util';
import { readPrimaryKey } from '../utils/read-record.util';

const CONFIGURATION_SORT_COLUMNS = {
    code: 'code',
    title: 'title',
    kind: 'kind',
} as const;

const RUN_SORT_COLUMNS = {
    createdAt: 'created_at',
    configurationCode: 'configuration_code',
    runStatus: 'run_status',
} as const;

class GeneratedDecisionEnginePersistenceAdapter
    implements DecisionEnginePersistenceAdapter
{
    async listEngineConfigurations(
        args: ConfigurationListArgs,
    ): Promise<PageResult<EngineConfiguration>> {
        const where = engineConfigurationListWhere(args);
        const [rows, total] = await Promise.all([
            DecisionEngineConfiguration.filter(where, {
                skip: args.skip,
                take: args.take,
                order: {
                    [CONFIGURATION_SORT_COLUMNS[args.sortBy]]: args.sortOrder,
                },
            }),
            DecisionEngineConfiguration.countOf(where),
        ]);
        return { rows: mapEngineConfigurations(rows), total };
    }

    async findEngineConfiguration(args: {
        configurationCode: string;
    }): Promise<EngineConfiguration | null> {
        const row = await DecisionEngineConfiguration.one({
            code: args.configurationCode,
        });
        return row ? mapEngineConfigurationRecord(row) : null;
    }

    async createEngineConfiguration(args: {
        engineConfiguration: EngineConfiguration;
    }): Promise<EngineConfiguration> {
        const payload = DecisionEngineConfigurationWriteSchema.parse(
            toEngineConfigurationRow(args.engineConfiguration),
        );
        await DecisionEngineConfiguration.createOne(payload);
        const created = await this.findEngineConfiguration({
            configurationCode: args.engineConfiguration.code,
        });
        if (!created) {
            throw new Error('Engine configuration was not created');
        }
        return created;
    }

    async saveEngineConfiguration(args: {
        engineConfiguration: EngineConfiguration;
    }): Promise<EngineConfiguration> {
        const existing = await DecisionEngineConfiguration.one({
            configuration_id: args.engineConfiguration.id,
        });
        if (!existing) {
            throw new Error('Engine configuration was not found');
        }
        const payload = DecisionEngineConfigurationWriteSchema.parse(
            toEngineConfigurationRow(args.engineConfiguration),
        );
        await DecisionEngineConfiguration.updateByPk(
            readPrimaryKey(existing, 'decision_engine_configuration_id'),
            payload,
        );
        const saved = await this.findEngineConfiguration({
            configurationCode: args.engineConfiguration.code,
        });
        if (!saved) {
            throw new Error('Engine configuration was not saved');
        }
        return saved;
    }

    async listConstraints(args: {
        configurationId: string;
    }): Promise<EngineConstraint[]> {
        const rows = await DecisionEngineConstraint.filter({
            configuration_id: args.configurationId,
        });
        return mapConstraints(rows);
    }

    async findConstraint(args: {
        constraintId: string;
    }): Promise<EngineConstraint | null> {
        const row = await DecisionEngineConstraint.one({
            constraint_id: args.constraintId,
        });
        return row ? mapConstraintRecord(row) : null;
    }

    async createConstraint(args: {
        constraint: EngineConstraint;
    }): Promise<EngineConstraint> {
        const payload = DecisionEngineConstraintWriteSchema.parse(
            toConstraintRow(args.constraint),
        );
        await DecisionEngineConstraint.createOne(payload);
        const created = await this.findConstraint({
            constraintId: args.constraint.id,
        });
        if (!created) {
            throw new Error('Constraint was not created');
        }
        return created;
    }

    async saveConstraint(args: {
        constraint: EngineConstraint;
    }): Promise<EngineConstraint> {
        const existing = await DecisionEngineConstraint.one({
            constraint_id: args.constraint.id,
        });
        if (!existing) {
            throw new Error('Constraint was not found');
        }
        const payload = DecisionEngineConstraintWriteSchema.parse(
            toConstraintRow(args.constraint),
        );
        await DecisionEngineConstraint.updateByPk(
            readPrimaryKey(existing, 'decision_engine_constraint_id'),
            payload,
        );
        const saved = await this.findConstraint({
            constraintId: args.constraint.id,
        });
        if (!saved) {
            throw new Error('Constraint was not saved');
        }
        return saved;
    }

    async listCapacities(args: {
        configurationId: string;
    }): Promise<EngineCapacity[]> {
        const rows = await DecisionEngineCapacity.filter({
            configuration_id: args.configurationId,
        });
        return mapCapacities(rows);
    }

    async findCapacity(args: {
        configurationId: string;
        capacitySlot: string;
    }): Promise<EngineCapacity | null> {
        const row = await DecisionEngineCapacity.one({
            configuration_id: args.configurationId,
            capacity_slot: args.capacitySlot,
        });
        return row ? mapCapacityRecord(row) : null;
    }

    async createCapacity(args: {
        capacity: EngineCapacity;
    }): Promise<EngineCapacity> {
        const payload = DecisionEngineCapacityWriteSchema.parse(
            toCapacityRow(args.capacity),
        );
        await DecisionEngineCapacity.createOne(payload);
        const created = await this.findCapacity({
            configurationId: args.capacity.configurationId,
            capacitySlot: args.capacity.capacitySlot,
        });
        if (!created) {
            throw new Error('Capacity was not created');
        }
        return created;
    }

    async saveCapacity(args: {
        capacity: EngineCapacity;
    }): Promise<EngineCapacity> {
        const existing = await DecisionEngineCapacity.one({
            capacity_id: args.capacity.id,
        });
        if (!existing) {
            throw new Error('Capacity was not found');
        }
        const payload = DecisionEngineCapacityWriteSchema.parse(
            toCapacityRow(args.capacity),
        );
        await DecisionEngineCapacity.updateByPk(
            readPrimaryKey(existing, 'decision_engine_capacity_id'),
            payload,
        );
        const saved = await this.findCapacity({
            configurationId: args.capacity.configurationId,
            capacitySlot: args.capacity.capacitySlot,
        });
        if (!saved) {
            throw new Error('Capacity was not saved');
        }
        return saved;
    }

    async listDatasets(args: {
        configurationId: string;
    }): Promise<EngineDataset[]> {
        const rows = await DecisionEngineDataset.filter({
            configuration_id: args.configurationId,
        });
        return mapDatasets(rows);
    }

    async findDataset(args: {
        configurationId: string;
        datasetCode: string;
    }): Promise<EngineDataset | null> {
        const row = await DecisionEngineDataset.one({
            configuration_id: args.configurationId,
            code: args.datasetCode,
        });
        return row ? mapDatasetRecord(row) : null;
    }

    async createDataset(args: {
        dataset: EngineDataset;
    }): Promise<EngineDataset> {
        const payload = DecisionEngineDatasetWriteSchema.parse(
            toDatasetRow(args.dataset),
        );
        await DecisionEngineDataset.createOne(payload);
        const created = await this.findDataset({
            configurationId: args.dataset.configurationId,
            datasetCode: args.dataset.code,
        });
        if (!created) {
            throw new Error('Dataset was not created');
        }
        return created;
    }

    async saveDataset(args: {
        dataset: EngineDataset;
    }): Promise<EngineDataset> {
        const existing = await DecisionEngineDataset.one({
            dataset_id: args.dataset.id,
        });
        if (!existing) {
            throw new Error('Dataset was not found');
        }
        const payload = DecisionEngineDatasetWriteSchema.parse(
            toDatasetRow(args.dataset),
        );
        await DecisionEngineDataset.updateByPk(
            readPrimaryKey(existing, 'decision_engine_dataset_id'),
            payload,
        );
        const saved = await this.findDataset({
            configurationId: args.dataset.configurationId,
            datasetCode: args.dataset.code,
        });
        if (!saved) {
            throw new Error('Dataset was not saved');
        }
        return saved;
    }

    async createRun(args: { run: EngineRun }): Promise<EngineRun> {
        const payload = DecisionEngineRunWriteSchema.parse(toRunRow(args.run));
        await DecisionEngineRun.createOne(payload);
        const created = await this.findRun({ runId: args.run.id });
        if (!created) {
            throw new Error('Run was not created');
        }
        return created;
    }

    async saveRun(args: { run: EngineRun }): Promise<EngineRun> {
        const existing = await DecisionEngineRun.one({ run_id: args.run.id });
        if (!existing) {
            throw new Error('Run was not found');
        }
        const payload = DecisionEngineRunWriteSchema.parse(toRunRow(args.run));
        await DecisionEngineRun.updateByPk(
            readPrimaryKey(existing, 'decision_engine_run_id'),
            payload,
        );
        const saved = await this.findRun({ runId: args.run.id });
        if (!saved) {
            throw new Error('Run was not saved');
        }
        return saved;
    }

    async findRun(args: { runId: string }): Promise<EngineRun | null> {
        const row = await DecisionEngineRun.one({ run_id: args.runId });
        return row ? mapRunRecord(row) : null;
    }

    async listRuns(args: RunListArgs): Promise<PageResult<EngineRun>> {
        const where = runListWhere(args);
        const [rows, total] = await Promise.all([
            DecisionEngineRun.filter(where, {
                skip: args.skip,
                take: args.take,
                order: { [RUN_SORT_COLUMNS[args.sortBy]]: args.sortOrder },
            }),
            DecisionEngineRun.countOf(where),
        ]);
        return { rows: mapRuns(rows), total };
    }
}

function toEngineConfigurationRow(engineConfiguration: EngineConfiguration) {
    return {
        configuration_id: engineConfiguration.id,
        code: engineConfiguration.code,
        kind: engineConfiguration.kind,
        title: engineConfiguration.title,
        enabled: engineConfiguration.enabled,
        solver_settings: engineConfiguration.solverSettings,
        created_at: engineConfiguration.createdAt,
        updated_at: engineConfiguration.updatedAt,
    };
}

function toConstraintRow(constraint: EngineConstraint) {
    return {
        constraint_id: constraint.id,
        configuration_id: constraint.configurationId,
        kind: constraint.kind,
        parameters: constraint.parameters,
        hardness: constraint.hardness,
        enabled: constraint.enabled,
        created_at: constraint.createdAt,
        updated_at: constraint.updatedAt,
    };
}

function toCapacityRow(capacity: EngineCapacity) {
    return {
        capacity_id: capacity.id,
        configuration_id: capacity.configurationId,
        capacity_slot: capacity.capacitySlot,
        capacity: capacity.capacity,
        created_at: capacity.createdAt,
        updated_at: capacity.updatedAt,
    };
}

function toDatasetRow(dataset: EngineDataset) {
    return {
        dataset_id: dataset.id,
        configuration_id: dataset.configurationId,
        code: dataset.code,
        title: dataset.title,
        payload: dataset.payload,
        expected_result: dataset.expectedResult,
        created_at: dataset.createdAt,
        updated_at: dataset.updatedAt,
    };
}

function toRunRow(run: EngineRun) {
    return {
        run_id: run.id,
        configuration_id: run.configurationId,
        configuration_code: run.configurationCode,
        dataset_id: run.datasetId,
        source: run.source,
        user_id: run.userId,
        kind: run.kind,
        payload: {
            inputSnapshot: run.inputSnapshot,
            result: run.result,
            explanationTrace: run.explanationTrace,
            confirmedBy: run.confirmedBy,
            confirmedAt: run.confirmedAt,
            rejectedBy: run.rejectedBy,
            rejectedAt: run.rejectedAt,
            rejectReason: run.rejectReason,
        },
        run_status: run.runStatus,
        created_at: run.createdAt,
        updated_at: run.updatedAt,
    };
}

function engineConfigurationListWhere(
    args: ConfigurationListArgs,
): Record<string, unknown> | Array<Record<string, unknown>> {
    const kindWhere = args.kind ? { kind: args.kind } : {};
    if (!args.search) {
        return kindWhere;
    }
    return [
        { ...kindWhere, code: ILike(`%${args.search}%`) },
        { ...kindWhere, title: ILike(`%${args.search}%`) },
    ];
}

function runListWhere(args: RunListArgs): Record<string, unknown> {
    const where: Record<string, unknown> = {};
    if (args.configurationCode) {
        where.configuration_code = args.configurationCode;
    }
    if (args.userId) {
        where.user_id = args.userId;
    }
    if (args.runStatus) {
        where.run_status = args.runStatus;
    }
    return where;
}

function mapEngineConfigurations(rows: unknown[]): EngineConfiguration[] {
    const mapped: EngineConfiguration[] = [];
    for (const row of rows) {
        mapped.push(mapEngineConfigurationRecord(row));
    }
    return mapped;
}

function mapConstraints(rows: unknown[]): EngineConstraint[] {
    const mapped: EngineConstraint[] = [];
    for (const row of rows) {
        mapped.push(mapConstraintRecord(row));
    }
    return mapped;
}

function mapCapacities(rows: unknown[]): EngineCapacity[] {
    const mapped: EngineCapacity[] = [];
    for (const row of rows) {
        mapped.push(mapCapacityRecord(row));
    }
    return mapped;
}

function mapDatasets(rows: unknown[]): EngineDataset[] {
    const mapped: EngineDataset[] = [];
    for (const row of rows) {
        mapped.push(mapDatasetRecord(row));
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

function createGeneratedDecisionEnginePersistenceAdapter(): DecisionEnginePersistenceAdapter {
    return new GeneratedDecisionEnginePersistenceAdapter();
}

export {
    GeneratedDecisionEnginePersistenceAdapter,
    createGeneratedDecisionEnginePersistenceAdapter,
};
