import { getEntityWithName } from '@vyapti/core';
import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    RECORDS_RETURN,
    readId,
    readText,
    requireDataSource,
    toRow,
    updateRow,
    workerOrThrow,
    type Row,
} from './rows.js';
import { ensureWorkerLoginAccount } from './worker_account.js';

const resolveDuplicateDefinition: FunctionDefinition = {
    function_name: 'resolve_duplicate',
    function_description:
        'Keep the existing worker or keep the new one. decision is keep_existing or keep_new.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'worker_id', attribute_data_type: 'number', order: 2 },
        { attribute_name: 'decision', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'reason', attribute_data_type: 'string', order: 4 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function resolve_duplicate(args: {
    dataSource: unknown;
    worker_id: unknown;
    decision: unknown;
    reason: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const workerId = readId({ worker_id: args.worker_id }, 'worker_id');
    const decision = readText({ decision: args.decision }, 'decision');
    const reason = readText({ reason: args.reason }, 'reason');
    const worker = await workerOrThrow(dataSource, workerId);
    const dependentModel = getEntityWithName('dependent', dataSource);
    const dependents = await dependentModel.filter({ worker_id: workerId });

    if (decision === 'keep_existing') {
        for (const dependent of dependents) {
            await dependentModel.deleteByPk(
                readId(toRow(dependent), 'dependent_id'),
            );
        }

        const workerModel = getEntityWithName('worker', dataSource);
        await workerModel.deleteByPk(workerId);
        const matchedId = readId(worker, 'matched_worker_id');

        if (matchedId < 1) {
            return [];
        }

        if (reason.length > 0) {
            await updateRow(dataSource, 'worker', matchedId, {
                duplicate_reason: reason,
            });
        }

        const kept = await workerOrThrow(dataSource, matchedId);

        if (reason.length > 0) {
            kept.duplicate_reason = reason;
        }

        return [kept];
    }

    if (decision === 'keep_new') {
        await updateRow(dataSource, 'worker', workerId, {
            intake_status: 'accepted',
            work_status: 'in_perusal',
            matched_worker_id: 0,
            duplicate_reason: reason,
        });
        worker.intake_status = 'accepted';
        worker.work_status = 'in_perusal';
        worker.matched_worker_id = 0;
        worker.duplicate_reason = reason;
        await ensureWorkerLoginAccount({
            dataSource,
            phone: worker.phone,
            fullName: worker.full_name,
        });
        return [worker];
    }

    throw new Error('decision must be keep_existing or keep_new');
}

export { resolve_duplicate, resolveDuplicateDefinition };
