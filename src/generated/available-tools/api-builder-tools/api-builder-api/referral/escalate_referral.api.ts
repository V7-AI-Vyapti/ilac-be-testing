import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { escalate_referral } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const EscalateReferralQuerySchema = z.object({});

export class EscalateReferralQueryDto extends createZodDto(
    EscalateReferralQuerySchema,
) {}

export const EscalateReferralBodySchema = z.object({
    referral_id: z.number(),
});

export class EscalateReferralBodyDto extends createZodDto(
    EscalateReferralBodySchema,
) {}

type RunEscalateReferralServiceArgs = {
    query: EscalateReferralQueryDto;
    body: EscalateReferralBodyDto;
};

@Injectable()
export class EscalateReferralService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunEscalateReferralServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await escalate_referral({
                dataSource: this.dataSource,
                referral_id: requestPayload.referral_id,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class EscalateReferralController {
    constructor(private readonly service: EscalateReferralService) {}

    @RequirePermission('escalate_referral', 'escalate')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/referrals/escalate',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Escalate a referral past its due time',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runEscalateReferral(
        @Query() query: EscalateReferralQueryDto,
        @Body() body: EscalateReferralBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Escalate a referral past its due time',
        });
    }
}
