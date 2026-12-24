import {
    defaultEngineConfigurationSettings,
    type EngineCapacity,
    type EngineConfiguration,
    type EngineConfigurationSettings,
    type EngineConstraint,
    type EngineDataset,
    type EngineRun,
} from '@vyapti/decision-engines';
import {
    readBoolean,
    readJson,
    readNullableString,
    readNumber,
    readString,
} from './read-record.util';

function mapEngineConfigurationRecord(row: unknown): EngineConfiguration {
    return {
        id: readString(row, 'configuration_id'),
        code: readString(row, 'code'),
        kind: readString(row, 'kind') as EngineConfiguration['kind'],
        title: readString(row, 'title'),
        enabled: readBoolean(row, 'enabled'),
        solverSettings: defaultEngineConfigurationSettings(
            readString(row, 'kind') as EngineConfiguration['kind'],
            readJson(
                row,
                'solver_settings',
            ) as Partial<EngineConfigurationSettings>,
        ),
        createdAt: readString(row, 'created_at'),
        updatedAt: readString(row, 'updated_at'),
    };
}

function mapConstraintRecord(row: unknown): EngineConstraint {
    return {
        id: readString(row, 'constraint_id'),
        configurationId: readString(row, 'configuration_id'),
        kind: readString(row, 'kind') as EngineConstraint['kind'],
        parameters: readJson(row, 'parameters') as Record<string, unknown>,
        hardness: readString(row, 'hardness') as EngineConstraint['hardness'],
        enabled: readBoolean(row, 'enabled'),
        createdAt: readString(row, 'created_at'),
        updatedAt: readString(row, 'updated_at'),
    };
}

function mapCapacityRecord(row: unknown): EngineCapacity {
    return {
        id: readString(row, 'capacity_id'),
        configurationId: readString(row, 'configuration_id'),
        capacitySlot: readString(row, 'capacity_slot'),
        capacity: readNumber(row, 'capacity'),
        createdAt: readString(row, 'created_at'),
        updatedAt: readString(row, 'updated_at'),
    };
}

function mapDatasetRecord(row: unknown): EngineDataset {
    return {
        id: readString(row, 'dataset_id'),
        configurationId: readString(row, 'configuration_id'),
        code: readString(row, 'code'),
        title: readString(row, 'title'),
        payload: readJson(row, 'payload') as Record<string, unknown>,
        expectedResult: readJson(row, 'expected_result') as Record<
            string,
            unknown
        >,
        createdAt: readString(row, 'created_at'),
        updatedAt: readString(row, 'updated_at'),
    };
}

function mapRunRecord(row: unknown): EngineRun {
    const payload = readJson(row, 'payload') as Record<string, unknown>;
    return {
        id: readString(row, 'run_id'),
        configurationId: readString(row, 'configuration_id'),
        configurationCode: readString(row, 'configuration_code'),
        datasetId: readNullableString(row, 'dataset_id'),
        source: readString(row, 'source') as EngineRun['source'],
        userId: readString(row, 'user_id'),
        kind: readString(row, 'kind') as EngineRun['kind'],
        inputSnapshot: asRecord(payload.inputSnapshot),
        result: payload.result ? asRecord(payload.result) : null,
        explanationTrace: payload.explanationTrace ?? [],
        runStatus: readString(row, 'run_status') as EngineRun['runStatus'],
        confirmedBy: readOptionalString(payload.confirmedBy),
        confirmedAt: readOptionalString(payload.confirmedAt),
        rejectedBy: readOptionalString(payload.rejectedBy),
        rejectedAt: readOptionalString(payload.rejectedAt),
        rejectReason: readOptionalString(payload.rejectReason),
        createdAt: readString(row, 'created_at'),
        updatedAt: readString(row, 'updated_at'),
    };
}

function asRecord(value: unknown): Record<string, unknown> {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
        return {};
    }
    return value as Record<string, unknown>;
}

function readOptionalString(value: unknown): string | null {
    if (typeof value !== 'string' || value.length === 0) {
        return null;
    }
    return value;
}

export {
    mapCapacityRecord,
    mapConstraintRecord,
    mapDatasetRecord,
    mapEngineConfigurationRecord,
    mapRunRecord,
};
