import { getEntityWithName } from '@vyapti/core';
import type { FunctionDefinition } from '@vyapti/core/function-library';
import { ILike } from 'typeorm';
import { caseView, rowFromEntity } from './counselling_case.js';
import {
    RECORDS_RETURN,
    readId,
    readText,
    requireDataSource,
    type Row,
} from './rows.js';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;
const COUNSELLING_RELATIONS = {
    worker_id: true,
    dependent_id: true,
} as const;

type ListCounsellingCasesResult = {
    items: Row[];
    total: number;
    pagination: {
        page: number;
        limit: number;
        skip: number;
        take: number;
    };
};

function readPositiveInt(value: unknown, fallback: number): number {
    const parsed = typeof value === 'number' ? value : Number(value);

    if (!Number.isFinite(parsed) || parsed < 1) {
        return fallback;
    }

    return Math.trunc(parsed);
}

function resolveSortBy(value: unknown): 'counselling_id' | 'counsellor_name' {
    if (readText({ sortBy: value }, 'sortBy') === 'counsellor_name') {
        return 'counsellor_name';
    }

    return 'counselling_id';
}

function resolveSortOrder(value: unknown): 'ASC' | 'DESC' {
    if (readText({ sortOrder: value }, 'sortOrder').toUpperCase() === 'ASC') {
        return 'ASC';
    }

    return 'DESC';
}

async function list_counselling_cases(args: {
    dataSource: unknown;
    page?: unknown;
    limit?: unknown;
    search?: unknown;
    sortBy?: unknown;
    sortOrder?: unknown;
    worker_id?: unknown;
    dependent_id?: unknown;
}): Promise<ListCounsellingCasesResult> {
    const dataSource = requireDataSource(args.dataSource);
    const page = readPositiveInt(args.page, DEFAULT_PAGE);
    const limit = Math.min(
        readPositiveInt(args.limit, DEFAULT_LIMIT),
        MAX_LIMIT,
    );
    const pagination = {
        page,
        limit,
        skip: (page - 1) * limit,
        take: limit,
    };
    const where: Record<string, unknown> = {};
    const search = readText({ search: args.search }, 'search');
    const workerId = readId({ worker_id: args.worker_id }, 'worker_id');
    const dependentId = readId(
        { dependent_id: args.dependent_id },
        'dependent_id',
    );
    const model = getEntityWithName('counselling', dataSource);

    if (search.length > 0) {
        where.counsellor_name = ILike(`%${search}%`);
    }

    if (workerId > 0) {
        where.worker_id = workerId;
    }

    if (dependentId > 0) {
        where.dependent_id = dependentId;
    }

    const rows = await model.filter(where, {
        order: { [resolveSortBy(args.sortBy)]: resolveSortOrder(args.sortOrder) },
        skip: pagination.skip,
        take: pagination.take,
        relations: COUNSELLING_RELATIONS,
    });
    const total = await model.countOf(where);
    const items: Row[] = [];

    for (const row of rows) {
        items.push(
            await caseView({
                dataSource,
                counselling: rowFromEntity(row),
            }),
        );
    }

    return { items, total, pagination };
}

const listCounsellingCasesDefinition: FunctionDefinition = {
    function_name: 'list_counselling_cases',
    function_description:
        'List counselling cases with next milestone, final status, and chip.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'page', attribute_data_type: 'number', order: 2 },
        { attribute_name: 'limit', attribute_data_type: 'number', order: 3 },
        { attribute_name: 'search', attribute_data_type: 'string', order: 4 },
        { attribute_name: 'sortBy', attribute_data_type: 'string', order: 5 },
        { attribute_name: 'sortOrder', attribute_data_type: 'string', order: 6 },
        { attribute_name: 'worker_id', attribute_data_type: 'number', order: 7 },
        {
            attribute_name: 'dependent_id',
            attribute_data_type: 'number',
            order: 8,
        },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function list_counselling_cases_records(args: {
    dataSource: unknown;
    page?: unknown;
    limit?: unknown;
    search?: unknown;
    sortBy?: unknown;
    sortOrder?: unknown;
    worker_id?: unknown;
    dependent_id?: unknown;
}): Promise<Row[]> {
    return [await list_counselling_cases(args)];
}

export {
    list_counselling_cases,
    list_counselling_cases_records,
    listCounsellingCasesDefinition,
};
export type { ListCounsellingCasesResult };
