import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    COUNSELLOR_NAME,
    SESSION_MODE_ILAC,
    SESSION_MODE_ONLINE,
    caseCodeFor,
    caseView,
    centreByValue,
    findOpenCaseForSubject,
    findParent,
    loadDependentsForWorker,
    readDependentId,
    subjectOfWorkerOrThrow,
} from './counselling_case.js';
import {
    loadAvailabilityForWorker,
    preferenceFromRow,
} from './counselling_slots.js';
import {
    RECORDS_RETURN,
    createRow,
    readId,
    readText,
    requireDataSource,
    updateRow,
    type Row,
} from './rows.js';
import { notifyDemoUser } from './send_notification.js';

const referCounsellingDefinition: FunctionDefinition = {
    function_name: 'refer_counselling',
    function_description:
        'Refer a worker or a dependent to the counsellor and open a counselling case.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'worker_id', attribute_data_type: 'number', order: 2 },
        {
            attribute_name: 'dependent_id',
            attribute_data_type: 'number',
            order: 3,
        },
        {
            attribute_name: 'session_mode',
            attribute_data_type: 'string',
            order: 4,
        },
        {
            attribute_name: 'ilac_centre',
            attribute_data_type: 'string',
            order: 5,
        },
        { attribute_name: 'referred_by', attribute_data_type: 'string', order: 6 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

function resolvedCentre(args: {
    sessionMode: string;
    ilacCentre: string;
}): string {
    if (args.sessionMode === SESSION_MODE_ONLINE) {
        return '';
    }

    if (args.sessionMode !== SESSION_MODE_ILAC) {
        throw new Error(
            'session_mode must be Online (video call) or At an ILAC Centre',
        );
    }

    const centre = centreByValue(args.ilacCentre);

    if (!centre) {
        throw new Error('ilac_centre must be one of the first-phase ILAC centres');
    }

    return centre.label;
}

async function refer_counselling(args: {
    dataSource: unknown;
    worker_id: unknown;
    dependent_id: unknown;
    session_mode: unknown;
    ilac_centre: unknown;
    referred_by: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const workerId = readId({ worker_id: args.worker_id }, 'worker_id');
    const dependentId = readDependentId(args.dependent_id);
    const sessionMode = readText(
        { session_mode: args.session_mode },
        'session_mode',
    );
    const ilacCentre = resolvedCentre({
        sessionMode,
        ilacCentre: readText({ ilac_centre: args.ilac_centre }, 'ilac_centre'),
    });
    const subject = await subjectOfWorkerOrThrow({
        dataSource,
        workerId,
        dependentId,
    });
    const existing = await findOpenCaseForSubject({
        dataSource,
        workerId,
        dependentId,
    });

    if (existing) {
        throw new Error(
            dependentId > 0
                ? `an open counselling case already exists for dependent ${dependentId}`
                : `an open counselling case already exists for worker ${workerId}`,
        );
    }

    const dependents = await loadDependentsForWorker({
        dataSource,
        workerId,
    });
    const parent = findParent(dependents);
    const referredBy =
        readText({ referred_by: args.referred_by }, 'referred_by') ||
        'Field Staff';
    const preference = preferenceFromRow(
        await loadAvailabilityForWorker({ dataSource, workerId }),
    );
    const created = await createRow(dataSource, 'counselling', {
        worker_id: workerId,
        dependent_id: dependentId > 0 ? dependentId : null,
        counsellor_name: COUNSELLOR_NAME,
        notes: '',
        chosen_path: '',
        referral_code: '',
        milestones: '',
        follow_up: '',
        outcome: '',
        recommended_path: '',
        recommended_weeks: 0,
        status: 'referred',
        district: readText(subject.worker, 'district'),
        session_mode: sessionMode,
        ilac_centre: ilacCentre,
        case_code: '',
        referred_by: referredBy,
        parent_name: parent ? readText(parent, 'full_name') : '',
        parent_phone: readText(subject.worker, 'phone'),
        session_date: '',
        session_time: '',
        interests: '',
        constraints: '',
        sms_text: '',
        vocational_code: '',
        vocational_institute: '',
        vocational_course: '',
        admission_window: '',
        seat_type: '',
        board_support: '',
        documents: '',
        preferred_days: preference ? readText(preference, 'days') : '',
        preferred_slots: preference ? readText(preference, 'slots') : '',
        preferred_mode: preference ? readText(preference, 'mode') : '',
        from_code: '',
        to_code: '',
    });
    const counsellingId = readId(created, 'counselling_id');
    const caseCode = caseCodeFor(counsellingId);

    await updateRow(dataSource, 'counselling', counsellingId, {
        case_code: caseCode,
        referral_code: caseCode,
    });
    created.case_code = caseCode;
    created.referral_code = caseCode;

    await notifyDemoUser({
        dataSource,
        recipient: 'counsellor',
        kind: 'counselling_referred',
        title: 'New counselling referral',
        body: `${subject.subjectName} · ${caseCode}`,
        resourceType: 'counselling',
        resourceId: String(counsellingId),
    });

    return [await caseView({ dataSource, counselling: created })];
}

export { refer_counselling, referCounsellingDefinition };
