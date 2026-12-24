import { getEntityWithName } from '@vyapti/core';
import type { FunctionDefinition } from '@vyapti/core/function-library';
import type { DataSource } from 'typeorm';
import {
    RECORDS_RETURN,
    nowText,
    readId,
    readText,
    requireDataSource,
    toRow,
    type Row,
} from './rows.js';
import { readWorkStatus } from './work_status.js';

const DEFAULT_ASSIGNMENT = {
    assignment_key: 'ntr',
    project_label: 'Digital ILAC – NTR',
    district: 'NTR',
    worker_target: 120,
    household_target: 100,
    family_target: 400,
};

const readStaffHomeDefinition: FunctionDefinition = {
    function_name: 'read_staff_home',
    function_description:
        'Count field-staff work and enrolment progress for the home screen.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'assignment_key',
            attribute_data_type: 'string',
            order: 2,
        },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

function percentOf(count: number, target: number): number {
    if (target < 1) {
        return 0;
    }

    return Math.round((count / target) * 100);
}

function pickAssignment(rows: Row[], assignmentKey: string): Row {
    if (assignmentKey.length > 0) {
        for (const row of rows) {
            if (readText(row, 'assignment_key') === assignmentKey) {
                return row;
            }
        }

        throw new Error(`assignment ${assignmentKey} was not found`);
    }

    if (rows.length > 0) {
        return rows[0];
    }

    return { ...DEFAULT_ASSIGNMENT };
}

function isHousehold(worker: Row): boolean {
    return readText(worker, 'intake_status') !== 'duplicate';
}

function readFkId(row: Row, key: string): number {
    const value = row[key];

    if (typeof value === 'number' || typeof value === 'string') {
        return readId(row, key);
    }

    if (value && typeof value === 'object' && !Array.isArray(value)) {
        const nested = value as Row;
        const nestedId = readId(nested, key);

        if (nestedId > 0) {
            return nestedId;
        }

        return readId(nested, 'id');
    }

    return 0;
}

async function loadEntityRows(
    dataSource: DataSource,
    entityName: string,
): Promise<Row[]> {
    const model = getEntityWithName(entityName, dataSource);
    const rows = await model.filter({});
    const mapped: Row[] = [];

    for (const row of rows) {
        mapped.push(toRow(row));
    }

    return mapped;
}

async function countFamilyMembers(args: {
    dataSource: DataSource;
    householdIds: Set<number>;
}): Promise<number> {
    const dependents = await loadEntityRows(args.dataSource, 'dependent');
    let linked = 0;
    let unlinked = 0;

    for (const dependent of dependents) {
        const workerId = readFkId(dependent, 'worker_id');

        if (workerId < 1) {
            unlinked += 1;
            continue;
        }

        if (args.householdIds.has(workerId)) {
            linked += 1;
        }
    }

    if (linked === 0 && unlinked === dependents.length) {
        return dependents.length;
    }

    return linked;
}

async function read_staff_home(args: {
    dataSource: unknown;
    assignment_key: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const assignmentKey = readText(
        { assignment_key: args.assignment_key },
        'assignment_key',
    );
    const assignment = pickAssignment(
        await loadEntityRows(dataSource, 'staff_assignment'),
        assignmentKey,
    );
    const workers = await loadEntityRows(dataSource, 'worker');

    let committed = 0;
    let inPerusal = 0;
    let unfinished = 0;
    let sentBack = 0;
    let households = 0;
    const householdIds = new Set<number>();

    for (const worker of workers) {
        if (!isHousehold(worker)) {
            continue;
        }

        households += 1;
        householdIds.add(readFkId(worker, 'worker_id'));

        const status = readWorkStatus(worker);

        if (status === 'committed') {
            committed += 1;
        } else if (status === 'in_perusal') {
            inPerusal += 1;
        } else if (status === 'sent_back') {
            sentBack += 1;
        } else {
            unfinished += 1;
        }
    }

    const familyMembers = await countFamilyMembers({
        dataSource,
        householdIds,
    });

    const workerTarget =
        readId(assignment, 'worker_target') || DEFAULT_ASSIGNMENT.worker_target;
    const householdTarget =
        readId(assignment, 'household_target') ||
        DEFAULT_ASSIGNMENT.household_target;
    const familyTarget =
        readId(assignment, 'family_target') || DEFAULT_ASSIGNMENT.family_target;

    return [
        {
            assignment_key:
                readText(assignment, 'assignment_key') ||
                DEFAULT_ASSIGNMENT.assignment_key,
            project_label:
                readText(assignment, 'project_label') ||
                DEFAULT_ASSIGNMENT.project_label,
            district:
                readText(assignment, 'district') || DEFAULT_ASSIGNMENT.district,
            committed_count: committed,
            committed_target: workerTarget,
            committed_percent: percentOf(committed, workerTarget),
            in_perusal_count: inPerusal,
            unfinished_count: unfinished,
            sent_back_count: sentBack,
            workers_count: households,
            workers_target: workerTarget,
            households_count: households,
            households_target: householdTarget,
            family_members_count: familyMembers,
            family_members_target: familyTarget,
            as_of: nowText(),
        },
    ];
}

export { read_staff_home, readStaffHomeDefinition };
