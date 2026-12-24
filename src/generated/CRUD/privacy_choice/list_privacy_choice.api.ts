import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { PrivacyChoice } from '@entities/privacy_choice.entity';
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

export const ListPrivacyChoiceQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z.enum(['privacy_choice_id', 'sms']).default('privacy_choice_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    worker_id: z.coerce.number().int().positive().optional(),
});

export class ListPrivacyChoiceQueryDto extends createZodDto(
    ListPrivacyChoiceQuerySchema,
) {}

const LIST_PRIVACY_CHOICE_SORT_COLUMNS = {
    privacy_choice_id: 'privacy_choice_id',
    sms: 'sms',
} as const;

@Injectable()
export class ListPrivacyChoiceService {
    async list(query: ListPrivacyChoiceQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.sms = ILike(`%${search}%`);
        }
        if (query.worker_id != null) {
            where.worker_id = query.worker_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_PRIVACY_CHOICE_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'privacy_choice_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            PrivacyChoice.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            PrivacyChoice.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListPrivacyChoiceController {
    constructor(private readonly service: ListPrivacyChoiceService) {}

    @RequirePermission('privacy_choice', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/privacy_choice',
        tags: ['privacy_choice'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'privacy_choice list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listPrivacyChoice(
        @Query() query: ListPrivacyChoiceQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'privacy_choice list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
