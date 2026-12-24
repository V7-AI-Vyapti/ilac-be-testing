import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { CounsellingChange } from '@entities/counselling_change.entity';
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

export const ListCounsellingChangeQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['counselling_change_id', 'action'])
        .default('counselling_change_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    worker_id: z.coerce.number().int().positive().optional(),
});

export class ListCounsellingChangeQueryDto extends createZodDto(
    ListCounsellingChangeQuerySchema,
) {}

const LIST_COUNSELLING_CHANGE_SORT_COLUMNS = {
    counselling_change_id: 'counselling_change_id',
    action: 'action',
} as const;

@Injectable()
export class ListCounsellingChangeService {
    async list(query: ListCounsellingChangeQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.action = ILike(`%${search}%`);
        }
        if (query.worker_id != null) {
            where.worker_id = query.worker_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_COUNSELLING_CHANGE_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'counselling_change_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            CounsellingChange.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            CounsellingChange.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListCounsellingChangeController {
    constructor(private readonly service: ListCounsellingChangeService) {}

    @RequirePermission('counselling_change', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/counselling_change',
        tags: ['counselling_change'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'counselling_change list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listCounsellingChange(
        @Query() query: ListCounsellingChangeQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'counselling_change list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
