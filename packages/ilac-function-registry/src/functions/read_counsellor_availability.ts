import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    counsellorAvailabilityView,
    loadCounsellorAvailability,
    signedInCounsellorName,
} from './counselling_slots.js';
import {
    RECORDS_RETURN,
    readText,
    requireDataSource,
    type Row,
} from './rows.js';

const readCounsellorAvailabilityDefinition: FunctionDefinition = {
    function_name: 'read_counsellor_availability',
    function_description:
        'Read the weekly counselling slots and date exceptions for a counsellor.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'counsellor_name',
            attribute_data_type: 'string',
            order: 2,
        },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function read_counsellor_availability(args: {
    dataSource: unknown;
    counsellor_name: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const counsellorName =
        readText({ counsellor_name: args.counsellor_name }, 'counsellor_name') ||
        signedInCounsellorName();
    const row = await loadCounsellorAvailability({
        dataSource,
        counsellorName,
    });

    return [counsellorAvailabilityView(row)];
}

export { read_counsellor_availability, readCounsellorAvailabilityDefinition };
