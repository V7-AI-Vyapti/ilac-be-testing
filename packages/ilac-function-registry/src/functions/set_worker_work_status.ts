import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    RECORDS_RETURN,
    readId,
    readText,
    requireDataSource,
    updateRow,
    workerOrThrow,
    type Row,
} from './rows.js';
import { notifyDemoUser } from './send_notification.js';
import { requireWorkStatus } from './work_status.js';

const setWorkerWorkStatusDefinition: FunctionDefinition = {
    function_name: 'set_worker_work_status',
    function_description:
        'Move a worker to unfinished, in_perusal, sent_back, or committed.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'worker_id', attribute_data_type: 'number', order: 2 },
        { attribute_name: 'work_status', attribute_data_type: 'string', order: 3 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function set_worker_work_status(args: {
    dataSource: unknown;
    worker_id: unknown;
    work_status: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const workerId = readId({ worker_id: args.worker_id }, 'worker_id');
    const workStatus = requireWorkStatus(
        readText({ work_status: args.work_status }, 'work_status'),
    );
    const worker = await workerOrThrow(dataSource, workerId);

    await updateRow(dataSource, 'worker', workerId, {
        work_status: workStatus,
    });
    worker.work_status = workStatus;

    const workerName = readText(worker, 'full_name');

    if (workStatus === 'committed') {
        await notifyDemoUser({
            dataSource,
            recipient: 'field_staff',
            kind: 'worker_committed',
            title: `${workerName} is Committed`,
            body: 'Counted against your target. Eligible for settlement.',
            resourceType: 'worker',
            resourceId: String(workerId),
        });
    }

    if (workStatus === 'sent_back') {
        await notifyDemoUser({
            dataSource,
            recipient: 'field_staff',
            kind: 'profile_sent_back',
            title: 'Profile sent back',
            body: `${workerName} – sent back for correction`,
            resourceType: 'worker',
            resourceId: String(workerId),
        });
    }

    return [worker];
}

export { set_worker_work_status, setWorkerWorkStatusDefinition };
