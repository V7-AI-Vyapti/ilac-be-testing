import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { Placement } from '@entities/placement.entity';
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

export const ListPlacementQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z.enum(['placement_id', 'token']).default('placement_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    worker_id: z.coerce.number().int().positive().optional(),
    job_mela_id: z.coerce.number().int().positive().optional(),
});

export class ListPlacementQueryDto extends createZodDto(
    ListPlacementQuerySchema,
) {}

const LIST_PLACEMENT_SORT_COLUMNS = {
    placement_id: 'placement_id',
    token: 'token',
} as const;

@Injectable()
export class ListPlacementService {
    async list(query: ListPlacementQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.token = ILike(`%${search}%`);
        }
        if (query.worker_id != null) {
            where.worker_id = query.worker_id;
        }
        if (query.job_mela_id != null) {
            where.job_mela_id = query.job_mela_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_PLACEMENT_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'placement_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            Placement.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            Placement.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListPlacementController {
    constructor(private readonly service: ListPlacementService) {}

    @RequirePermission('placement', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/placement',
        tags: ['placement'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'placement list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listPlacement(
        @Query() query: ListPlacementQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'placement list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
