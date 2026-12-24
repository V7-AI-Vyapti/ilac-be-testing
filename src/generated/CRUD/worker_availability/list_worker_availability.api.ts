import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { WorkerAvailability } from '@entities/worker_availability.entity';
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

export const ListWorkerAvailabilityQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['worker_availability_id', 'mode'])
        .default('worker_availability_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    worker_id: z.coerce.number().int().positive().optional(),
});

export class ListWorkerAvailabilityQueryDto extends createZodDto(
    ListWorkerAvailabilityQuerySchema,
) {}

const LIST_WORKER_AVAILABILITY_SORT_COLUMNS = {
    worker_availability_id: 'worker_availability_id',
    mode: 'mode',
} as const;

@Injectable()
export class ListWorkerAvailabilityService {
    async list(query: ListWorkerAvailabilityQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.mode = ILike(`%${search}%`);
        }
        if (query.worker_id != null) {
            where.worker_id = query.worker_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_WORKER_AVAILABILITY_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'worker_availability_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            WorkerAvailability.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            WorkerAvailability.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListWorkerAvailabilityController {
    constructor(private readonly service: ListWorkerAvailabilityService) {}

    @RequirePermission('worker_availability', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/worker_availability',
        tags: ['worker_availability'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'worker_availability list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listWorkerAvailability(
        @Query() query: ListWorkerAvailabilityQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'worker_availability list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
