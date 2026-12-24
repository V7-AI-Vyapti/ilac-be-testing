import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { AuditLog } from '@entities/audit_log.entity';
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

export const ListAuditLogQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z.enum(['audit_log_id', 'audit_code']).default('audit_log_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
});

export class ListAuditLogQueryDto extends createZodDto(
    ListAuditLogQuerySchema,
) {}

const LIST_AUDIT_LOG_SORT_COLUMNS = {
    audit_log_id: 'audit_log_id',
    audit_code: 'audit_code',
} as const;

@Injectable()
export class ListAuditLogService {
    async list(query: ListAuditLogQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.audit_code = ILike(`%${search}%`);
        }
        const order = buildAllowedOrder({
            columns: LIST_AUDIT_LOG_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'audit_log_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            AuditLog.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            AuditLog.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListAuditLogController {
    constructor(private readonly service: ListAuditLogService) {}

    @RequirePermission('audit_log', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/audit_log',
        tags: ['audit_log'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'audit_log list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listAuditLog(
        @Query() query: ListAuditLogQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'audit_log list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
