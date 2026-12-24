import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { JourneyStep } from '@entities/journey_step.entity';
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

export const ListJourneyStepQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['journey_step_id', 'journey_key'])
        .default('journey_step_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
});

export class ListJourneyStepQueryDto extends createZodDto(
    ListJourneyStepQuerySchema,
) {}

const LIST_JOURNEY_STEP_SORT_COLUMNS = {
    journey_step_id: 'journey_step_id',
    journey_key: 'journey_key',
} as const;

@Injectable()
export class ListJourneyStepService {
    async list(query: ListJourneyStepQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.journey_key = ILike(`%${search}%`);
        }
        const order = buildAllowedOrder({
            columns: LIST_JOURNEY_STEP_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'journey_step_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            JourneyStep.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            JourneyStep.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListJourneyStepController {
    constructor(private readonly service: ListJourneyStepService) {}

    @RequirePermission('journey_step', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/journey_step',
        tags: ['journey_step'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'journey_step list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listJourneyStep(
        @Query() query: ListJourneyStepQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'journey_step list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
