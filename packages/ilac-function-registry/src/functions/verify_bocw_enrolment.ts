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

const verifyBocwEnrolmentDefinition: FunctionDefinition = {
    function_name: 'verify_bocw_enrolment',
    function_description:
        'Mark a BOCW enrolment referral as documents verified.',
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

async function verify_bocw_enrolment(args: {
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
        throw new Error('only the District MIS Officer can verify documents');
    }

    const enrolment = await rowOrThrow(
        dataSource,
        'bocw_enrolment',
        enrolmentId,
    );

    if (readText(enrolment, 'status') !== 'New') {
        throw new Error('only a New referral can be marked documents verified');
    }

    await updateRow(dataSource, 'bocw_enrolment', enrolmentId, {
        status: 'Documents verified',
        documents: 'Complete',
    });
    enrolment.status = 'Documents verified';
    enrolment.documents = 'Complete';

    await writeAudit({
        dataSource,
        actor: 'dmo',
        role: 'dmo',
        action: 'Verified documents',
        recordType: 'bocw_enrolment',
        recordId: readText(enrolment, 'enrolment_code'),
        detail: readText(enrolment, 'worker_name'),
        district: readText(enrolment, 'district') || 'NTR',
        result: 'Allowed',
    });

    return [enrolment];
}

export { verify_bocw_enrolment, verifyBocwEnrolmentDefinition };
