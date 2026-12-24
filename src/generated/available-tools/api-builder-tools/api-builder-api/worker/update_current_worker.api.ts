import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { update_current_worker } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const UpdateCurrentWorkerQuerySchema = z.object({});

export class UpdateCurrentWorkerQueryDto extends createZodDto(
    UpdateCurrentWorkerQuerySchema,
) {}

export const UpdateCurrentWorkerBodySchema = z.object({
    lang: z.string(),
});

export class UpdateCurrentWorkerBodyDto extends createZodDto(
    UpdateCurrentWorkerBodySchema,
) {}

type RunUpdateCurrentWorkerServiceArgs = {
    query: UpdateCurrentWorkerQueryDto;
    body: UpdateCurrentWorkerBodyDto;
};

@Injectable()
export class UpdateCurrentWorkerService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunUpdateCurrentWorkerServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        // generated tool_details chain
        let payload = await update_current_worker({
            dataSource: this.dataSource,
            lang: requestPayload.lang,
        });
        return payload;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class UpdateCurrentWorkerController {
    constructor(private readonly service: UpdateCurrentWorkerService) {}

    @RequirePermission('update_current_worker', 'update')
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/me',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Save the worker language',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runUpdateCurrentWorker(
        @Query() query: UpdateCurrentWorkerQueryDto,
        @Body() body: UpdateCurrentWorkerBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Save the worker language',
        });
    }
}
