import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { JobInterest } from '@entities/job_interest.entity';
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

export const ListJobInterestQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['job_interest_id', 'interest_code'])
        .default('job_interest_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    worker_id: z.coerce.number().int().positive().optional(),
});

export class ListJobInterestQueryDto extends createZodDto(
    ListJobInterestQuerySchema,
) {}

const LIST_JOB_INTEREST_SORT_COLUMNS = {
    job_interest_id: 'job_interest_id',
    interest_code: 'interest_code',
} as const;

@Injectable()
export class ListJobInterestService {
    async list(query: ListJobInterestQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.interest_code = ILike(`%${search}%`);
        }
        if (query.worker_id != null) {
            where.worker_id = query.worker_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_JOB_INTEREST_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'job_interest_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            JobInterest.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            JobInterest.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListJobInterestController {
    constructor(private readonly service: ListJobInterestService) {}

    @RequirePermission('job_interest', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/job_interest',
        tags: ['job_interest'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'job_interest list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listJobInterest(
        @Query() query: ListJobInterestQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'job_interest list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
