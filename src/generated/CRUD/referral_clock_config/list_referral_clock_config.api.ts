import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { ReferralClockConfig } from '@entities/referral_clock_config.entity';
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

export const ListReferralClockConfigQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['referral_clock_config_id', 'updated_at', 'updated_by'])
        .default('referral_clock_config_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
});

export class ListReferralClockConfigQueryDto extends createZodDto(
    ListReferralClockConfigQuerySchema,
) {}

const LIST_REFERRAL_CLOCK_CONFIG_SORT_COLUMNS = {
    referral_clock_config_id: 'referral_clock_config_id',
    updated_at: 'updated_at',
    updated_by: 'updated_by',
} as const;

@Injectable()
export class ListReferralClockConfigService {
    async list(query: ListReferralClockConfigQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.updated_by = ILike(`%${search}%`);
        }
        const order = buildAllowedOrder({
            columns: LIST_REFERRAL_CLOCK_CONFIG_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'referral_clock_config_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            ReferralClockConfig.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            ReferralClockConfig.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListReferralClockConfigController {
    constructor(private readonly service: ListReferralClockConfigService) {}

    @RequirePermission('referral_clock_config', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/referral_clock_config',
        tags: ['referral_clock_config'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'referral_clock_config list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listReferralClockConfig(
        @Query() query: ListReferralClockConfigQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'referral_clock_config list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
