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

const recordCounsellingFollowUpDefinition: FunctionDefinition = {
    function_name: 'record_counselling_follow_up',
    function_description:
        'Record a counselling follow-up note and, when given, the outcome.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'counselling_id',
            attribute_data_type: 'number',
            order: 2,
        },
        { attribute_name: 'follow_up', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'outcome', attribute_data_type: 'string', order: 4 },
        { attribute_name: 'milestones', attribute_data_type: 'string', order: 5 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function record_counselling_follow_up(args: {
    dataSource: unknown;
    counselling_id: unknown;
    follow_up: unknown;
    outcome: unknown;
    milestones: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const counsellingId = readId(
        { counselling_id: args.counselling_id },
        'counselling_id',
    );
    const followUp = readText({ follow_up: args.follow_up }, 'follow_up');
    const outcome = readText({ outcome: args.outcome }, 'outcome');
    const milestones = readText({ milestones: args.milestones }, 'milestones');
    const counselling = await counsellingOrThrow({
        dataSource,
        counsellingId,
    });

    if (!followUp) {
        throw new Error('follow_up is required');
    }

    if (isClosedStatus(readText(counselling, 'status'))) {
        throw new Error('a closed counselling case cannot be changed');
    }

    const previousFollowUp = readText(counselling, 'follow_up');
    const nextFollowUp = previousFollowUp
        ? `${previousFollowUp}; ${followUp}`
        : followUp;
    const nextMilestones =
        milestones || readText(counselling, 'milestones');
    const nextStatus = outcome ? 'closed' : readText(counselling, 'status');

    await updateRow(dataSource, 'counselling', counsellingId, {
        follow_up: nextFollowUp,
        outcome,
        milestones: nextMilestones,
        status: nextStatus,
    });
    counselling.follow_up = nextFollowUp;
    counselling.outcome = outcome;
    counselling.milestones = nextMilestones;
    counselling.status = nextStatus;

    return [await caseView({ dataSource, counselling })];
}

export {
    record_counselling_follow_up,
    recordCounsellingFollowUpDefinition,
};
