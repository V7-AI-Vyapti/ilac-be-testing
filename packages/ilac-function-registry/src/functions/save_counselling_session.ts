import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    caseView,
    counsellingOrThrow,
    isClosedStatus,
} from './counselling_case.js';
import {
    RECORDS_RETURN,
    readId,
    readText,
    requireDataSource,
    updateRow,
    type Row,
} from './rows.js';

const saveCounsellingSessionDefinition: FunctionDefinition = {
    function_name: 'save_counselling_session',
    function_description:
        'Save interests, constraints, notes, and the chosen path on a counselling case.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'counselling_id',
            attribute_data_type: 'number',
            order: 2,
        },
        { attribute_name: 'interests', attribute_data_type: 'string', order: 3 },
        {
            attribute_name: 'constraints',
            attribute_data_type: 'string',
            order: 4,
        },
        {
            attribute_name: 'chosen_path',
            attribute_data_type: 'string',
            order: 5,
        },
        { attribute_name: 'notes', attribute_data_type: 'string', order: 6 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function save_counselling_session(args: {
    dataSource: unknown;
    counselling_id: unknown;
    interests: unknown;
    constraints: unknown;
    chosen_path: unknown;
    notes: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const counsellingId = readId(
        { counselling_id: args.counselling_id },
        'counselling_id',
    );
    const interests = readText({ interests: args.interests }, 'interests');
    const constraints = readText(
        { constraints: args.constraints },
        'constraints',
    );
    const chosenPath = readText(
        { chosen_path: args.chosen_path },
        'chosen_path',
    );
    const notes = readText({ notes: args.notes }, 'notes');
    const counselling = await counsellingOrThrow({
        dataSource,
        counsellingId,
    });
    const status = readText(counselling, 'status');

    if (!interests || !chosenPath) {
        throw new Error('interests and chosen_path are required');
    }

    if (isClosedStatus(status)) {
        throw new Error('a closed counselling case cannot be changed');
    }

    await updateRow(dataSource, 'counselling', counsellingId, {
        interests,
        constraints,
        chosen_path: chosenPath,
        notes,
        status: 'session_saved',
    });
    counselling.interests = interests;
    counselling.constraints = constraints;
    counselling.chosen_path = chosenPath;
    counselling.notes = notes;
    counselling.status = 'session_saved';

    return [await caseView({ dataSource, counselling })];
}

export { save_counselling_session, saveCounsellingSessionDefinition };
