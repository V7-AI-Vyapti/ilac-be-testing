import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { run_mis_summary } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RunMisSummaryQuerySchema = z.object({});

export class RunMisSummaryQueryDto extends createZodDto(
    RunMisSummaryQuerySchema,
) {}

export const RunMisSummaryBodySchema = z.object({
    scope: z.string(),
    district: z.string().optional(),
    role: z.string(),
    period: z.string().optional(),
});

export class RunMisSummaryBodyDto extends createZodDto(
    RunMisSummaryBodySchema,
) {}

type RunRunMisSummaryServiceArgs = {
    query: RunMisSummaryQueryDto;
    body: RunMisSummaryBodyDto;
};

@Injectable()
export class RunMisSummaryService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunRunMisSummaryServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await run_mis_summary({
                dataSource: this.dataSource,
                scope: requestPayload.scope,
                district: requestPayload.district,
                role: requestPayload.role,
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
export class RunMisSummaryController {
    constructor(private readonly service: RunMisSummaryService) {}

    @RequirePermission('run_mis_summary', 'run_summary')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/mis/summary',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'Run a district or state MIS dashboard summary',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runRunMisSummary(
        @Query() query: RunMisSummaryQueryDto,
        @Body() body: RunMisSummaryBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Run a district or state MIS dashboard summary',
        });
    }
}
