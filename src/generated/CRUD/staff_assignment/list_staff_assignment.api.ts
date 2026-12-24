import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { StaffAssignment } from '@entities/staff_assignment.entity';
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

export const ListStaffAssignmentQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['staff_assignment_id', 'assignment_key'])
        .default('staff_assignment_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
});

export class ListStaffAssignmentQueryDto extends createZodDto(
    ListStaffAssignmentQuerySchema,
) {}

const LIST_STAFF_ASSIGNMENT_SORT_COLUMNS = {
    staff_assignment_id: 'staff_assignment_id',
    assignment_key: 'assignment_key',
} as const;

@Injectable()
export class ListStaffAssignmentService {
    async list(query: ListStaffAssignmentQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.assignment_key = ILike(`%${search}%`);
        }
        const order = buildAllowedOrder({
            columns: LIST_STAFF_ASSIGNMENT_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'staff_assignment_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            StaffAssignment.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            StaffAssignment.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListStaffAssignmentController {
    constructor(private readonly service: ListStaffAssignmentService) {}

    @RequirePermission('staff_assignment', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/staff_assignment',
        tags: ['staff_assignment'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'staff_assignment list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listStaffAssignment(
        @Query() query: ListStaffAssignmentQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'staff_assignment list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
