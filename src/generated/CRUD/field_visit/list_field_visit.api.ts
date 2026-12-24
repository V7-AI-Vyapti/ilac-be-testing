import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { FieldVisit } from '@entities/field_visit.entity';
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

export const ListFieldVisitQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z.enum(['field_visit_id', 'client_id']).default('field_visit_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    worker_id: z.coerce.number().int().positive().optional(),
    worksite_id: z.coerce.number().int().positive().optional(),
});

export class ListFieldVisitQueryDto extends createZodDto(
    ListFieldVisitQuerySchema,
) {}

const LIST_FIELD_VISIT_SORT_COLUMNS = {
    field_visit_id: 'field_visit_id',
    client_id: 'client_id',
} as const;

@Injectable()
export class ListFieldVisitService {
    async list(query: ListFieldVisitQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.client_id = ILike(`%${search}%`);
        }
        if (query.worker_id != null) {
            where.worker_id = query.worker_id;
        }
        if (query.worksite_id != null) {
            where.worksite_id = query.worksite_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_FIELD_VISIT_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'field_visit_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            FieldVisit.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            FieldVisit.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListFieldVisitController {
    constructor(private readonly service: ListFieldVisitService) {}

    @RequirePermission('field_visit', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/field_visit',
        tags: ['field_visit'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'field_visit list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listFieldVisit(
        @Query() query: ListFieldVisitQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'field_visit list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
