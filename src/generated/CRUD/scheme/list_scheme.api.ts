import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { Scheme } from '@entities/scheme.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ILike, IsNull } from 'typeorm';
import {
    buildAllowedOrder,
    normalizeSearch,
    resolvePagination,
} from '@vulcan/shared/utils/list-query';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const ListSchemeQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z.enum(['scheme_id', 'scheme_code']).default('scheme_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
});

export class ListSchemeQueryDto extends createZodDto(ListSchemeQuerySchema) {}

const LIST_SCHEME_SORT_COLUMNS = {
    scheme_id: 'scheme_id',
    scheme_code: 'scheme_code',
} as const;

@Injectable()
export class ListSchemeService {
    async list(query: ListSchemeQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {
            deleted_at: IsNull(),
        };
        if (search) {
            where.scheme_code = ILike(`%${search}%`);
        }
        const order = buildAllowedOrder({
            columns: LIST_SCHEME_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'scheme_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            Scheme.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            Scheme.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListSchemeController {
    constructor(private readonly service: ListSchemeService) {}

    @RequirePermission('scheme', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/scheme',
        tags: ['scheme'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'scheme list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listScheme(
        @Query() query: ListSchemeQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'scheme list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
