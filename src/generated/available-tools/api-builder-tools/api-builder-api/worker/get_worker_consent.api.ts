import { Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { get_worker_consent } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const GetWorkerConsentQuerySchema = z.object({
    type: z.string().optional(),
});

export class GetWorkerConsentQueryDto extends createZodDto(
    GetWorkerConsentQuerySchema,
) {}

type RunGetWorkerConsentServiceArgs = {
    query: GetWorkerConsentQueryDto;
};

@Injectable()
export class GetWorkerConsentService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunGetWorkerConsentServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
        };

        // generated tool_details chain
        let payload = await get_worker_consent({
            dataSource: this.dataSource,
            type: requestPayload.type,
        });
        return payload;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class GetWorkerConsentController {
    constructor(private readonly service: GetWorkerConsentService) {}

    @RequirePermission('get_worker_consent', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/consent/approve',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Load registration or referral approval',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runGetWorkerConsent(
        @Query() query: GetWorkerConsentQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query });
        return apiSuccess(data, {
            message: 'Load registration or referral approval',
        });
    }
}
