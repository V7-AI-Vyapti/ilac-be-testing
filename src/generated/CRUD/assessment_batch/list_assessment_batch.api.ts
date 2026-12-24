import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { AssessmentBatch } from '@entities/assessment_batch.entity';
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

export const ListAssessmentBatchQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['assessment_batch_id', 'batch_code'])
        .default('assessment_batch_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
});

export class ListAssessmentBatchQueryDto extends createZodDto(
    ListAssessmentBatchQuerySchema,
) {}

const LIST_ASSESSMENT_BATCH_SORT_COLUMNS = {
    assessment_batch_id: 'assessment_batch_id',
    batch_code: 'batch_code',
} as const;

@Injectable()
export class ListAssessmentBatchService {
    async list(query: ListAssessmentBatchQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.batch_code = ILike(`%${search}%`);
        }
        const order = buildAllowedOrder({
            columns: LIST_ASSESSMENT_BATCH_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'assessment_batch_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            AssessmentBatch.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            AssessmentBatch.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListAssessmentBatchController {
    constructor(private readonly service: ListAssessmentBatchService) {}

    @RequirePermission('assessment_batch', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/assessment_batch',
        tags: ['assessment_batch'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'assessment_batch list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listAssessmentBatch(
        @Query() query: ListAssessmentBatchQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'assessment_batch list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
