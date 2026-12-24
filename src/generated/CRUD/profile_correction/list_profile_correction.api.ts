import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { ProfileCorrection } from '@entities/profile_correction.entity';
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

export const ListProfileCorrectionQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['profile_correction_id', 'correction_code'])
        .default('profile_correction_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    worker_id: z.coerce.number().int().positive().optional(),
});

export class ListProfileCorrectionQueryDto extends createZodDto(
    ListProfileCorrectionQuerySchema,
) {}

const LIST_PROFILE_CORRECTION_SORT_COLUMNS = {
    profile_correction_id: 'profile_correction_id',
    correction_code: 'correction_code',
} as const;

@Injectable()
export class ListProfileCorrectionService {
    async list(query: ListProfileCorrectionQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.correction_code = ILike(`%${search}%`);
        }
        if (query.worker_id != null) {
            where.worker_id = query.worker_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_PROFILE_CORRECTION_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'profile_correction_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            ProfileCorrection.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            ProfileCorrection.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListProfileCorrectionController {
    constructor(private readonly service: ListProfileCorrectionService) {}

    @RequirePermission('profile_correction', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/profile_correction',
        tags: ['profile_correction'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'profile_correction list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listProfileCorrection(
        @Query() query: ListProfileCorrectionQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'profile_correction list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
