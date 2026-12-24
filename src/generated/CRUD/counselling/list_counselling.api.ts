import { Controller, Inject, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { list_counselling_cases } from '@vyapti/ilac-function-registry';
import { DataSource } from 'typeorm';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import {
    buildAllowedOrder,
    normalizeSearch,
    resolvePagination,
} from '@vulcan/shared/utils/list-query';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const ListCounsellingQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['counselling_id', 'counsellor_name'])
        .default('counselling_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    worker_id: z.coerce.number().int().positive().optional(),
    dependent_id: z.coerce.number().int().positive().optional(),
});

export class ListCounsellingQueryDto extends createZodDto(
    ListCounsellingQuerySchema,
) {}

@Injectable()
export class ListCounsellingService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async list(query: ListCounsellingQueryDto) {
        return list_counselling_cases({
            dataSource: this.dataSource,
            page: query.page,
            limit: query.limit,
            search: query.search,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            worker_id: query.worker_id,
            dependent_id: query.dependent_id,
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListCounsellingController {
    constructor(private readonly service: ListCounsellingService) {}

    @RequirePermission('counselling', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/counselling',
        tags: ['counselling'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'counselling list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listCounselling(
        @Query() query: ListCounsellingQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'counselling list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
