import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { save_worker_correction } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SaveWorkerCorrectionQuerySchema = z.object({});

export class SaveWorkerCorrectionQueryDto extends createZodDto(
    SaveWorkerCorrectionQuerySchema,
) {}

export const SaveWorkerCorrectionBodySchema = z.object({
    changes: z.array(z.unknown()).optional(),
    reason: z.string().optional(),
    field: z.string().optional(),
    value: z.string().optional(),
});

export class SaveWorkerCorrectionBodyDto extends createZodDto(
    SaveWorkerCorrectionBodySchema,
) {}

type RunSaveWorkerCorrectionServiceArgs = {
    query: SaveWorkerCorrectionQueryDto;
    body: SaveWorkerCorrectionBodyDto;
};

@Injectable()
export class SaveWorkerCorrectionService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunSaveWorkerCorrectionServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await save_worker_correction({
                dataSource: this.dataSource,
                changes: requestPayload.changes,
                reason: requestPayload.reason,
                field: requestPayload.field,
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
export class SaveWorkerCorrectionController {
    constructor(private readonly service: SaveWorkerCorrectionService) {}

    @RequirePermission('save_worker_correction', 'save')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/profile/corrections',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Submit a profile correction',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runSaveWorkerCorrection(
        @Query() query: SaveWorkerCorrectionQueryDto,
        @Body() body: SaveWorkerCorrectionBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Submit a profile correction',
        });
    }
}
