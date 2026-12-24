import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { BocwEnrolment } from '@entities/bocw_enrolment.entity';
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

export const ListBocwEnrolmentQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['bocw_enrolment_id', 'enrolment_code'])
        .default('bocw_enrolment_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    worker_id: z.coerce.number().int().positive().optional(),
});

export class ListBocwEnrolmentQueryDto extends createZodDto(
    ListBocwEnrolmentQuerySchema,
) {}

const LIST_BOCW_ENROLMENT_SORT_COLUMNS = {
    bocw_enrolment_id: 'bocw_enrolment_id',
    enrolment_code: 'enrolment_code',
} as const;

@Injectable()
export class ListBocwEnrolmentService {
    async list(query: ListBocwEnrolmentQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.enrolment_code = ILike(`%${search}%`);
        }
        if (query.worker_id != null) {
            where.worker_id = query.worker_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_BOCW_ENROLMENT_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'bocw_enrolment_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            BocwEnrolment.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            BocwEnrolment.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListBocwEnrolmentController {
    constructor(private readonly service: ListBocwEnrolmentService) {}

    @RequirePermission('bocw_enrolment', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/bocw_enrolment',
        tags: ['bocw_enrolment'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'bocw_enrolment list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listBocwEnrolment(
        @Query() query: ListBocwEnrolmentQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'bocw_enrolment list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
