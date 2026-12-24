import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { Referral } from '@entities/referral.entity';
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

export const ListReferralQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z.enum(['referral_id', 'dependent_name']).default('referral_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    worker_id: z.coerce.number().int().positive().optional(),
});

export class ListReferralQueryDto extends createZodDto(
    ListReferralQuerySchema,
) {}

const LIST_REFERRAL_SORT_COLUMNS = {
    referral_id: 'referral_id',
    dependent_name: 'dependent_name',
} as const;

@Injectable()
export class ListReferralService {
    async list(query: ListReferralQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.dependent_name = ILike(`%${search}%`);
        }
        if (query.worker_id != null) {
            where.worker_id = query.worker_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_REFERRAL_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'referral_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            Referral.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            Referral.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListReferralController {
    constructor(private readonly service: ListReferralService) {}

    @RequirePermission('referral', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/referral',
        tags: ['referral'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'referral list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listReferral(
        @Query() query: ListReferralQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'referral list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
