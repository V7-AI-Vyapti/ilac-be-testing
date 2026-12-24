import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { BocwRegister } from '@entities/bocw_register.entity';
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

export const ListBocwRegisterQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['bocw_register_id', 'bocw_registration_no'])
        .default('bocw_register_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
});

export class ListBocwRegisterQueryDto extends createZodDto(
    ListBocwRegisterQuerySchema,
) {}

const LIST_BOCW_REGISTER_SORT_COLUMNS = {
    bocw_register_id: 'bocw_register_id',
    bocw_registration_no: 'bocw_registration_no',
} as const;

@Injectable()
export class ListBocwRegisterService {
    async list(query: ListBocwRegisterQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.bocw_registration_no = ILike(`%${search}%`);
        }
        const order = buildAllowedOrder({
            columns: LIST_BOCW_REGISTER_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'bocw_register_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            BocwRegister.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            BocwRegister.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListBocwRegisterController {
    constructor(private readonly service: ListBocwRegisterService) {}

    @RequirePermission('bocw_register', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/bocw_register',
        tags: ['bocw_register'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'bocw_register list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listBocwRegister(
        @Query() query: ListBocwRegisterQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'bocw_register list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
