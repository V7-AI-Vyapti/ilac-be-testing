import type { FunctionDefinition } from '@vyapti/core/function-library';
import { normalizeDistrict, writeAudit } from './mis_scope.js';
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
import { notifyDemoUser } from './send_notification.js';

const referBocwEnrolmentDefinition: FunctionDefinition = {
    function_name: 'refer_bocw_enrolment',
    function_description:
        'Refer a worker to the District MIS team for AP BOCW portal registration.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'worker_id', attribute_data_type: 'number', order: 2 },
        { attribute_name: 'staff_name', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'documents', attribute_data_type: 'string', order: 4 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function refer_bocw_enrolment(args: {
    dataSource: unknown;
    worker_id: unknown;
    staff_name: unknown;
    documents: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const workerId = readId({ worker_id: args.worker_id }, 'worker_id');
    const worker = await workerOrThrow(dataSource, workerId);
    const district = normalizeDistrict(readText(worker, 'district')) || 'NTR';
    const created = await createRow(dataSource, 'bocw_enrolment', {
        worker_id: workerId,
        enrolment_code: '',
        worker_name: readText(worker, 'full_name'),
        district,
        trade: readText(worker, 'trade'),
        mobile: readText(worker, 'phone'),
        staff_name:
            readText({ staff_name: args.staff_name }, 'staff_name') || 'Ramesh',
        referred_at: nowText(),
        documents:
            readText({ documents: args.documents }, 'documents') || 'Complete',
        days_open: 0,
        status: 'New',
        bocw_no: '',
        reason: '',
    });
    const enrolmentId = readId(created, 'bocw_enrolment_id');
    const enrolmentCode = `ENR-${district}-${String(enrolmentId).padStart(4, '0')}`;

    await updateRow(dataSource, 'bocw_enrolment', enrolmentId, {
        enrolment_code: enrolmentCode,
    });
    created.enrolment_code = enrolmentCode;

    await writeAudit({
        dataSource,
        actor: readText(created, 'staff_name'),
        role: 'field_staff',
        action: 'Created',
        recordType: 'bocw_enrolment',
        recordId: enrolmentCode,
        detail: readText(worker, 'full_name'),
        district,
        result: 'Allowed',
    });

    await notifyDemoUser({
        dataSource,
        recipient: 'district_mis_officer',
        kind: 'bocw_referred',
        title: 'New BOCW enrolment referral',
        body: `${readText(worker, 'full_name')} · ${enrolmentCode}`,
        resourceType: 'bocw_enrolment',
        resourceId: String(enrolmentId),
    });

    return [created];
}

export { refer_bocw_enrolment, referBocwEnrolmentDefinition };
