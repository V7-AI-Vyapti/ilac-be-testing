import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { Worksite } from '@entities/worksite.entity';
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

export const ListWorksiteQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z.enum(['worksite_id', 'worksite_code']).default('worksite_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
});

export class ListWorksiteQueryDto extends createZodDto(
    ListWorksiteQuerySchema,
) {}

const LIST_WORKSITE_SORT_COLUMNS = {
    worksite_id: 'worksite_id',
    worksite_code: 'worksite_code',
} as const;

@Injectable()
export class ListWorksiteService {
    async list(query: ListWorksiteQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.worksite_code = ILike(`%${search}%`);
        }
        const order = buildAllowedOrder({
            columns: LIST_WORKSITE_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'worksite_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            Worksite.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            Worksite.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListWorksiteController {
    constructor(private readonly service: ListWorksiteService) {}

    @RequirePermission('worksite', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/worksite',
        tags: ['worksite'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'worksite list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listWorksite(
        @Query() query: ListWorksiteQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'worksite list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
