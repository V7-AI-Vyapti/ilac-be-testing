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

const fixDeficiencyDefinition: FunctionDefinition = {
    function_name: 'fix_deficiency',
    function_description:
        'Open a deficiency and pause the clock, or resubmit and resume it.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'referral_id', attribute_data_type: 'number', order: 2 },
        { attribute_name: 'deficiency', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'action', attribute_data_type: 'string', order: 4 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function fix_deficiency(args: {
    dataSource: unknown;
    referral_id: unknown;
    deficiency: unknown;
    action: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const referralId = readId({ referral_id: args.referral_id }, 'referral_id');
    const action = readText({ action: args.action }, 'action');
    const referral = await rowOrThrow(dataSource, 'referral', referralId);

    if (readText(referral, 'clock_status') === 'closed') {
        throw new Error('a closed referral cannot change');
    }

    if (action === 'open') {
        const deficiency = readText(
            { deficiency: args.deficiency },
            'deficiency',
        );

        if (!deficiency) {
            throw new Error('deficiency is required');
        }

        await updateRow(dataSource, 'referral', referralId, {
            deficiency,
            clock_status: 'paused',
        });
        referral.deficiency = deficiency;
        referral.clock_status = 'paused';
        await notifyDemoUser({
            dataSource,
            recipient: 'field_staff',
            kind: 'referral_deficiency',
            title: `Deficiency on ${readText(referral, 'referral_code')}`,
            body: `${deficiency} · clock paused`,
            resourceType: 'referral',
            resourceId: String(referralId),
        });
        return [await enrichReferral({ dataSource, referral })];
    }

    if (action === 'resubmit') {
        await updateRow(dataSource, 'referral', referralId, {
            deficiency: '',
            clock_status: 'waiting',
        });
        referral.deficiency = '';
        referral.clock_status = 'waiting';
        return [await enrichReferral({ dataSource, referral })];
    }

    throw new Error('action must be open or resubmit');
}

export { fix_deficiency, fixDeficiencyDefinition };
