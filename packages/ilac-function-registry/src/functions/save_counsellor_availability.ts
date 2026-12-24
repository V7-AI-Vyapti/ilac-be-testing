import type { FunctionDefinition } from '@vyapti/core/function-library';
import { COUNSELLOR_DISTRICT } from './counselling_case.js';
import {
    asStringList,
    counsellorAvailabilityView,
    loadCounsellorAvailability,
    loadScheduleConfigRow,
    signedInCounsellorName,
    slotById,
    slotMapFromConfig,
    valueOrderOf,
} from './counselling_slots.js';
import {
    RECORDS_RETURN,
    createRow,
    readId,
    readText,
    requireDataSource,
    updateRow,
    type Row,
} from './rows.js';

const saveCounsellorAvailabilityDefinition: FunctionDefinition = {
    function_name: 'save_counsellor_availability',
    function_description:
        'Save the weekly counselling slots and date exceptions for a counsellor.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'weekly_slots',
            attribute_data_type: 'object[]',
            order: 2,
        },
        {
            attribute_name: 'unavailable_dates',
            attribute_data_type: 'object[]',
            order: 3,
        },
        { attribute_name: 'modes', attribute_data_type: 'object[]', order: 4 },
        { attribute_name: 'centres', attribute_data_type: 'object[]', order: 5 },
        {
            attribute_name: 'counsellor_name',
            attribute_data_type: 'string',
            order: 6,
        },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function save_counsellor_availability(args: {
    dataSource: unknown;
    weekly_slots: unknown;
    unavailable_dates: unknown;
    modes: unknown;
    centres: unknown;
    counsellor_name: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const weeklySlots = asStringList(args.weekly_slots);
    const counsellorName =
        readText({ counsellor_name: args.counsellor_name }, 'counsellor_name') ||
        signedInCounsellorName();

    if (weeklySlots.length === 0) {
        throw new Error('weekly_slots is required');
    }

    const config = await loadScheduleConfigRow(dataSource);
    const slotMap = slotMapFromConfig(config);
    const valueOrder = valueOrderOf(config);

    for (const slotId of weeklySlots) {
        if (!valueOrder.includes(slotId) || !slotById(slotId, slotMap)) {
            throw new Error(`${slotId} is not a configured counselling slot`);
        }
    }

    const payload = {
        counsellor_name: counsellorName,
        counsellor_district: COUNSELLOR_DISTRICT,
        weekly_slots: JSON.stringify(weeklySlots),
        unavailable_dates: JSON.stringify(asStringList(args.unavailable_dates)),
        modes: JSON.stringify(asStringList(args.modes)),
        centres: JSON.stringify(asStringList(args.centres)),
    };
    const existing = await loadCounsellorAvailability({
        dataSource,
        counsellorName,
    });

    if (existing) {
        await updateRow(
            dataSource,
            'counsellor_availability',
            readId(existing, 'counsellor_availability_id'),
            payload,
        );
    } else {
        await createRow(dataSource, 'counsellor_availability', payload);
    }

    const saved = await loadCounsellorAvailability({
        dataSource,
        counsellorName,
    });
    return [counsellorAvailabilityView(saved)];
}

export { save_counsellor_availability, saveCounsellorAvailabilityDefinition };
