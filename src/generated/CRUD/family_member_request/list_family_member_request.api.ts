import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { FamilyMemberRequest } from '@entities/family_member_request.entity';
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

export const ListFamilyMemberRequestQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['family_member_request_id', 'request_code'])
        .default('family_member_request_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    worker_id: z.coerce.number().int().positive().optional(),
});

export class ListFamilyMemberRequestQueryDto extends createZodDto(
    ListFamilyMemberRequestQuerySchema,
) {}

const LIST_FAMILY_MEMBER_REQUEST_SORT_COLUMNS = {
    family_member_request_id: 'family_member_request_id',
    request_code: 'request_code',
} as const;

@Injectable()
export class ListFamilyMemberRequestService {
    async list(query: ListFamilyMemberRequestQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.request_code = ILike(`%${search}%`);
        }
        if (query.worker_id != null) {
            where.worker_id = query.worker_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_FAMILY_MEMBER_REQUEST_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'family_member_request_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            FamilyMemberRequest.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            FamilyMemberRequest.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListFamilyMemberRequestController {
    constructor(private readonly service: ListFamilyMemberRequestService) {}

    @RequirePermission('family_member_request', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/family_member_request',
        tags: ['family_member_request'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'family_member_request list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listFamilyMemberRequest(
        @Query() query: ListFamilyMemberRequestQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'family_member_request list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
