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

const savePlanDefinition: FunctionDefinition = {
    function_name: 'save_plan',
    function_description: 'Save the development plan on the worker.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'worker_id', attribute_data_type: 'number', order: 2 },
        { attribute_name: 'plan', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'otp', attribute_data_type: 'string', order: 4 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function save_plan(args: {
    dataSource: unknown;
    worker_id: unknown;
    plan: unknown;
    otp: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const workerId = readId({ worker_id: args.worker_id }, 'worker_id');
    const plan = readText({ plan: args.plan }, 'plan');
    const otp = readText({ otp: args.otp }, 'otp');
    const worker = await workerOrThrow(dataSource, workerId);

    await updateRow(dataSource, 'worker', workerId, { plan, plan_otp: otp });
    worker.plan = plan;
    worker.plan_otp = otp;

    await notifyDemoUser({
        dataSource,
        recipient: 'field_staff',
        kind: 'plan_agreed',
        title: 'Development plan agreed',
        body: `${readText(worker, 'full_name')} agreed by OTP · SMS sent`,
        resourceType: 'worker',
        resourceId: String(workerId),
    });

    return [worker];
}

export { save_plan, savePlanDefinition };
