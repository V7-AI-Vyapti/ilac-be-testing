import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { Qualification } from '@entities/qualification.entity';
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

export const ListQualificationQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['qualification_id', 'qualification_code'])
        .default('qualification_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
});

export class ListQualificationQueryDto extends createZodDto(
    ListQualificationQuerySchema,
) {}

const LIST_QUALIFICATION_SORT_COLUMNS = {
    qualification_id: 'qualification_id',
    qualification_code: 'qualification_code',
} as const;

@Injectable()
export class ListQualificationService {
    async list(query: ListQualificationQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.qualification_code = ILike(`%${search}%`);
        }
        const order = buildAllowedOrder({
            columns: LIST_QUALIFICATION_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'qualification_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            Qualification.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            Qualification.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListQualificationController {
    constructor(private readonly service: ListQualificationService) {}

    @RequirePermission('qualification', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/qualification',
        tags: ['qualification'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'qualification list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listQualification(
        @Query() query: ListQualificationQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'qualification list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
