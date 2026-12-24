import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { EmployerDemand } from '@entities/employer_demand.entity';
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

export const ListEmployerDemandQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['employer_demand_id', 'demand_code'])
        .default('employer_demand_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
});

export class ListEmployerDemandQueryDto extends createZodDto(
    ListEmployerDemandQuerySchema,
) {}

const LIST_EMPLOYER_DEMAND_SORT_COLUMNS = {
    employer_demand_id: 'employer_demand_id',
    demand_code: 'demand_code',
} as const;

@Injectable()
export class ListEmployerDemandService {
    async list(query: ListEmployerDemandQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.demand_code = ILike(`%${search}%`);
        }
        const order = buildAllowedOrder({
            columns: LIST_EMPLOYER_DEMAND_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'employer_demand_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            EmployerDemand.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            EmployerDemand.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListEmployerDemandController {
    constructor(private readonly service: ListEmployerDemandService) {}

    @RequirePermission('employer_demand', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/employer_demand',
        tags: ['employer_demand'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'employer_demand list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listEmployerDemand(
        @Query() query: ListEmployerDemandQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'employer_demand list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
