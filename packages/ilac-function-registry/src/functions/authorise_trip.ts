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

const authoriseTripDefinition: FunctionDefinition = {
    function_name: 'authorise_trip',
    function_description: 'Authorise the joining trip for a placement.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'placement_id', attribute_data_type: 'number', order: 2 },
        { attribute_name: 'trip_code', attribute_data_type: 'string', order: 3 },
        {
            attribute_name: 'manifest_count',
            attribute_data_type: 'number',
            order: 4,
        },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function authorise_trip(args: {
    dataSource: unknown;
    placement_id: unknown;
    trip_code: unknown;
    manifest_count: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const placementId = readId(
        { placement_id: args.placement_id },
        'placement_id',
    );
    const tripCode = readText({ trip_code: args.trip_code }, 'trip_code');
    const manifestCount = readId(
        { manifest_count: args.manifest_count },
        'manifest_count',
    );
    const placement = await rowOrThrow(dataSource, 'placement', placementId);

    if (readText(placement, 'status') !== 'placed') {
        throw new Error('a trip can be authorised only after placement');
    }

    if (!tripCode || manifestCount < 1) {
        throw new Error('trip_code and manifest_count are required');
    }

    await updateRow(dataSource, 'placement', placementId, {
        trip_code: tripCode,
        manifest_count: manifestCount,
        trip_status: 'authorised',
        reconciled: 'no',
    });
    placement.trip_code = tripCode;
    placement.manifest_count = manifestCount;
    placement.trip_status = 'authorised';
    placement.reconciled = 'no';
    return [placement];
}

export { authorise_trip, authoriseTripDefinition };
