import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    familyMemberCount,
    householdMembers,
    loadDependentsForWorker,
} from './household_view.js';
import { writeAudit } from './mis_scope.js';
import {
    RECORDS_RETURN,
    readId,
    readText,
    requireDataSource,
    workerOrThrow,
    type Row,
} from './rows.js';

const listWorkerHouseholdDefinition: FunctionDefinition = {
    function_name: 'list_worker_household',
    function_description:
        'List a worker and unique dependents, with the worker as Self.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'worker_id', attribute_data_type: 'number', order: 2 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

function requireWorkerId(value: unknown): number {
    const parsed = typeof value === 'number' ? value : Number(value);

    if (!Number.isFinite(parsed) || parsed < 1) {
        throw new Error('worker_id must be a number');
    }

    return Math.trunc(parsed);
}

async function list_worker_household(args: {
    dataSource: unknown;
    worker_id: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const workerId = requireWorkerId(args.worker_id);
    let worker: Row;

    try {
        worker = await workerOrThrow(dataSource, workerId);
    } catch (error) {
        await writeAudit({
            dataSource,
            actor: 'staff',
            role: 'staff',
            action: 'Viewed',
            recordType: 'worker_household',
            recordId: String(workerId),
            detail: 'family_member_count=0',
            district: 'NTR',
            result: 'Denied',
        });
        throw error;
    }

    const dependents = await loadDependentsForWorker({
        dataSource,
        workerId,
    });
    const count = familyMemberCount(dependents);
    const members = householdMembers({ worker, dependents });

    await writeAudit({
        dataSource,
        actor: 'staff',
        role: 'staff',
        action: 'Viewed',
        recordType: 'worker_household',
        recordId: String(workerId),
        detail: `family_member_count=${String(count)}`,
        district: readText(worker, 'district') || 'NTR',
        result: 'Allowed',
    });

    return [
        {
            worker_id: readId(worker, 'worker_id') || workerId,
            family_member_count: count,
            members,
        },
    ];
}

export { list_worker_household, listWorkerHouseholdDefinition };
