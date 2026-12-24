import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    configurationIdOf,
    findEngineConfiguration,
    loadCapacities,
    loadConstraints,
    seedCounsellingDatasets,
    solverSettingsOf,
    upsertEngineConfiguration,
} from './counselling_engine.js';
import {
    CONFIGURATION_CODE,
    DEFAULT_SLOT_MAP,
    defaultValueOrder,
    loadScheduleConfigRow,
    slotMapFromConfig,
    valueOrderOf,
    weekEndOf,
    weekStartOf,
} from './counselling_slots.js';
import {
    RECORDS_RETURN,
    createRow,
    readId,
    readText,
    requireDataSource,
    type Row,
} from './rows.js';

const readCounsellingScheduleConfigDefinition: FunctionDefinition = {
    function_name: 'read_counselling_schedule_config',
    function_description:
        'Read the predefined counselling CSP slots, capacities, and constraints.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function ensureScheduleConfig(
    dataSource: ReturnType<typeof requireDataSource>,
): Promise<Row> {
    const existing = await loadScheduleConfigRow(dataSource);

    if (existing) {
        return existing;
    }

    return createRow(dataSource, 'counselling_schedule_config', {
        configuration_code: CONFIGURATION_CODE,
        week_start: weekStartOf(undefined),
        week_end: weekEndOf(undefined),
        default_capacity: 1,
        owner_limit_per_value: 1,
        value_order: JSON.stringify(defaultValueOrder()),
        slot_map: JSON.stringify(DEFAULT_SLOT_MAP),
    });
}

async function assembleScheduleConfig(
    dataSource: ReturnType<typeof requireDataSource>,
): Promise<Row> {
    const config = await ensureScheduleConfig(dataSource);
    const valueOrder = valueOrderOf(config);
    let engine = await findEngineConfiguration({
        dataSource,
        code: CONFIGURATION_CODE,
    });

    if (!engine) {
        engine = await upsertEngineConfiguration({
            dataSource,
            code: CONFIGURATION_CODE,
            kind: 'csp',
            title: 'Counselling session schedule',
            solverSettings: {
                valueOrder,
                ownerLimitPerValue:
                    readId(config, 'owner_limit_per_value') || 1,
                heuristicMode: 'explicit',
                compare: false,
                algorithm: 'astar',
            },
        });
        await seedCounsellingDatasets({
            dataSource,
            configurationId: configurationIdOf(engine),
            valueOrder,
        });
    }

    const configurationId = configurationIdOf(engine);
    const settings = solverSettingsOf(engine);

    return {
        configuration_code: CONFIGURATION_CODE,
        kind: 'csp',
        title: readText(engine, 'title') || 'Counselling session schedule',
        enabled: engine.enabled !== false,
        week_start: weekStartOf(config),
        week_end: weekEndOf(config),
        value_order: valueOrder,
        owner_limit_per_value:
            readId(settings, 'ownerLimitPerValue') ||
            readId(config, 'owner_limit_per_value') ||
            1,
        default_capacity: readId(config, 'default_capacity') || 1,
        capacities: await loadCapacities({ dataSource, configurationId }),
        constraints: await loadConstraints({ dataSource, configurationId }),
        slot_map: slotMapFromConfig(config),
    };
}

async function read_counselling_schedule_config(args: {
    dataSource: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    return [await assembleScheduleConfig(dataSource)];
}

export {
    assembleScheduleConfig,
    ensureScheduleConfig,
    read_counselling_schedule_config,
    readCounsellingScheduleConfigDefinition,
};
