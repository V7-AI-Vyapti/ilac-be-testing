import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { save_worker_counselling } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SaveWorkerCounsellingQuerySchema = z.object({});

export class SaveWorkerCounsellingQueryDto extends createZodDto(
    SaveWorkerCounsellingQuerySchema,
) {}

export const SaveWorkerCounsellingBodySchema = z.object({
    action: z.string(),
    type: z.string().optional(),
    mode: z.string().optional(),
    centre: z.string().optional(),
    when: z.string().optional(),
    reason: z.string().optional(),
    message: z.string().optional(),
    note: z.string().optional(),
});

export class SaveWorkerCounsellingBodyDto extends createZodDto(
    SaveWorkerCounsellingBodySchema,
) {}

type RunSaveWorkerCounsellingServiceArgs = {
    query: SaveWorkerCounsellingQueryDto;
    body: SaveWorkerCounsellingBodyDto;
};

@Injectable()
export class SaveWorkerCounsellingService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunSaveWorkerCounsellingServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await save_worker_counselling({
                dataSource: this.dataSource,
                action: requestPayload.action,
                type: requestPayload.type,
                mode: requestPayload.mode,
                centre: requestPayload.centre,
                when: requestPayload.when,
                reason: requestPayload.reason,
                message: requestPayload.message,
                note: requestPayload.note,
            });
            return payload;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class SaveWorkerCounsellingController {
    constructor(private readonly service: SaveWorkerCounsellingService) {}

    @RequirePermission('save_worker_counselling', 'save')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/me/counselling',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Request or withdraw a counselling change',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runSaveWorkerCounselling(
        @Query() query: SaveWorkerCounsellingQueryDto,
        @Body() body: SaveWorkerCounsellingBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Request or withdraw a counselling change',
        });
    }
}
