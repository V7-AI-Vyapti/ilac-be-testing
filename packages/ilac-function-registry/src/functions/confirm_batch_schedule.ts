import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    RECORDS_RETURN,
    loadRows,
    readId,
    readText,
    requireDataSource,
    updateRow,
    type Row,
} from './rows.js';

const confirmBatchScheduleDefinition: FunctionDefinition = {
    function_name: 'confirm_batch_schedule',
    function_description: 'Confirm the proposed assessment-batch schedule.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function confirm_batch_schedule(args: {
    dataSource: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const rows = await loadRows(dataSource, 'assessment_batch');

    if (rows.length === 0) {
        throw new Error('load the assessment batches first');
    }

    for (const row of rows) {
        if (
            readText(row, 'schedule_status') !== 'proposed' ||
            !readText(row, 'scheduled_day')
        ) {
            throw new Error('propose a schedule before confirming it');
        }
    }

    for (const row of rows) {
        const id = readId(row, 'assessment_batch_id');

        await updateRow(dataSource, 'assessment_batch', id, {
            schedule_status: 'confirmed',
        });
        row.schedule_status = 'confirmed';
    }

    return rows;
}

export { confirm_batch_schedule, confirmBatchScheduleDefinition };
