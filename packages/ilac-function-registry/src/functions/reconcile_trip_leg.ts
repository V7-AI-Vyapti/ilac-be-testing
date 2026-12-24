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

const reconcileTripLegDefinition: FunctionDefinition = {
    function_name: 'reconcile_trip_leg',
    function_description:
        'Record the outward or return count. The trip is reconciled when both legs match the manifest.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'placement_id', attribute_data_type: 'number', order: 2 },
        { attribute_name: 'leg', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'count', attribute_data_type: 'number', order: 4 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function reconcile_trip_leg(args: {
    dataSource: unknown;
    placement_id: unknown;
    leg: unknown;
    count: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const placementId = readId(
        { placement_id: args.placement_id },
        'placement_id',
    );
    const leg = readText({ leg: args.leg }, 'leg');
    const count = readId({ count: args.count }, 'count');
    const placement = await rowOrThrow(dataSource, 'placement', placementId);
    const manifest = readId(placement, 'manifest_count');

    if (readText(placement, 'trip_status') === '') {
        throw new Error('authorise the trip before checking a leg');
    }

    if (leg !== 'outward' && leg !== 'return') {
        throw new Error('leg must be outward or return');
    }

    const patch: Row = {};

    if (leg === 'outward') {
        patch.outward_count = count;
        patch.trip_status = 'outward';
        placement.outward_count = count;
        placement.trip_status = 'outward';
    } else {
        patch.return_count = count;
        patch.trip_status = 'return';
        placement.return_count = count;
        placement.trip_status = 'return';
    }

    const outward = readId(
        { outward_count: patch.outward_count ?? placement.outward_count },
        'outward_count',
    );
    const returned = readId(
        { return_count: patch.return_count ?? placement.return_count },
        'return_count',
    );

    if (outward === manifest && returned === manifest && manifest > 0) {
        patch.reconciled = 'yes';
        patch.trip_status = 'reconciled';
        placement.reconciled = 'yes';
        placement.trip_status = 'reconciled';
    }

    await updateRow(dataSource, 'placement', placementId, patch);
    return [placement];
}

export { reconcile_trip_leg, reconcileTripLegDefinition };
