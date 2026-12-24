import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    RECORDS_RETURN,
    readId,
    readText,
    requireDataSource,
    rowOrThrow,
    updateRow,
    type Row,
} from './rows.js';

const recordSpotOfferDefinition: FunctionDefinition = {
    function_name: 'record_spot_offer',
    function_description:
        'Save a spot offer the worker accepted and mark the placement.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'placement_id', attribute_data_type: 'number', order: 2 },
        { attribute_name: 'role', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'wage', attribute_data_type: 'string', order: 4 },
        { attribute_name: 'worksite', attribute_data_type: 'string', order: 5 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function record_spot_offer(args: {
    dataSource: unknown;
    placement_id: unknown;
    role: unknown;
    wage: unknown;
    worksite: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const placementId = readId(
        { placement_id: args.placement_id },
        'placement_id',
    );
    const placement = await rowOrThrow(dataSource, 'placement', placementId);
    const role = readText({ role: args.role }, 'role');
    const wage = readText({ wage: args.wage }, 'wage');
    const worksite = readText({ worksite: args.worksite }, 'worksite');

    if (!role || !wage || !worksite) {
        throw new Error('role, wage, and worksite are required');
    }

    await updateRow(dataSource, 'placement', placementId, {
        role,
        wage,
        worksite,
        status: 'placed',
    });
    placement.role = role;
    placement.wage = wage;
    placement.worksite = worksite;
    placement.status = 'placed';
    return [placement];
}

export { record_spot_offer, recordSpotOfferDefinition };
