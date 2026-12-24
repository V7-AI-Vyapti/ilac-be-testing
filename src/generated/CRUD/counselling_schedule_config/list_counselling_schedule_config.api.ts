import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { CounsellingScheduleConfig } from '@entities/counselling_schedule_config.entity';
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

export const ListCounsellingScheduleConfigQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['counselling_schedule_config_id', 'configuration_code'])
        .default('counselling_schedule_config_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
});

export class ListCounsellingScheduleConfigQueryDto extends createZodDto(
    ListCounsellingScheduleConfigQuerySchema,
) {}

const LIST_COUNSELLING_SCHEDULE_CONFIG_SORT_COLUMNS = {
    counselling_schedule_config_id: 'counselling_schedule_config_id',
    configuration_code: 'configuration_code',
} as const;

@Injectable()
export class ListCounsellingScheduleConfigService {
    async list(query: ListCounsellingScheduleConfigQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.configuration_code = ILike(`%${search}%`);
        }
        const order = buildAllowedOrder({
            columns: LIST_COUNSELLING_SCHEDULE_CONFIG_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'counselling_schedule_config_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            CounsellingScheduleConfig.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            CounsellingScheduleConfig.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListCounsellingScheduleConfigController {
    constructor(
        private readonly service: ListCounsellingScheduleConfigService,
    ) {}

    @RequirePermission('counselling_schedule_config', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/counselling_schedule_config',
        tags: ['counselling_schedule_config'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'counselling_schedule_config list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listCounsellingScheduleConfig(
        @Query() query: ListCounsellingScheduleConfigQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'counselling_schedule_config list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
