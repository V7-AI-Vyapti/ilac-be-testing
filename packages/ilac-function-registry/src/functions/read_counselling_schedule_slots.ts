import type { FunctionDefinition } from '@vyapti/core/function-library';
import { counsellingOrThrow } from './counselling_case.js';
import { remainingSlotsForCase } from './counselling_slots.js';
import {
    RECORDS_RETURN,
    readId,
    readText,
    requireDataSource,
    type Row,
} from './rows.js';

const readCounsellingScheduleSlotsDefinition: FunctionDefinition = {
    function_name: 'read_counselling_schedule_slots',
    function_description:
        'List booked and remaining counselling slots for one case.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'counselling_id',
            attribute_data_type: 'number',
            order: 2,
        },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function read_counselling_schedule_slots(args: {
    dataSource: unknown;
    counselling_id: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const counsellingId = readId(
        { counselling_id: args.counselling_id },
        'counselling_id',
    );
    const counselling = await counsellingOrThrow({
        dataSource,
        counsellingId,
    });
    const computed = await remainingSlotsForCase({
        dataSource,
        counselling,
    });
    const preference = computed.preference;

    return [
        {
            counselling_id: counsellingId,
            case_code: readText(counselling, 'case_code'),
            counsellor_name: readText(counselling, 'counsellor_name'),
            session_mode: readText(counselling, 'session_mode'),
            ilac_centre: readText(counselling, 'ilac_centre'),
            preferred_days: preference ? readText(preference, 'days') : '',
            preferred_slots: preference ? readText(preference, 'slots') : '',
            preferred_mode: preference ? readText(preference, 'mode') : '',
            booked_slots: computed.booked,
            remaining_slots: computed.remaining,
        },
    ];
}

export {
    read_counselling_schedule_slots,
    readCounsellingScheduleSlotsDefinition,
};
