import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { fix_deficiency } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const FixDeficiencyQuerySchema = z.object({});

export class FixDeficiencyQueryDto extends createZodDto(
    FixDeficiencyQuerySchema,
) {}

export const FixDeficiencyBodySchema = z.object({
    referral_id: z.number(),
    deficiency: z.string(),
    action: z.string(),
});

export class FixDeficiencyBodyDto extends createZodDto(
    FixDeficiencyBodySchema,
) {}

type RunFixDeficiencyServiceArgs = {
    query: FixDeficiencyQueryDto;
    body: FixDeficiencyBodyDto;
};

@Injectable()
export class FixDeficiencyService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunFixDeficiencyServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await fix_deficiency({
                dataSource: this.dataSource,
                referral_id: requestPayload.referral_id,
                deficiency: requestPayload.deficiency,
                action: requestPayload.action,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class FixDeficiencyController {
    constructor(private readonly service: FixDeficiencyService) {}

    @RequirePermission('fix_deficiency', 'fix_deficiency')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/referrals/deficiency',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Open or resubmit a referral deficiency',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runFixDeficiency(
        @Query() query: FixDeficiencyQueryDto,
        @Body() body: FixDeficiencyBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Open or resubmit a referral deficiency',
        });
    }
}
