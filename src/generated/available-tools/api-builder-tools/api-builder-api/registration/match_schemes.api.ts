import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { match_schemes } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const MatchSchemesQuerySchema = z.object({});

export class MatchSchemesQueryDto extends createZodDto(
    MatchSchemesQuerySchema,
) {}

export const MatchSchemesBodySchema = z.object({
    worker_id: z.number(),
});

export class MatchSchemesBodyDto extends createZodDto(MatchSchemesBodySchema) {}

type RunMatchSchemesServiceArgs = {
    query: MatchSchemesQueryDto;
    body: MatchSchemesBodyDto;
};

@Injectable()
export class MatchSchemesService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunMatchSchemesServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await match_schemes({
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
export class MatchSchemesController {
    constructor(private readonly service: MatchSchemesService) {}

    @RequirePermission('match_schemes', 'match_schemes')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/registration/schemes/match',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'Match welfare schemes from the household baseline',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runMatchSchemes(
        @Query() query: MatchSchemesQueryDto,
        @Body() body: MatchSchemesBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Match welfare schemes from the household baseline',
        });
    }
}
