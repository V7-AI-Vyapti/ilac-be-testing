import {
    Controller,
    Injectable,
    NotFoundException,
    Param,
} from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { PathwayGoalRule } from '@entities/pathway_goal_rule.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const PathwayGoalRuleIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class PathwayGoalRuleIdParamsDto extends createZodDto(
    PathwayGoalRuleIdParamsSchema,
) {}

@Injectable()
export class ViewPathwayGoalRuleService {
    async getById(id: number) {
        const record = await PathwayGoalRule.getByPk(id);
        if (!record) {
            throw new NotFoundException('pathway_goal_rule not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewPathwayGoalRuleController {
    constructor(private readonly service: ViewPathwayGoalRuleService) {}

    @RequirePermission('pathway_goal_rule', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/pathway_goal_rule/:id',
        tags: ['pathway_goal_rule'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'pathway_goal_rule fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'pathway_goal_rule not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getPathwayGoalRule(
        @Param() params: PathwayGoalRuleIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'pathway_goal_rule fetched',
        });
    }
}
