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

const escalateReferralDefinition: FunctionDefinition = {
    function_name: 'escalate_referral',
    function_description:
        'Escalate a referral whose due time has passed and that is not closed.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'referral_id', attribute_data_type: 'number', order: 2 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function escalate_referral(args: {
    dataSource: unknown;
    referral_id: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const referralId = readId({ referral_id: args.referral_id }, 'referral_id');
    const referral = await rowOrThrow(dataSource, 'referral', referralId);
    const status = readText(referral, 'clock_status');
    const dueAt = readText(referral, 'due_at');

    if (status === 'closed') {
        throw new Error('a closed referral cannot be escalated');
    }

    if (dueAt && Date.parse(dueAt) > Date.now()) {
        throw new Error('the service clock has not passed the due time');
    }

    await updateRow(dataSource, 'referral', referralId, {
        clock_status: 'escalated',
    });
    referral.clock_status = 'escalated';
    await notifyDemoUser({
        dataSource,
        recipient: 'field_staff',
        kind: 'referral_escalated',
        title: `${readText(referral, 'referral_code')} escalated to Level 2`,
        body: `${readText(referral, 'dependent_name')} · ${readText(referral, 'scheme_name')}`,
        resourceType: 'referral',
        resourceId: String(referralId),
    });
    return [await enrichReferral({ dataSource, referral })];
}

export { escalate_referral, escalateReferralDefinition };
