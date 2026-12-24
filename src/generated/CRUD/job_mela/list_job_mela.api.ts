import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { JobMela } from '@entities/job_mela.entity';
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

export const ListJobMelaQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z.enum(['job_mela_id', 'mela_date']).default('job_mela_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
});

export class ListJobMelaQueryDto extends createZodDto(ListJobMelaQuerySchema) {}

const LIST_JOB_MELA_SORT_COLUMNS = {
    job_mela_id: 'job_mela_id',
    mela_date: 'mela_date',
} as const;

@Injectable()
export class ListJobMelaService {
    async list(query: ListJobMelaQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.mela_date = ILike(`%${search}%`);
        }
        const order = buildAllowedOrder({
            columns: LIST_JOB_MELA_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'job_mela_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            JobMela.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            JobMela.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListJobMelaController {
    constructor(private readonly service: ListJobMelaService) {}

    @RequirePermission('job_mela', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/job_mela',
        tags: ['job_mela'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'job_mela list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listJobMela(
        @Query() query: ListJobMelaQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'job_mela list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
