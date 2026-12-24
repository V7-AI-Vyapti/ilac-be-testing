import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { raise_vocational_referral } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RaiseVocationalReferralQuerySchema = z.object({});

export class RaiseVocationalReferralQueryDto extends createZodDto(
    RaiseVocationalReferralQuerySchema,
) {}

export const RaiseVocationalReferralBodySchema = z.object({
    counselling_id: z.number(),
    institute: z.string(),
    course: z.string(),
    admission_window: z.string().optional(),
    seat_type: z.string().optional(),
    board_support: z.string().optional(),
    documents: z.string().optional(),
});

export class RaiseVocationalReferralBodyDto extends createZodDto(
    RaiseVocationalReferralBodySchema,
) {}

type RunRaiseVocationalReferralServiceArgs = {
    query: RaiseVocationalReferralQueryDto;
    body: RaiseVocationalReferralBodyDto;
};

@Injectable()
export class RaiseVocationalReferralService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(
        args: RunRaiseVocationalReferralServiceArgs,
    ): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await raise_vocational_referral({
                dataSource: this.dataSource,
                counselling_id: requestPayload.counselling_id,
                institute: requestPayload.institute,
                course: requestPayload.course,
                admission_window: requestPayload.admission_window,
                seat_type: requestPayload.seat_type,
                board_support: requestPayload.board_support,
                documents: requestPayload.documents,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class RaiseVocationalReferralController {
    constructor(private readonly service: RaiseVocationalReferralService) {}

    @RequirePermission('raise_vocational_referral', 'raise')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/counselling/vocational-referrals',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'Send a vocational referral from a counselling case',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runRaiseVocationalReferral(
        @Query() query: RaiseVocationalReferralQueryDto,
        @Body() body: RaiseVocationalReferralBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Send a vocational referral from a counselling case',
        });
    }
}
