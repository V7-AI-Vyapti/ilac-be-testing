import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { recommend_pathway } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RecommendPathwayQuerySchema = z.object({});

export class RecommendPathwayQueryDto extends createZodDto(
    RecommendPathwayQuerySchema,
) {}

export const RecommendPathwayBodySchema = z.object({
    from_code: z.string().optional(),
    to_code: z.string().optional(),
    counselling_id: z.number().optional(),
});

export class RecommendPathwayBodyDto extends createZodDto(
    RecommendPathwayBodySchema,
) {}

type RunRecommendPathwayServiceArgs = {
    query: RecommendPathwayQueryDto;
    body: RecommendPathwayBodyDto;
};

@Injectable()
export class RecommendPathwayService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunRecommendPathwayServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        // generated tool_details chain
        let rows = await recommend_pathway({
            dataSource: this.dataSource,
            from_code: requestPayload.from_code,
            to_code: requestPayload.to_code,
            counselling_id: requestPayload.counselling_id,
        });
        return rows;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class RecommendPathwayController {
    constructor(private readonly service: RecommendPathwayService) {}

    @RequirePermission('recommend_pathway', 'recommend_pathway')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/counselling/pathways/recommend',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Recommend the quickest skill route',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runRecommendPathway(
        @Query() query: RecommendPathwayQueryDto,
        @Body() body: RecommendPathwayBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Recommend the quickest skill route',
        });
    }
}
