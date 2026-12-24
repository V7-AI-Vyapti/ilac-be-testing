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

const DAYS = ['Mon', 'Tue', 'Wed'] as const;
const HALL_LIMIT: Record<(typeof DAYS)[number], number> = {
    Mon: 2,
    Tue: 2,
    Wed: 1,
};

type Batch = {
    id: number;
    code: string;
    assessor: string;
    allowed: string[];
    after: string;
};

const proposeBatchScheduleDefinition: FunctionDefinition = {
    function_name: 'propose_batch_schedule',
    function_description:
        'Propose a day for each assessment batch. The officer confirms the proposal.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

function readBatches(rows: Row[]): Batch[] {
    const batches: Batch[] = [];

    for (const row of rows) {
        const allowed: string[] = [];

        for (const day of readText(row, 'allowed_days').split(',')) {
            const trimmed = day.trim();

            if (trimmed) {
                allowed.push(trimmed);
            }
        }

        batches.push({
            id: readId(row, 'assessment_batch_id'),
            code: readText(row, 'batch_code'),
            assessor: readText(row, 'assessor'),
            allowed,
            after: readText(row, 'after_batch'),
        });
    }

    batches.sort(function byDomain(left, right) {
        return left.allowed.length - right.allowed.length;
    });
    return batches;
}

function dayIndex(day: string): number {
    for (let index = 0; index < DAYS.length; index += 1) {
        if (DAYS[index] === day) {
            return index;
        }
    }

    return -1;
}

function fits(
    batch: Batch,
    day: string,
    assigned: Map<string, string>,
    batches: Batch[],
): boolean {
    let hall = 0;

    for (const other of batches) {
        const otherDay = assigned.get(other.code);

        if (!otherDay) {
            continue;
        }

        if (otherDay === day) {
            hall += 1;
        }

        if (other.assessor === batch.assessor && otherDay === day) {
            return false;
        }
    }

    if (hall >= HALL_LIMIT[day as (typeof DAYS)[number]]) {
        return false;
    }

    if (batch.after) {
        const earlier = assigned.get(batch.after);

        if (earlier && dayIndex(earlier) >= dayIndex(day)) {
            return false;
        }
    }

    for (const other of batches) {
        if (other.after !== batch.code) {
            continue;
        }

        const later = assigned.get(other.code);

        if (later && dayIndex(day) >= dayIndex(later)) {
            return false;
        }
    }

    return true;
}

function search(
    batches: Batch[],
    index: number,
    assigned: Map<string, string>,
): boolean {
    if (index >= batches.length) {
        return true;
    }

    const batch = batches[index];

    for (const day of batch.allowed) {
        if (!fits(batch, day, assigned, batches)) {
            continue;
        }

        assigned.set(batch.code, day);

        if (search(batches, index + 1, assigned)) {
            return true;
        }

        assigned.delete(batch.code);
    }

    return false;
}

async function propose_batch_schedule(args: {
    dataSource: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const rows = await loadRows(dataSource, 'assessment_batch');
    const batches = readBatches(rows);

    if (batches.length === 0) {
        throw new Error('load the assessment batches first');
    }

    const assigned = new Map<string, string>();

    if (!search(batches, 0, assigned)) {
        throw new Error(
            'no schedule fits the hall, the assessors, and the batch limits',
        );
    }

    const proposed: Row[] = [];

    for (const row of rows) {
        const code = readText(row, 'batch_code');
        const day = assigned.get(code) ?? '';
        const id = readId(row, 'assessment_batch_id');

        await updateRow(dataSource, 'assessment_batch', id, {
            scheduled_day: day,
            schedule_status: 'proposed',
            conflict_note: '',
        });
        row.scheduled_day = day;
        row.schedule_status = 'proposed';
        proposed.push(row);
    }

    return proposed;
}

export { propose_batch_schedule, proposeBatchScheduleDefinition };
