import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    readDependentId,
    subjectOfWorkerOrThrow,
} from './counselling_case.js';
import {
    RECORDS_RETURN,
    createRow,
    readId,
    readText,
    requireDataSource,
    type Row,
} from './rows.js';

const saveCounsellingDefinition: FunctionDefinition = {
    function_name: 'save_counselling',
    function_description:
        'Save a counselling session, the chosen path, and the follow-up note.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'worker_id', attribute_data_type: 'number', order: 2 },
        { attribute_name: 'dependent_id', attribute_data_type: 'number', order: 3 },
        {
            attribute_name: 'counsellor_name',
            attribute_data_type: 'string',
            order: 4,
        },
        { attribute_name: 'notes', attribute_data_type: 'string', order: 5 },
        { attribute_name: 'chosen_path', attribute_data_type: 'string', order: 6 },
        { attribute_name: 'referral_code', attribute_data_type: 'string', order: 7 },
        { attribute_name: 'milestones', attribute_data_type: 'string', order: 8 },
        { attribute_name: 'follow_up', attribute_data_type: 'string', order: 9 },
        { attribute_name: 'outcome', attribute_data_type: 'string', order: 10 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function save_counselling(args: {
    dataSource: unknown;
    worker_id: unknown;
    dependent_id: unknown;
    counsellor_name: unknown;
    notes: unknown;
    chosen_path: unknown;
    referral_code: unknown;
    milestones: unknown;
    follow_up: unknown;
    outcome: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const workerId = readId({ worker_id: args.worker_id }, 'worker_id');
    const dependentId = readDependentId(args.dependent_id);
    const subject = await subjectOfWorkerOrThrow({
        dataSource,
        workerId,
        dependentId,
    });
    const worker = subject.worker;

    const created = await createRow(dataSource, 'counselling', {
        worker_id: workerId,
        dependent_id: dependentId > 0 ? dependentId : null,
        counsellor_name: readText(
            { counsellor_name: args.counsellor_name },
            'counsellor_name',
        ),
        notes: readText({ notes: args.notes }, 'notes'),
        chosen_path: readText({ chosen_path: args.chosen_path }, 'chosen_path'),
        referral_code: readText(
            { referral_code: args.referral_code },
            'referral_code',
        ),
        milestones: readText({ milestones: args.milestones }, 'milestones'),
        follow_up: readText({ follow_up: args.follow_up }, 'follow_up'),
        outcome: readText({ outcome: args.outcome }, 'outcome'),
        recommended_path: '',
        recommended_weeks: 0,
        status: 'saved',
        district: readText(worker, 'district'),
        session_mode: '',
        ilac_centre: '',
        case_code: readText(
            { referral_code: args.referral_code },
            'referral_code',
        ),
        referred_by: '',
        parent_name: '',
        parent_phone: '',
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
    });

    return [created];
}

export { save_counselling, saveCounsellingDefinition };
