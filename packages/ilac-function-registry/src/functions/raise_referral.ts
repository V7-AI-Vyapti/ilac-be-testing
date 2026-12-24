import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    RECORDS_RETURN,
    createRow,
    nowText,
    readId,
    readText,
    requireDataSource,
    updateRow,
    workerOrThrow,
    type Row,
} from './rows.js';
import { enrichReferral } from './get_referral.js';
import {
    addCalendarDays,
    loadReferralClockConfig,
} from './referral_clock.js';
import { notifyDemoUser, notifyWorkerByPhone } from './send_notification.js';

const raiseReferralDefinition: FunctionDefinition = {
    function_name: 'raise_referral',
    function_description:
        'Open a welfare referral and start the service clock.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'worker_id', attribute_data_type: 'number', order: 2 },
        {
            attribute_name: 'dependent_name',
            attribute_data_type: 'string',
            order: 3,
        },
        { attribute_name: 'scheme_name', attribute_data_type: 'string', order: 4 },
        { attribute_name: 'district', attribute_data_type: 'string', order: 5 },
        { attribute_name: 'due_at', attribute_data_type: 'string', order: 6 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function raise_referral(args: {
    dataSource: unknown;
    worker_id: unknown;
    dependent_name: unknown;
    scheme_name: unknown;
    district: unknown;
    due_at: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const workerId = readId({ worker_id: args.worker_id }, 'worker_id');
    const worker = await workerOrThrow(dataSource, workerId);
    const openedAt = nowText();
    const sentDueAt = readText({ due_at: args.due_at }, 'due_at');
    const config = await loadReferralClockConfig(dataSource);
    const dueAt =
        sentDueAt || addCalendarDays(openedAt, config.resolve_in_days);
    const created = await createRow(dataSource, 'referral', {
        worker_id: workerId,
        dependent_name: readText(
            { dependent_name: args.dependent_name },
            'dependent_name',
        ),
        scheme_name: readText({ scheme_name: args.scheme_name }, 'scheme_name'),
        district:
            readText({ district: args.district }, 'district') ||
            readText(worker, 'district'),
        referral_code: '',
        deficiency: '',
        acknowledgement: '',
        clock_status: 'open',
        opened_at: openedAt,
        due_at: dueAt,
        fallback: 'external',
        closure: '',
        decision: '',
    });
    const referralId = readId(created, 'referral_id');
    const referralCode = `REF-${1000 + referralId}`;

    await updateRow(dataSource, 'referral', referralId, {
        referral_code: referralCode,
    });
    created.referral_code = referralCode;

    const title = `${referralCode} sent`;
    const body = `${readText(worker, 'full_name')} · ${readText(created, 'scheme_name')}`;

    await notifyDemoUser({
        dataSource,
        recipient: 'field_staff',
        kind: 'referral_sent',
        title,
        body,
        resourceType: 'referral',
        resourceId: String(referralId),
    });
    await notifyWorkerByPhone({
        dataSource,
        phone: readText(worker, 'phone'),
        kind: 'referral_sent',
        title,
        body,
        resourceType: 'referral',
        resourceId: String(referralId),
    });

    return [await enrichReferral({ dataSource, referral: created })];
}

export { raise_referral, raiseReferralDefinition };
