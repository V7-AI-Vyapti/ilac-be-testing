import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { update_referral_clock_config } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const UpdateReferralClockConfigQuerySchema = z.object({});

export class UpdateReferralClockConfigQueryDto extends createZodDto(
    UpdateReferralClockConfigQuerySchema,
) {}

export const UpdateReferralClockConfigBodySchema = z.object({
    resolve_in_days: z.number(),
    due_soon_days: z.number(),
});

export class UpdateReferralClockConfigBodyDto extends createZodDto(
    UpdateReferralClockConfigBodySchema,
) {}

type RunUpdateReferralClockConfigServiceArgs = {
    query: UpdateReferralClockConfigQueryDto;
    body: UpdateReferralClockConfigBodyDto;
};

@Injectable()
export class UpdateReferralClockConfigService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(
        args: RunUpdateReferralClockConfigServiceArgs,
    ): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await update_referral_clock_config({
                dataSource: this.dataSource,
                resolve_in_days: requestPayload.resolve_in_days,
                due_soon_days: requestPayload.due_soon_days,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class UpdateReferralClockConfigController {
    constructor(private readonly service: UpdateReferralClockConfigService) {}

    @RequirePermission('update_referral_clock_config', 'update')
    @buildEndpoint({
        method: API_METHOD_TYPES.PUT,
        path: '/referrals/clock-config',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Save scheme-referral target days',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runUpdateReferralClockConfig(
        @Query() query: UpdateReferralClockConfigQueryDto,
        @Body() body: UpdateReferralClockConfigBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Save scheme-referral target days',
        });
    }
}
