import type { FunctionDefinition } from '@vyapti/core/function-library';
import { isDmoRole, writeAudit } from './mis_scope.js';
import {
    RECORDS_RETURN,
    readId,
    readText,
    requireDataSource,
    rowOrThrow,
    updateRow,
    type Row,
} from './rows.js';
import { notifyDemoUser } from './send_notification.js';

const returnBocwEnrolmentDefinition: FunctionDefinition = {
    function_name: 'return_bocw_enrolment',
    function_description:
        'Return a BOCW enrolment referral to Field Staff with a reason.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'bocw_enrolment_id',
            attribute_data_type: 'number',
            order: 2,
        },
        { attribute_name: 'reason', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'role', attribute_data_type: 'string', order: 4 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function return_bocw_enrolment(args: {
    dataSource: unknown;
    bocw_enrolment_id: unknown;
    reason: unknown;
    role: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const role = readText({ role: args.role }, 'role');
    const reason =
        readText({ reason: args.reason }, 'reason') ||
        '90-day work certificate missing';
    const enrolmentId = readId(
        { bocw_enrolment_id: args.bocw_enrolment_id },
        'bocw_enrolment_id',
    );

    if (role && !isDmoRole(role) && role !== 'admin') {
        throw new Error('only the District MIS Officer can return a referral');
    }

    const enrolment = await rowOrThrow(
        dataSource,
        'bocw_enrolment',
        enrolmentId,
    );
    const status = readText(enrolment, 'status');

    if (status !== 'New' && status !== 'Documents verified') {
        throw new Error('this referral cannot be returned');
    }

    await updateRow(dataSource, 'bocw_enrolment', enrolmentId, {
        status: 'Returned to Field Staff',
        documents: reason,
        reason,
    });
    enrolment.status = 'Returned to Field Staff';
    enrolment.documents = reason;
    enrolment.reason = reason;

    await writeAudit({
        dataSource,
        actor: 'dmo',
        role: 'dmo',
        action: 'Returned to Field Staff',
        recordType: 'bocw_enrolment',
        recordId: readText(enrolment, 'enrolment_code'),
        detail: reason,
        district: readText(enrolment, 'district') || 'NTR',
        result: 'Allowed',
    });

    await notifyDemoUser({
        dataSource,
        recipient: 'field_staff',
        kind: 'bocw_returned',
        title: 'BOCW referral sent back',
        body: `${readText(enrolment, 'worker_name')} – ${reason}`,
        resourceType: 'bocw_enrolment',
        resourceId: String(enrolmentId),
    });

    return [enrolment];
}

export { return_bocw_enrolment, returnBocwEnrolmentDefinition };
