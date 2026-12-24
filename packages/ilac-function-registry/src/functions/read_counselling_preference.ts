import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    COUNSELLOR_DISTRICT,
    COUNSELLOR_NAME,
    ILAC_CENTRES,
    SESSION_MODE_ILAC,
    SESSION_MODE_ONLINE,
    caseView,
    findOpenCaseForSubject,
    findParent,
    loadDependentsForWorker,
    readDependentId,
    subjectOfWorkerOrThrow,
} from './counselling_case.js';
import {
    loadAvailabilityForWorker,
    preferenceChoices,
    preferenceFromRow,
} from './counselling_slots.js';
import {
    RECORDS_RETURN,
    readId,
    readText,
    requireDataSource,
    type Row,
} from './rows.js';

const readCounsellingPreferenceDefinition: FunctionDefinition = {
    function_name: 'read_counselling_preference',
    function_description:
        'Read the counselling preference screen for a worker or a dependent.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'worker_id', attribute_data_type: 'number', order: 2 },
        {
            attribute_name: 'dependent_id',
            attribute_data_type: 'number',
            order: 3,
        },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

function centreRows(): Row[] {
    const centres: Row[] = [];

    for (const centre of ILAC_CENTRES) {
        centres.push({
            centre_key: centre.centre_key,
            label: centre.label,
            place: centre.place,
            district: centre.district,
        });
    }

    return centres;
}

async function read_counselling_preference(args: {
    dataSource: unknown;
    worker_id: unknown;
    dependent_id: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const workerId = readId({ worker_id: args.worker_id }, 'worker_id');
    const dependentId = readDependentId(args.dependent_id);
    const subject = await subjectOfWorkerOrThrow({
        dataSource,
        workerId,
        dependentId,
    });
    const dependents = await loadDependentsForWorker({
        dataSource,
        workerId,
    });
    const parent = findParent(dependents);
    const existing = await findOpenCaseForSubject({
        dataSource,
        workerId,
        dependentId,
    });
    const preferenceRow = await loadAvailabilityForWorker({
        dataSource,
        workerId,
    });

    return [
        {
            worker_id: workerId,
            dependent_id: dependentId > 0 ? dependentId : null,
            dependent_name: subject.subjectName,
            dependent_age: subject.age,
            dependent_education: subject.education,
            dependent_school: subject.school,
            dependent_relationship: subject.relationship,
            worker_name: readText(subject.worker, 'full_name'),
            worker_phone: readText(subject.worker, 'phone'),
            parent_name: parent ? readText(parent, 'full_name') : '',
            parent_relationship: parent
                ? readText(parent, 'relationship')
                : '',
            parent_phone: readText(subject.worker, 'phone'),
            counsellor_name: COUNSELLOR_NAME,
            counsellor_district: COUNSELLOR_DISTRICT,
            session_modes: [SESSION_MODE_ONLINE, SESSION_MODE_ILAC],
            centres: centreRows(),
            existing_case: existing
                ? await caseView({ dataSource, counselling: existing })
                : null,
            session_preference: preferenceFromRow(preferenceRow),
            preference_choices: preferenceChoices(),
        },
    ];
}

export { read_counselling_preference, readCounsellingPreferenceDefinition };
