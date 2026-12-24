import { randomUUID } from 'node:crypto';
import { getEntityWithName } from '@vyapti/core';
import type { DataSource } from 'typeorm';
import { CONFIGURATION_CODE } from './counselling_slots.js';
import {
    createRow,
    loadRows,
    nowText,
    readId,
    readText,
    updateRow,
    type Row,
} from './rows.js';

const PATHWAY_CODE = 'skill-pathway';

function newEngineId(): string {
    return randomUUID().replace(/-/g, '').slice(0, 32);
}

async function findEngineConfiguration(args: {
    dataSource: DataSource;
    code: string;
}): Promise<Row | undefined> {
    const rows = await loadRows(args.dataSource, 'decision_engine_configuration');

    for (const row of rows) {
        if (readText(row, 'code') === args.code) {
            return row;
        }
    }

    return undefined;
}

async function upsertEngineConfiguration(args: {
    dataSource: DataSource;
    code: string;
    kind: string;
    title: string;
    solverSettings: Row;
}): Promise<Row> {
    const existing = await findEngineConfiguration({
        dataSource: args.dataSource,
        code: args.code,
    });
    const now = nowText();

    if (existing) {
        const id = readId(existing, 'decision_engine_configuration_id');
        await updateRow(
            args.dataSource,
            'decision_engine_configuration',
            id,
            {
                kind: args.kind,
                title: args.title,
                enabled: true,
                solver_settings: args.solverSettings,
                updated_at: now,
            },
        );
        existing.kind = args.kind;
        existing.title = args.title;
        existing.enabled = true;
        existing.solver_settings = args.solverSettings;
        existing.updated_at = now;
        return existing;
    }

    return createRow(args.dataSource, 'decision_engine_configuration', {
        configuration_id: newEngineId(),
        code: args.code,
        kind: args.kind,
        title: args.title,
        enabled: true,
        solver_settings: args.solverSettings,
        created_at: now,
        updated_at: now,
    });
}

async function replaceConstraints(args: {
    dataSource: DataSource;
    configurationId: string;
    constraints: Row[];
}): Promise<void> {
    const model = getEntityWithName(
        'decision_engine_constraint',
        args.dataSource,
    );
    const rows = await loadRows(args.dataSource, 'decision_engine_constraint');

    for (const row of rows) {
        if (readText(row, 'configuration_id') !== args.configurationId) {
            continue;
        }

        await model.deleteByPk(readId(row, 'decision_engine_constraint_id'));
    }

    const now = nowText();

    for (const constraint of args.constraints) {
        await createRow(args.dataSource, 'decision_engine_constraint', {
            constraint_id: newEngineId(),
            configuration_id: args.configurationId,
            kind: readText(constraint, 'kind'),
            parameters: constraint.parameters ?? {},
            hardness: readText(constraint, 'hardness') || 'hard',
            enabled: constraint.enabled !== false,
            created_at: now,
            updated_at: now,
        });
    }
}

async function replaceCapacities(args: {
    dataSource: DataSource;
    configurationId: string;
    capacities: Row[];
}): Promise<void> {
    const model = getEntityWithName(
        'decision_engine_capacity',
        args.dataSource,
    );
    const rows = await loadRows(args.dataSource, 'decision_engine_capacity');

    for (const row of rows) {
        if (readText(row, 'configuration_id') !== args.configurationId) {
            continue;
        }

        await model.deleteByPk(readId(row, 'decision_engine_capacity_id'));
    }

    const now = nowText();

    for (const capacity of args.capacities) {
        await createRow(args.dataSource, 'decision_engine_capacity', {
            capacity_id: newEngineId(),
            configuration_id: args.configurationId,
            capacity_slot: readText(capacity, 'capacity_slot'),
            capacity: readId(capacity, 'capacity'),
            created_at: now,
            updated_at: now,
        });
    }
}

async function upsertDataset(args: {
    dataSource: DataSource;
    configurationId: string;
    code: string;
    title: string;
    payload: Row;
    expectedResult: Row;
}): Promise<void> {
    const rows = await loadRows(args.dataSource, 'decision_engine_dataset');
    const now = nowText();

    for (const row of rows) {
        if (
            readText(row, 'configuration_id') === args.configurationId &&
            readText(row, 'code') === args.code
        ) {
            await updateRow(
                args.dataSource,
                'decision_engine_dataset',
                readId(row, 'decision_engine_dataset_id'),
                {
                    title: args.title,
                    payload: args.payload,
                    expected_result: args.expectedResult,
                    updated_at: now,
                },
            );
            return;
        }
    }

    await createRow(args.dataSource, 'decision_engine_dataset', {
        dataset_id: newEngineId(),
        configuration_id: args.configurationId,
        code: args.code,
        title: args.title,
        payload: args.payload,
        expected_result: args.expectedResult,
        created_at: now,
        updated_at: now,
    });
}

async function loadConstraints(args: {
    dataSource: DataSource;
    configurationId: string;
}): Promise<Row[]> {
    const rows = await loadRows(args.dataSource, 'decision_engine_constraint');
    const matched: Row[] = [];

    for (const row of rows) {
        if (readText(row, 'configuration_id') === args.configurationId) {
            matched.push({
                kind: readText(row, 'kind'),
                parameters: row.parameters ?? {},
                hardness: readText(row, 'hardness') || 'hard',
                enabled: row.enabled !== false,
            });
        }
    }

    return matched;
}

async function loadCapacities(args: {
    dataSource: DataSource;
    configurationId: string;
}): Promise<Row[]> {
    const rows = await loadRows(args.dataSource, 'decision_engine_capacity');
    const matched: Row[] = [];

    for (const row of rows) {
        if (readText(row, 'configuration_id') === args.configurationId) {
            matched.push({
                capacity_slot: readText(row, 'capacity_slot'),
                capacity: readId(row, 'capacity'),
            });
        }
    }

    return matched;
}

function solverSettingsOf(row: Row | undefined): Row {
    const raw = row?.solver_settings;

    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
        return raw as Row;
    }

    if (typeof raw === 'string' && raw.trim().startsWith('{')) {
        try {
            return JSON.parse(raw) as Row;
        } catch {
            return {};
        }
    }

    return {};
}

async function seedCounsellingDatasets(args: {
    dataSource: DataSource;
    configurationId: string;
    valueOrder: string[];
}): Promise<void> {
    await upsertDataset({
        dataSource: args.dataSource,
        configurationId: args.configurationId,
        code: 'csp-counselling-open-week',
        title: 'Open counselling week',
        payload: {
            configurationCode: CONFIGURATION_CODE,
            variables: [
                {
                    id: 'CNS-1001',
                    label: 'Sneha Waghmare',
                    owner: 'K. Lakshmi',
                    allowedValues: ['Fri 4:00 PM'],
                    predecessor: null,
                },
                {
                    id: 'CNS-1002',
                    label: 'Sunil Waghmore',
                    owner: 'K. Lakshmi',
                    allowedValues: ['Thu 4:00 PM', 'Fri 4:00 PM'],
                    predecessor: null,
                },
            ],
            valueOrder: args.valueOrder,
            resources: {
                ownerLimitPerValue: 1,
                capacityByValue: {
                    'Thu 4:00 PM': 1,
                    'Fri 4:00 PM': 1,
                },
            },
            hardRules: [],
        },
        expectedResult: {
            feasible: true,
            assignment: {
                'CNS-1001': 'Fri 4:00 PM',
                'CNS-1002': 'Thu 4:00 PM',
            },
        },
    });
    await upsertDataset({
        dataSource: args.dataSource,
        configurationId: args.configurationId,
        code: 'csp-counselling-manual-block',
        title: 'Manual Thursday block',
        payload: {
            configurationCode: CONFIGURATION_CODE,
            variables: [
                {
                    id: 'CNS-1001',
                    label: 'Sneha Waghmare',
                    owner: 'K. Lakshmi',
                    allowedValues: ['Fri 4:00 PM'],
                    predecessor: null,
                },
                {
                    id: 'CNS-1002',
                    label: 'Sunil Waghmore',
                    owner: 'K. Lakshmi',
                    allowedValues: ['Thu 4:00 PM', 'Fri 4:00 PM'],
                    predecessor: null,
                },
            ],
            valueOrder: args.valueOrder,
            resources: {
                ownerLimitPerValue: 1,
                capacityByValue: {
                    'Thu 4:00 PM': 0,
                    'Fri 4:00 PM': 1,
                },
            },
            hardRules: [],
        },
        expectedResult: {
            feasible: false,
        },
    });
}

async function ensurePathwayEngine(dataSource: DataSource): Promise<Row> {
    return upsertEngineConfiguration({
        dataSource,
        code: PATHWAY_CODE,
        kind: 'search',
        title: 'Skill pathway',
        solverSettings: {
            valueOrder: [],
            ownerLimitPerValue: 1,
            heuristicMode: 'levelClimb',
            compare: true,
            algorithm: 'astar',
        },
    });
}

function configurationIdOf(row: Row): string {
    return readText(row, 'configuration_id');
}

export {
    PATHWAY_CODE,
    configurationIdOf,
    ensurePathwayEngine,
    findEngineConfiguration,
    loadCapacities,
    loadConstraints,
    replaceCapacities,
    replaceConstraints,
    seedCounsellingDatasets,
    solverSettingsOf,
    upsertEngineConfiguration,
};
