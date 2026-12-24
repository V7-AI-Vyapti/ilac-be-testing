import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    caseView,
    counsellingOrThrow,
    readFkId,
    smsTextFor,
    subjectNameForCase,
} from './counselling_case.js';
import {
    asObjectList,
    remainingSlotOrThrow,
} from './counselling_slots.js';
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

const confirmCounsellingScheduleDefinition: FunctionDefinition = {
    function_name: 'confirm_counselling_schedule',
    function_description:
        'Write the proposed counselling slots onto the open cases.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'run_id', attribute_data_type: 'number', order: 2 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function confirm_counselling_schedule(args: {
    dataSource: unknown;
    run_id: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const runId = readId({ run_id: args.run_id }, 'run_id');
    const run = await rowOrThrow(
        dataSource,
        'counselling_schedule_run',
        runId,
    );

    if (readText(run, 'run_status') !== 'proposed') {
        throw new Error('only a proposed counselling schedule can be confirmed');
    }

    if (readText(run, 'feasible') !== 'yes') {
        throw new Error('an infeasible counselling schedule cannot be confirmed');
    }

    const sessions = asObjectList(run.sessions_json);
    const updated: Row[] = [];

    for (const session of sessions) {
        const counsellingId = readId(session, 'counselling_id');
        const sessionDate = readText(session, 'session_date');
        const sessionTime = readText(session, 'session_time');

        try {
            await remainingSlotOrThrow({
                dataSource,
                counsellingId,
                sessionDate,
                sessionTime,
            });
        } catch {
            throw new Error('A proposed slot is no longer free');
        }

        const counselling = await counsellingOrThrow({
            dataSource,
            counsellingId,
        });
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
        updated.push(await caseView({ dataSource, counselling }));
        await notifyDemoUser({
            dataSource,
            recipient: 'field_staff',
            kind: 'counselling_scheduled',
            title: 'Counselling scheduled',
            body: `${subjectName} · ${sessionDate} ${sessionTime}`,
            resourceType: 'counselling',
            resourceId: String(counsellingId),
        });
    }

    await updateRow(dataSource, 'counselling_schedule_run', runId, {
        run_status: 'confirmed',
    });

    return updated;
}

export {
    confirm_counselling_schedule,
    confirmCounsellingScheduleDefinition,
};
