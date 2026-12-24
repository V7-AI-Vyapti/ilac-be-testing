import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    caseView,
    counsellingOrThrow,
    isClosedStatus,
    readFkId,
    smsTextFor,
    subjectNameForCase,
} from './counselling_case.js';
import { remainingSlotOrThrow } from './counselling_slots.js';
import {
    RECORDS_RETURN,
    readId,
    readText,
    requireDataSource,
    updateRow,
    type Row,
} from './rows.js';
import { notifyDemoUser } from './send_notification.js';

const scheduleCounsellingDefinition: FunctionDefinition = {
    function_name: 'schedule_counselling',
    function_description:
        'Set the counselling session date and time and write the family SMS text.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'counselling_id',
            attribute_data_type: 'number',
            order: 2,
        },
        {
            attribute_name: 'session_date',
            attribute_data_type: 'string',
            order: 3,
        },
        {
            attribute_name: 'session_time',
            attribute_data_type: 'string',
            order: 4,
        },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function schedule_counselling(args: {
    dataSource: unknown;
    counselling_id: unknown;
    session_date: unknown;
    session_time: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const counsellingId = readId(
        { counselling_id: args.counselling_id },
        'counselling_id',
    );
    const sessionDate = readText(
        { session_date: args.session_date },
        'session_date',
    );
    const sessionTime = readText(
        { session_time: args.session_time },
        'session_time',
    );
    const counselling = await counsellingOrThrow({
        dataSource,
        counsellingId,
    });
    const status = readText(counselling, 'status');

    if (!sessionDate || !sessionTime) {
        throw new Error('session_date and session_time are required');
    }

    if (isClosedStatus(status)) {
        throw new Error('a closed counselling case cannot be scheduled');
    }

    const currentDate = readText(counselling, 'session_date');
    const currentTime = readText(counselling, 'session_time');
    const movingSameCase =
        currentDate === sessionDate && currentTime === sessionTime;

    if (!movingSameCase) {
        await remainingSlotOrThrow({
            dataSource,
            counsellingId,
            sessionDate,
            sessionTime,
        });
    }

    const subjectName = await subjectNameForCase({
        dataSource,
        counselling,
    });
    const smsText = smsTextFor({
        subjectName,
        sessionDate,
        sessionTime,
        sessionMode: readText(counselling, 'session_mode'),
        ilacCentre: readText(counselling, 'ilac_centre'),
        counsellorName: readText(counselling, 'counsellor_name'),
        forWorker: readFkId(counselling, 'dependent_id') < 1,
    });

    await updateRow(dataSource, 'counselling', counsellingId, {
        session_date: sessionDate,
        session_time: sessionTime,
        sms_text: smsText,
        status: 'scheduled',
    });
    counselling.session_date = sessionDate;
    counselling.session_time = sessionTime;
    counselling.sms_text = smsText;
    counselling.status = 'scheduled';

    await notifyDemoUser({
        dataSource,
        recipient: 'field_staff',
        kind: 'counselling_scheduled',
        title: 'Counselling scheduled',
        body: `${subjectName} · ${sessionDate} ${sessionTime}`,
        resourceType: 'counselling',
        resourceId: String(counsellingId),
    });

    return [await caseView({ dataSource, counselling })];
}

export { schedule_counselling, scheduleCounsellingDefinition };
