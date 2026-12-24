import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { close_referral } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CloseReferralQuerySchema = z.object({});

export class CloseReferralQueryDto extends createZodDto(
    CloseReferralQuerySchema,
) {}

export const CloseReferralBodySchema = z.object({
    referral_id: z.number(),
    decision: z.string(),
    closure: z.string(),
});

export class CloseReferralBodyDto extends createZodDto(
    CloseReferralBodySchema,
) {}

type RunCloseReferralServiceArgs = {
    query: CloseReferralQueryDto;
    body: CloseReferralBodyDto;
};

@Injectable()
export class CloseReferralService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunCloseReferralServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await close_referral({
                dataSource: this.dataSource,
                referral_id: requestPayload.referral_id,
                decision: requestPayload.decision,
                closure: requestPayload.closure,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class CloseReferralController {
    constructor(private readonly service: CloseReferralService) {}

    @RequirePermission('close_referral', 'close')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/referrals/close',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Close a verified referral',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runCloseReferral(
        @Query() query: CloseReferralQueryDto,
        @Body() body: CloseReferralBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Close a verified referral',
        });
    }
}
