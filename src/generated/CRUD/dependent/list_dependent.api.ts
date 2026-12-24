import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { Dependent } from '@entities/dependent.entity';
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

export const ListDependentQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z.enum(['dependent_id', 'full_name']).default('dependent_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    worker_id: z.coerce.number().int().positive().optional(),
});

export class ListDependentQueryDto extends createZodDto(
    ListDependentQuerySchema,
) {}

const LIST_DEPENDENT_SORT_COLUMNS = {
    dependent_id: 'dependent_id',
    full_name: 'full_name',
} as const;

@Injectable()
export class ListDependentService {
    async list(query: ListDependentQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.full_name = ILike(`%${search}%`);
        }
        if (query.worker_id != null) {
            where.worker_id = query.worker_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_DEPENDENT_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'dependent_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            Dependent.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            Dependent.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListDependentController {
    constructor(private readonly service: ListDependentService) {}

    @RequirePermission('dependent', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/dependent',
        tags: ['dependent'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'dependent list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listDependent(
        @Query() query: ListDependentQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'dependent list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
