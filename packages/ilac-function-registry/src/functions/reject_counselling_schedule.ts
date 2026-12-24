import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    RECORDS_RETURN,
    readId,
    readText,
    requireDataSource,
    rowOrThrow,
    updateRow,
    type Row,
} from './rows.js';

const rejectCounsellingScheduleDefinition: FunctionDefinition = {
    function_name: 'reject_counselling_schedule',
    function_description:
        'Reject a proposed counselling schedule and leave the cases referred.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'run_id', attribute_data_type: 'number', order: 2 },
        { attribute_name: 'reason', attribute_data_type: 'string', order: 3 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function reject_counselling_schedule(args: {
    dataSource: unknown;
    run_id: unknown;
    reason: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const runId = readId({ run_id: args.run_id }, 'run_id');
    const reason = readText({ reason: args.reason }, 'reason');
    const run = await rowOrThrow(
        dataSource,
        'counselling_schedule_run',
        runId,
    );

    if (!reason) {
        throw new Error('reason is required');
    }

    if (readText(run, 'run_status') !== 'proposed') {
        throw new Error('only a proposed counselling schedule can be rejected');
    }

    await updateRow(dataSource, 'counselling_schedule_run', runId, {
        run_status: 'rejected',
        reject_reason: reason,
    });
    run.run_status = 'rejected';
    run.reject_reason = reason;

    return [
        {
            run_id: runId,
            configuration_code: readText(run, 'configuration_code'),
            run_status: 'rejected',
            reason,
        },
    ];
}

export {
    reject_counselling_schedule,
    rejectCounsellingScheduleDefinition,
};
