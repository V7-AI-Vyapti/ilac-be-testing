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
import { enrichReferral } from './get_referral.js';
import { notifyDemoUser } from './send_notification.js';

const recordManualFallbackDefinition: FunctionDefinition = {
    function_name: 'record_manual_fallback',
    function_description:
        'Record a handwritten acknowledgement when the welfare system does not answer. The clock keeps running.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'referral_id', attribute_data_type: 'number', order: 2 },
        {
            attribute_name: 'acknowledgement',
            attribute_data_type: 'string',
            order: 3,
        },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function record_manual_fallback(args: {
    dataSource: unknown;
    referral_id: unknown;
    acknowledgement: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const referralId = readId({ referral_id: args.referral_id }, 'referral_id');
    const acknowledgement = readText(
        { acknowledgement: args.acknowledgement },
        'acknowledgement',
    );
    const referral = await rowOrThrow(dataSource, 'referral', referralId);

    if (!acknowledgement) {
        throw new Error('acknowledgement is required');
    }

    if (readText(referral, 'clock_status') === 'closed') {
        throw new Error('a closed referral cannot change');
    }

    await updateRow(dataSource, 'referral', referralId, {
        acknowledgement,
        fallback: 'manual',
        clock_status: 'waiting',
    });
    referral.acknowledgement = acknowledgement;
    referral.fallback = 'manual';
    referral.clock_status = 'waiting';
    await notifyDemoUser({
        dataSource,
        recipient: 'field_staff',
        kind: 'referral_acknowledged',
        title: `${readText(referral, 'referral_code')} acknowledged`,
        body: acknowledgement,
        resourceType: 'referral',
        resourceId: String(referralId),
    });
    return [await enrichReferral({ dataSource, referral })];
}

export { record_manual_fallback, recordManualFallbackDefinition };
