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

const closeReferralDefinition: FunctionDefinition = {
    function_name: 'close_referral',
    function_description: 'Close a referral after the decision is verified.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'referral_id', attribute_data_type: 'number', order: 2 },
        { attribute_name: 'decision', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'closure', attribute_data_type: 'string', order: 4 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function close_referral(args: {
    dataSource: unknown;
    referral_id: unknown;
    decision: unknown;
    closure: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const referralId = readId({ referral_id: args.referral_id }, 'referral_id');
    const decision = readText({ decision: args.decision }, 'decision');
    const closure = readText({ closure: args.closure }, 'closure');
    const referral = await rowOrThrow(dataSource, 'referral', referralId);

    if (!decision || !closure) {
        throw new Error('decision and closure are required');
    }

    if (readText(referral, 'clock_status') === 'paused') {
        throw new Error('resubmit the deficiency before closing');
    }

    const dueAt = readText(referral, 'due_at');
    const closedLate = Boolean(dueAt) && Date.parse(dueAt) < Date.now();
    const clockStatus = closedLate ? 'closed_late' : 'closed';

    await updateRow(dataSource, 'referral', referralId, {
        decision,
        closure,
        clock_status: clockStatus,
    });
    referral.decision = decision;
    referral.closure = closure;
    referral.clock_status = clockStatus;
    await notifyDemoUser({
        dataSource,
        recipient: 'field_staff',
        kind: 'referral_closed',
        title: `${readText(referral, 'referral_code')} sanctioned`,
        body: `${decision} · ${closure}`,
        resourceType: 'referral',
        resourceId: String(referralId),
    });
    return [await enrichReferral({ dataSource, referral })];
}

export { close_referral, closeReferralDefinition };
