import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { refer_counselling } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ReferCounsellingQuerySchema = z.object({});

export class ReferCounsellingQueryDto extends createZodDto(
    ReferCounsellingQuerySchema,
) {}

export const ReferCounsellingBodySchema = z.object({
    worker_id: z.number(),
    dependent_id: z.number().optional(),
    session_mode: z.string(),
    ilac_centre: z.string().optional(),
    referred_by: z.string().optional(),
});

export class ReferCounsellingBodyDto extends createZodDto(
    ReferCounsellingBodySchema,
) {}

type RunReferCounsellingServiceArgs = {
    query: ReferCounsellingQueryDto;
    body: ReferCounsellingBodyDto;
};

@Injectable()
export class ReferCounsellingService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunReferCounsellingServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await refer_counselling({
                dataSource: this.dataSource,
                worker_id: requestPayload.worker_id,
                dependent_id: requestPayload.dependent_id,
                session_mode: requestPayload.session_mode,
                ilac_centre: requestPayload.ilac_centre,
                referred_by: requestPayload.referred_by,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ReferCounsellingController {
    constructor(private readonly service: ReferCounsellingService) {}

    @RequirePermission('refer_counselling', 'refer')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/counselling/referrals',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'Refer a worker or a dependent to the counsellor',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runReferCounselling(
        @Query() query: ReferCounsellingQueryDto,
        @Body() body: ReferCounsellingBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Refer a worker or a dependent to the counsellor',
        });
    }
}
