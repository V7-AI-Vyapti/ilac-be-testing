import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { save_worker_consent } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SaveWorkerConsentQuerySchema = z.object({});

export class SaveWorkerConsentQueryDto extends createZodDto(
    SaveWorkerConsentQuerySchema,
) {}

export const SaveWorkerConsentBodySchema = z.object({
    step: z.string(),
    consent: z.boolean().optional(),
    method: z.string().optional(),
    otp: z.string().optional(),
    type: z.string().optional(),
    refpick: z.string().optional(),
    key: z.string().optional(),
    value: z.boolean().optional(),
});

export class SaveWorkerConsentBodyDto extends createZodDto(
    SaveWorkerConsentBodySchema,
) {}

type RunSaveWorkerConsentServiceArgs = {
    query: SaveWorkerConsentQueryDto;
    body: SaveWorkerConsentBodyDto;
};

@Injectable()
export class SaveWorkerConsentService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunSaveWorkerConsentServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await save_worker_consent({
                dataSource: this.dataSource,
                step: requestPayload.step,
                consent: requestPayload.consent,
                method: requestPayload.method,
                otp: requestPayload.otp,
                type: requestPayload.type,
                refpick: requestPayload.refpick,
                key: requestPayload.key,
                value: requestPayload.value,
            });
            return payload;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class SaveWorkerConsentController {
    constructor(private readonly service: SaveWorkerConsentService) {}

    @RequirePermission('save_worker_consent', 'save')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/consent/approve',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Record consent choices and OTP approval',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runSaveWorkerConsent(
        @Query() query: SaveWorkerConsentQueryDto,
        @Body() body: SaveWorkerConsentBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Record consent choices and OTP approval',
        });
    }
}
