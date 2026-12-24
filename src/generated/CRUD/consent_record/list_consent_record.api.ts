import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { ConsentRecord } from '@entities/consent_record.entity';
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

export const ListConsentRecordQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['consent_record_id', 'consent_type'])
        .default('consent_record_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    worker_id: z.coerce.number().int().positive().optional(),
});

export class ListConsentRecordQueryDto extends createZodDto(
    ListConsentRecordQuerySchema,
) {}

const LIST_CONSENT_RECORD_SORT_COLUMNS = {
    consent_record_id: 'consent_record_id',
    consent_type: 'consent_type',
} as const;

@Injectable()
export class ListConsentRecordService {
    async list(query: ListConsentRecordQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.consent_type = ILike(`%${search}%`);
        }
        if (query.worker_id != null) {
            where.worker_id = query.worker_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_CONSENT_RECORD_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'consent_record_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            ConsentRecord.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            ConsentRecord.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListConsentRecordController {
    constructor(private readonly service: ListConsentRecordService) {}

    @RequirePermission('consent_record', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/consent_record',
        tags: ['consent_record'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'consent_record list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listConsentRecord(
        @Query() query: ListConsentRecordQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'consent_record list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
