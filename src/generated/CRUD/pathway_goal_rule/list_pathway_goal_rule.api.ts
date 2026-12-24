import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { PathwayGoalRule } from '@entities/pathway_goal_rule.entity';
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

export const ListPathwayGoalRuleQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['pathway_goal_rule_id', 'interest'])
        .default('pathway_goal_rule_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
});

export class ListPathwayGoalRuleQueryDto extends createZodDto(
    ListPathwayGoalRuleQuerySchema,
) {}

const LIST_PATHWAY_GOAL_RULE_SORT_COLUMNS = {
    pathway_goal_rule_id: 'pathway_goal_rule_id',
    interest: 'interest',
} as const;

@Injectable()
export class ListPathwayGoalRuleService {
    async list(query: ListPathwayGoalRuleQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.interest = ILike(`%${search}%`);
        }
        const order = buildAllowedOrder({
            columns: LIST_PATHWAY_GOAL_RULE_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'pathway_goal_rule_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            PathwayGoalRule.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            PathwayGoalRule.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListPathwayGoalRuleController {
    constructor(private readonly service: ListPathwayGoalRuleService) {}

    @RequirePermission('pathway_goal_rule', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/pathway_goal_rule',
        tags: ['pathway_goal_rule'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'pathway_goal_rule list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listPathwayGoalRule(
        @Query() query: ListPathwayGoalRuleQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'pathway_goal_rule list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
