import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    isDmoRole,
    loadRelatedRow,
    readFkId,
    writeAudit,
} from './mis_scope.js';
import {
    RECORDS_RETURN,
    readId,
    readText,
    requireDataSource,
    updateRow,
    type Row,
} from './rows.js';
import { notifyDemoUser } from './send_notification.js';

const registerBocwEnrolmentDefinition: FunctionDefinition = {
    function_name: 'register_bocw_enrolment',
    function_description:
        'Register a verified worker on the AP BOCW portal and write the BOCW number back.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'bocw_enrolment_id',
            attribute_data_type: 'number',
            order: 2,
        },
        { attribute_name: 'role', attribute_data_type: 'string', order: 3 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function register_bocw_enrolment(args: {
    dataSource: unknown;
    bocw_enrolment_id: unknown;
    role: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const role = readText({ role: args.role }, 'role');
    const enrolmentId = readId(
        { bocw_enrolment_id: args.bocw_enrolment_id },
        'bocw_enrolment_id',
    );

    if (role && !isDmoRole(role) && role !== 'admin') {
        throw new Error(
            'only the District MIS Officer can register on the AP BOCW portal',
        );
    }

    const enrolment = await loadRelatedRow({
        dataSource,
        entityName: 'bocw_enrolment',
        id: enrolmentId,
        relations: { worker_id: true },
    });

    if (readText(enrolment, 'status') !== 'Documents verified') {
        throw new Error('verify the documents before registering');
    }

    const district = readText(enrolment, 'district') || 'NTR';
    const bocwNo = `APBOCW/${district}/2026/${String(18700 + enrolmentId)}`;
    const workerId = readFkId(enrolment, 'worker_id');

    await updateRow(dataSource, 'bocw_enrolment', enrolmentId, {
        status: 'Registered',
        bocw_no: bocwNo,
    });
    enrolment.status = 'Registered';
    enrolment.bocw_no = bocwNo;

    if (workerId > 0) {
        await updateRow(dataSource, 'worker', workerId, {
            bocw_registration_no: bocwNo,
            bocw_registration_status: 'registered',
            bocw_state: 'registered',
            bocw_verify_status: 'verified',
        });
    }

    await writeAudit({
        dataSource,
        actor: 'dmo',
        role: 'dmo',
        action: 'Registered on AP BOCW portal',
        recordType: 'bocw_enrolment',
        recordId: readText(enrolment, 'enrolment_code'),
        detail: bocwNo,
        district,
        result: 'Allowed',
    });

    await notifyDemoUser({
        dataSource,
        recipient: 'field_staff',
        kind: 'bocw_registered',
        title: 'BOCW registration complete',
        body: `${readText(enrolment, 'worker_name')} · ${bocwNo}`,
        resourceType: 'bocw_enrolment',
        resourceId: String(enrolmentId),
    });

    return [enrolment];
}

export { register_bocw_enrolment, registerBocwEnrolmentDefinition };
