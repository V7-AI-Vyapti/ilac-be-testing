import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    assembleScheduleConfig,
    ensureScheduleConfig,
} from './read_counselling_schedule_config.js';
import {
    configurationIdOf,
    replaceCapacities,
    replaceConstraints,
    seedCounsellingDatasets,
    upsertEngineConfiguration,
} from './counselling_engine.js';
import {
    CONFIGURATION_CODE,
    DEFAULT_SLOT_MAP,
    asObjectList,
    asStringList,
    defaultValueOrder,
} from './counselling_slots.js';
import {
    RECORDS_RETURN,
    readId,
    readText,
    requireDataSource,
    updateRow,
    type Row,
} from './rows.js';

const saveCounsellingScheduleConfigDefinition: FunctionDefinition = {
    function_name: 'save_counselling_schedule_config',
    function_description:
        'Save the predefined counselling CSP slots, capacities, and constraints.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'week_start',
            attribute_data_type: 'string',
            order: 2,
        },
        { attribute_name: 'week_end', attribute_data_type: 'string', order: 3 },
        {
            attribute_name: 'value_order',
            attribute_data_type: 'object[]',
            order: 4,
        },
        {
            attribute_name: 'owner_limit_per_value',
            attribute_data_type: 'number',
            order: 5,
        },
        {
            attribute_name: 'default_capacity',
            attribute_data_type: 'number',
            order: 6,
        },
        {
            attribute_name: 'capacities',
            attribute_data_type: 'object[]',
            order: 7,
        },
        {
            attribute_name: 'constraints',
            attribute_data_type: 'object[]',
            order: 8,
        },
        { attribute_name: 'enabled', attribute_data_type: 'boolean', order: 9 },
        { attribute_name: 'title', attribute_data_type: 'string', order: 10 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function save_counselling_schedule_config(args: {
    dataSource: unknown;
    week_start: unknown;
    week_end: unknown;
    value_order: unknown;
    owner_limit_per_value: unknown;
    default_capacity: unknown;
    capacities: unknown;
    constraints: unknown;
    enabled: unknown;
    title: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const config = await ensureScheduleConfig(dataSource);
    const valueOrder = asStringList(args.value_order);
    const order = valueOrder.length > 0 ? valueOrder : defaultValueOrder();
    const ownerLimit =
        readId(
            { owner_limit_per_value: args.owner_limit_per_value },
            'owner_limit_per_value',
        ) || 1;
    const defaultCapacity =
        readId({ default_capacity: args.default_capacity }, 'default_capacity') ||
        1;

    await updateRow(
        dataSource,
        'counselling_schedule_config',
        readId(config, 'counselling_schedule_config_id'),
        {
            configuration_code: CONFIGURATION_CODE,
            week_start:
                readText({ week_start: args.week_start }, 'week_start') ||
                readText(config, 'week_start'),
            week_end:
                readText({ week_end: args.week_end }, 'week_end') ||
                readText(config, 'week_end'),
            default_capacity: defaultCapacity,
            owner_limit_per_value: ownerLimit,
            value_order: JSON.stringify(order),
            slot_map: JSON.stringify(DEFAULT_SLOT_MAP),
        },
    );

    const engine = await upsertEngineConfiguration({
        dataSource,
        code: CONFIGURATION_CODE,
        kind: 'csp',
        title:
            readText({ title: args.title }, 'title') ||
            'Counselling session schedule',
        solverSettings: {
            valueOrder: order,
            ownerLimitPerValue: ownerLimit,
            heuristicMode: 'explicit',
            compare: false,
            algorithm: 'astar',
        },
    });
    const configurationId = configurationIdOf(engine);

    await replaceCapacities({
        dataSource,
        configurationId,
        capacities: asObjectList(args.capacities),
    });
    await replaceConstraints({
        dataSource,
        configurationId,
        constraints: asObjectList(args.constraints),
    });
    await seedCounsellingDatasets({
        dataSource,
        configurationId,
        valueOrder: order,
    });

    return [await assembleScheduleConfig(dataSource)];
}

export {
    save_counselling_schedule_config,
    saveCounsellingScheduleConfigDefinition,
};
