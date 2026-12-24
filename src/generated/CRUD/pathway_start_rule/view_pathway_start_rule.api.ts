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
import { PathwayStartRule } from '@entities/pathway_start_rule.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const PathwayStartRuleIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class PathwayStartRuleIdParamsDto extends createZodDto(
    PathwayStartRuleIdParamsSchema,
) {}

@Injectable()
export class ViewPathwayStartRuleService {
    async getById(id: number) {
        const record = await PathwayStartRule.getByPk(id);
        if (!record) {
            throw new NotFoundException('pathway_start_rule not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewPathwayStartRuleController {
    constructor(private readonly service: ViewPathwayStartRuleService) {}

    @RequirePermission('pathway_start_rule', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/pathway_start_rule/:id',
        tags: ['pathway_start_rule'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'pathway_start_rule fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'pathway_start_rule not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getPathwayStartRule(
        @Param() params: PathwayStartRuleIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'pathway_start_rule fetched',
        });
    }
}
