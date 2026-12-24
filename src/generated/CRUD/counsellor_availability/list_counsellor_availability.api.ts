import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { CounsellorAvailability } from '@entities/counsellor_availability.entity';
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

export const ListCounsellorAvailabilityQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['counsellor_availability_id', 'counsellor_name'])
        .default('counsellor_availability_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
});

export class ListCounsellorAvailabilityQueryDto extends createZodDto(
    ListCounsellorAvailabilityQuerySchema,
) {}

const LIST_COUNSELLOR_AVAILABILITY_SORT_COLUMNS = {
    counsellor_availability_id: 'counsellor_availability_id',
    counsellor_name: 'counsellor_name',
} as const;

@Injectable()
export class ListCounsellorAvailabilityService {
    async list(query: ListCounsellorAvailabilityQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.counsellor_name = ILike(`%${search}%`);
        }
        const order = buildAllowedOrder({
            columns: LIST_COUNSELLOR_AVAILABILITY_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'counsellor_availability_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            CounsellorAvailability.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            CounsellorAvailability.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListCounsellorAvailabilityController {
    constructor(private readonly service: ListCounsellorAvailabilityService) {}

    @RequirePermission('counsellor_availability', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/counsellor_availability',
        tags: ['counsellor_availability'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'counsellor_availability list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listCounsellorAvailability(
        @Query() query: ListCounsellorAvailabilityQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'counsellor_availability list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
