import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { WorkerUpdate } from '@entities/worker_update.entity';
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

export const ListWorkerUpdateQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['worker_update_id', 'update_code'])
        .default('worker_update_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    worker_id: z.coerce.number().int().positive().optional(),
});

export class ListWorkerUpdateQueryDto extends createZodDto(
    ListWorkerUpdateQuerySchema,
) {}

const LIST_WORKER_UPDATE_SORT_COLUMNS = {
    worker_update_id: 'worker_update_id',
    update_code: 'update_code',
} as const;

@Injectable()
export class ListWorkerUpdateService {
    async list(query: ListWorkerUpdateQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.update_code = ILike(`%${search}%`);
        }
        if (query.worker_id != null) {
            where.worker_id = query.worker_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_WORKER_UPDATE_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'worker_update_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            WorkerUpdate.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            WorkerUpdate.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListWorkerUpdateController {
    constructor(private readonly service: ListWorkerUpdateService) {}

    @RequirePermission('worker_update', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/worker_update',
        tags: ['worker_update'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'worker_update list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listWorkerUpdate(
        @Query() query: ListWorkerUpdateQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'worker_update list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
