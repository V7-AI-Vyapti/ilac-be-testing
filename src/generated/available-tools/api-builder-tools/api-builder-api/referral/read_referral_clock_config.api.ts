import { Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { read_referral_clock_config } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ReadReferralClockConfigQuerySchema = z.object({});

export class ReadReferralClockConfigQueryDto extends createZodDto(
    ReadReferralClockConfigQuerySchema,
) {}

type RunReadReferralClockConfigServiceArgs = {
    query: ReadReferralClockConfigQueryDto;
};

@Injectable()
export class ReadReferralClockConfigService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(
        args: RunReadReferralClockConfigServiceArgs,
    ): Promise<unknown> {
        const requestPayload = {
            ...args.query,
        };

        // generated tool_details chain
        let rows = await read_referral_clock_config({
            dataSource: this.dataSource,
        });
        return rows;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ReadReferralClockConfigController {
    constructor(private readonly service: ReadReferralClockConfigService) {}

    @RequirePermission('read_referral_clock_config', 'read')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/referrals/clock-config',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Read scheme-referral target days',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runReadReferralClockConfig(
        @Query() query: ReadReferralClockConfigQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query });
        return apiSuccess(data, {
            message: 'Read scheme-referral target days',
        });
    }
}
