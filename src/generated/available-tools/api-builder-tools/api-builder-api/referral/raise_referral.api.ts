import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { raise_referral } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RaiseReferralQuerySchema = z.object({});

export class RaiseReferralQueryDto extends createZodDto(
    RaiseReferralQuerySchema,
) {}

export const RaiseReferralBodySchema = z.object({
    worker_id: z.number(),
    dependent_name: z.string(),
    scheme_name: z.string(),
    district: z.string(),
    due_at: z.string().optional(),
});

export class RaiseReferralBodyDto extends createZodDto(
    RaiseReferralBodySchema,
) {}

type RunRaiseReferralServiceArgs = {
    query: RaiseReferralQueryDto;
    body: RaiseReferralBodyDto;
};

@Injectable()
export class RaiseReferralService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunRaiseReferralServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await raise_referral({
                dataSource: this.dataSource,
                worker_id: requestPayload.worker_id,
                dependent_name: requestPayload.dependent_name,
                scheme_name: requestPayload.scheme_name,
                district: requestPayload.district,
                due_at: requestPayload.due_at,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class RaiseReferralController {
    constructor(private readonly service: RaiseReferralService) {}

    @RequirePermission('raise_referral', 'raise')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/referrals',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Open a welfare referral',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runRaiseReferral(
        @Query() query: RaiseReferralQueryDto,
        @Body() body: RaiseReferralBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Open a welfare referral',
        });
    }
}
