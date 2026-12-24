import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { run_governed_query } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RunGovernedQueryQuerySchema = z.object({});

export class RunGovernedQueryQueryDto extends createZodDto(
    RunGovernedQueryQuerySchema,
) {}

export const RunGovernedQueryBodySchema = z.object({
    scope: z.string(),
    district: z.string().optional(),
    role: z.string(),
    metric: z.string().optional(),
    subject: z.string().optional(),
    scheme: z.string().optional(),
    group_by: z.string().optional(),
    period: z.string().optional(),
});

export class RunGovernedQueryBodyDto extends createZodDto(
    RunGovernedQueryBodySchema,
) {}

type RunRunGovernedQueryServiceArgs = {
    query: RunGovernedQueryQueryDto;
    body: RunGovernedQueryBodyDto;
};

@Injectable()
export class RunGovernedQueryService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunRunGovernedQueryServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await run_governed_query({
                dataSource: this.dataSource,
                scope: requestPayload.scope,
                district: requestPayload.district,
                subject: requestPayload.subject,
                role: requestPayload.role,
                metric: requestPayload.metric,
                scheme: requestPayload.scheme,
                group_by: requestPayload.group_by,
                period: requestPayload.period,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class RunGovernedQueryController {
    constructor(private readonly service: RunGovernedQueryService) {}

    @RequirePermission('run_governed_query', 'run_query')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/mis/queries',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Run a governed MIS query',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runRunGovernedQuery(
        @Query() query: RunGovernedQueryQueryDto,
        @Body() body: RunGovernedQueryBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Run a governed MIS query',
        });
    }
}
