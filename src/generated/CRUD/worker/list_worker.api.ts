import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { Worker } from '@entities/worker.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ILike } from 'typeorm';
import {
    buildAllowedOrder,
    normalizeSearch,
    resolvePagination,
} from '@vulcan/shared/utils/list-query';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const ListWorkerQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z.enum(['worker_id', 'full_name']).default('worker_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
});

export class ListWorkerQueryDto extends createZodDto(ListWorkerQuerySchema) {}

const LIST_WORKER_SORT_COLUMNS = {
    worker_id: 'worker_id',
    full_name: 'full_name',
} as const;

@Injectable()
export class ListWorkerService {
    async list(query: ListWorkerQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.full_name = ILike(`%${search}%`);
        }
        const order = buildAllowedOrder({
            columns: LIST_WORKER_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'worker_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            Worker.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            Worker.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListWorkerController {
    constructor(private readonly service: ListWorkerService) {}

    @RequirePermission('worker', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/worker',
        tags: ['worker'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'worker list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listWorker(
        @Query() query: ListWorkerQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'worker list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
