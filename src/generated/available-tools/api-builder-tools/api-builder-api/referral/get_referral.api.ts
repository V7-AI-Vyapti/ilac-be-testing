import { Controller, Inject, Injectable, Param, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { get_referral } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const GetReferralQuerySchema = z.object({});

export class GetReferralQueryDto extends createZodDto(GetReferralQuerySchema) {}

export const GetReferralParamsSchema = z.object({
    referral_id: z.coerce.number(),
});

export class GetReferralParamsDto extends createZodDto(
    GetReferralParamsSchema,
) {}

type RunGetReferralServiceArgs = {
    path: GetReferralParamsDto;
    query: GetReferralQueryDto;
};

@Injectable()
export class GetReferralService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunGetReferralServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.path,
        };

        // generated tool_details chain
        let rows = await get_referral({
            dataSource: this.dataSource,
            referral_id: requestPayload.referral_id,
        });
        return rows;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class GetReferralController {
    constructor(private readonly service: GetReferralService) {}

    @RequirePermission('get_referral', 'read')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/referrals/:referral_id',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'Read one scheme referral with the service clock',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runGetReferral(
        @Param() params: GetReferralParamsDto,
        @Query() query: GetReferralQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ path: params, query });
        return apiSuccess(data, {
            message: 'Read one scheme referral with the service clock',
        });
    }
}
