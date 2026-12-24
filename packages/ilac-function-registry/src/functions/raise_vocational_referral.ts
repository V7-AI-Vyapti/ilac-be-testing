import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    caseView,
    counsellingOrThrow,
    isClosedStatus,
    vocationalCodeFor,
} from './counselling_case.js';
import {
    RECORDS_RETURN,
    readId,
    readText,
    requireDataSource,
    updateRow,
    type Row,
} from './rows.js';
import { notifyDemoUser } from './send_notification.js';

const raiseVocationalReferralDefinition: FunctionDefinition = {
    function_name: 'raise_vocational_referral',
    function_description:
        'Send a vocational referral from a counselling case to an institute.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'counselling_id',
            attribute_data_type: 'number',
            order: 2,
        },
        { attribute_name: 'institute', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'course', attribute_data_type: 'string', order: 4 },
        {
            attribute_name: 'admission_window',
            attribute_data_type: 'string',
            order: 5,
        },
        { attribute_name: 'seat_type', attribute_data_type: 'string', order: 6 },
        {
            attribute_name: 'board_support',
            attribute_data_type: 'string',
            order: 7,
        },
        { attribute_name: 'documents', attribute_data_type: 'string', order: 8 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function raise_vocational_referral(args: {
    dataSource: unknown;
    counselling_id: unknown;
    institute: unknown;
    course: unknown;
    admission_window: unknown;
    seat_type: unknown;
    board_support: unknown;
    documents: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const counsellingId = readId(
        { counselling_id: args.counselling_id },
        'counselling_id',
    );
    const institute = readText({ institute: args.institute }, 'institute');
    const course = readText({ course: args.course }, 'course');
    const counselling = await counsellingOrThrow({
        dataSource,
        counsellingId,
    });
    const status = readText(counselling, 'status');

    if (!institute || !course) {
        throw new Error('institute and course are required');
    }

    if (isClosedStatus(status)) {
        throw new Error('a closed counselling case cannot be referred');
    }

    if (status !== 'session_saved' && status !== 'referred_to_iti') {
        throw new Error('save the counselling session before the vocational referral');
    }

    const vocationalCode =
        readText(counselling, 'vocational_code') ||
        vocationalCodeFor(counsellingId);
    const patch = {
        vocational_code: vocationalCode,
        vocational_institute: institute,
        vocational_course: course,
        admission_window: readText(
            { admission_window: args.admission_window },
            'admission_window',
        ),
        seat_type: readText({ seat_type: args.seat_type }, 'seat_type'),
        board_support: readText(
            { board_support: args.board_support },
            'board_support',
        ),
        documents: readText({ documents: args.documents }, 'documents'),
        status: 'referred_to_iti',
        milestones: `Counselling session saved; vocational referral ${vocationalCode} sent`,
    };

    await updateRow(dataSource, 'counselling', counsellingId, patch);
    Object.assign(counselling, patch);

    await notifyDemoUser({
        dataSource,
        recipient: 'field_staff',
        kind: 'vocational_referral',
        title: 'Vocational referral sent',
        body: `${institute} · ${course}`,
        resourceType: 'counselling',
        resourceId: String(counsellingId),
    });

    return [await caseView({ dataSource, counselling })];
}

export { raise_vocational_referral, raiseVocationalReferralDefinition };
