import { getEntityWithName } from '@vyapti/core';
import type { DataSource } from 'typeorm';
import { readFkId } from './mis_scope.js';
import { readId, readText, toRow, type Row } from './rows.js';

function dependentSort(left: Row, right: Row): number {
    return readId(left, 'dependent_id') - readId(right, 'dependent_id');
}

function uniqueDependents(rows: Row[]): Row[] {
    const ordered = [...rows];
    ordered.sort(dependentSort);
    const seen = new Set<string>();
    const unique: Row[] = [];

    for (const row of ordered) {
        const key = `${readText(row, 'full_name')}|${readText(row, 'relationship')}`;

        if (seen.has(key)) {
            continue;
        }

        seen.add(key);
        unique.push(row);
    }

    return unique;
}

function familyMemberCount(dependents: Row[]): number {
    return 1 + uniqueDependents(dependents).length;
}

function dependentsForWorker(dependents: Row[], workerId: number): Row[] {
    const matched: Row[] = [];

    for (const dependent of dependents) {
        if (readFkId(dependent, 'worker_id') === workerId) {
            matched.push(dependent);
        }
    }

    return matched;
}

async function loadDependentsForWorker(args: {
    dataSource: DataSource;
    workerId: number;
}): Promise<Row[]> {
    const model = getEntityWithName('dependent', args.dataSource);
    const rows = await model.filter({ worker_id: args.workerId });
    const mapped: Row[] = [];

    for (const row of rows) {
        mapped.push(toRow(row));
    }

    return mapped;
}

function householdMembers(args: { worker: Row; dependents: Row[] }): Row[] {
    const members: Row[] = [
        {
            member_key: 'self',
            dependent_id: null,
            full_name: readText(args.worker, 'full_name'),
            relationship: 'Self',
            age: readId(args.worker, 'age') || Number(args.worker.age) || 0,
            education: readText(args.worker, 'education'),
            occupation: '',
            school: '',
            is_self: true,
        },
    ];

    for (const dependent of uniqueDependents(args.dependents)) {
        const dependentId = readId(dependent, 'dependent_id');
        members.push({
            member_key: `d${String(dependentId)}`,
            dependent_id: dependentId,
            full_name: readText(dependent, 'full_name'),
            relationship: readText(dependent, 'relationship'),
            age: readId(dependent, 'age') || Number(dependent.age) || 0,
            education: readText(dependent, 'education'),
            occupation: readText(dependent, 'occupation'),
            school: readText(dependent, 'school'),
            is_self: false,
        });
    }

    return members;
}

export {
    dependentsForWorker,
    familyMemberCount,
    householdMembers,
    loadDependentsForWorker,
    uniqueDependents,
};
