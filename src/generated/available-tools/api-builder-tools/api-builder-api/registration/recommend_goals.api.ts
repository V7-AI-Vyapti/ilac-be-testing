import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { recommend_goals } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RecommendGoalsQuerySchema = z.object({});

export class RecommendGoalsQueryDto extends createZodDto(
    RecommendGoalsQuerySchema,
) {}

export const RecommendGoalsBodySchema = z.object({
    worker_id: z.number(),
});

export class RecommendGoalsBodyDto extends createZodDto(
    RecommendGoalsBodySchema,
) {}

type RunRecommendGoalsServiceArgs = {
    query: RecommendGoalsQueryDto;
    body: RecommendGoalsBodyDto;
};

@Injectable()
export class RecommendGoalsService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunRecommendGoalsServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await recommend_goals({
                dataSource: this.dataSource,
                worker_id: requestPayload.worker_id,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class RecommendGoalsController {
    constructor(private readonly service: RecommendGoalsService) {}

    @RequirePermission('recommend_goals', 'recommend_goals')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/registration/plans/recommend',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'Recommend household development-plan goals from the rule engine',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runRecommendGoals(
        @Query() query: RecommendGoalsQueryDto,
        @Body() body: RecommendGoalsBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message:
                'Recommend household development-plan goals from the rule engine',
        });
    }
}
