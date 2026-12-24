import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { save_worker_availability } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SaveWorkerAvailabilityQuerySchema = z.object({});

export class SaveWorkerAvailabilityQueryDto extends createZodDto(
    SaveWorkerAvailabilityQuerySchema,
) {}

export const SaveWorkerAvailabilityBodySchema = z.object({
    days: z.string(),
    slots: z.string(),
    mode: z.string(),
    note: z.string().optional(),
});

export class SaveWorkerAvailabilityBodyDto extends createZodDto(
    SaveWorkerAvailabilityBodySchema,
) {}

type RunSaveWorkerAvailabilityServiceArgs = {
    query: SaveWorkerAvailabilityQueryDto;
    body: SaveWorkerAvailabilityBodyDto;
};

@Injectable()
export class SaveWorkerAvailabilityService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(
        args: RunSaveWorkerAvailabilityServiceArgs,
    ): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await save_worker_availability({
                dataSource: this.dataSource,
                days: requestPayload.days,
                slots: requestPayload.slots,
                mode: requestPayload.mode,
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
export class SaveWorkerAvailabilityController {
    constructor(private readonly service: SaveWorkerAvailabilityService) {}

    @RequirePermission('save_worker_availability', 'save')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/profile/availability',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Save counselling availability',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runSaveWorkerAvailability(
        @Query() query: SaveWorkerAvailabilityQueryDto,
        @Body() body: SaveWorkerAvailabilityBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Save counselling availability',
        });
    }
}
