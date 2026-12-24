import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { save_worker_privacy } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SaveWorkerPrivacyQuerySchema = z.object({});

export class SaveWorkerPrivacyQueryDto extends createZodDto(
    SaveWorkerPrivacyQuerySchema,
) {}

export const SaveWorkerPrivacyBodySchema = z.object({
    sms: z.boolean().optional(),
    wa: z.boolean().optional(),
    share: z.boolean().optional(),
});

export class SaveWorkerPrivacyBodyDto extends createZodDto(
    SaveWorkerPrivacyBodySchema,
) {}

type RunSaveWorkerPrivacyServiceArgs = {
    query: SaveWorkerPrivacyQueryDto;
    body: SaveWorkerPrivacyBodyDto;
};

@Injectable()
export class SaveWorkerPrivacyService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunSaveWorkerPrivacyServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await save_worker_privacy({
                dataSource: this.dataSource,
                sms: requestPayload.sms,
                wa: requestPayload.wa,
                share: requestPayload.share,
            });
            return payload;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class SaveWorkerPrivacyController {
    constructor(private readonly service: SaveWorkerPrivacyService) {}

    @RequirePermission('save_worker_privacy', 'update')
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/privacy',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Save privacy choices',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runSaveWorkerPrivacy(
        @Query() query: SaveWorkerPrivacyQueryDto,
        @Body() body: SaveWorkerPrivacyBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Save privacy choices',
        });
    }
}
