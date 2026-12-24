import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { Journey } from '@entities/journey.entity';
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

export const ListJourneyQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z.enum(['journey_id', 'story']).default('journey_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
});

export class ListJourneyQueryDto extends createZodDto(ListJourneyQuerySchema) {}

const LIST_JOURNEY_SORT_COLUMNS = {
    journey_id: 'journey_id',
    story: 'story',
} as const;

@Injectable()
export class ListJourneyService {
    async list(query: ListJourneyQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.story = ILike(`%${search}%`);
        }
        const order = buildAllowedOrder({
            columns: LIST_JOURNEY_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'journey_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            Journey.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            Journey.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListJourneyController {
    constructor(private readonly service: ListJourneyService) {}

    @RequirePermission('journey', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/journey',
        tags: ['journey'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'journey list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listJourney(
        @Query() query: ListJourneyQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'journey list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
