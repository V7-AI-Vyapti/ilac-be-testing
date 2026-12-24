import { Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { mark_worker_updates } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const MarkWorkerUpdatesQuerySchema = z.object({});

export class MarkWorkerUpdatesQueryDto extends createZodDto(
    MarkWorkerUpdatesQuerySchema,
) {}

type RunMarkWorkerUpdatesServiceArgs = {
    query: MarkWorkerUpdatesQueryDto;
};

@Injectable()
export class MarkWorkerUpdatesService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunMarkWorkerUpdatesServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await mark_worker_updates({
                dataSource: this.dataSource,
            });
            return payload;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class MarkWorkerUpdatesController {
    constructor(private readonly service: MarkWorkerUpdatesService) {}

    @RequirePermission('mark_worker_updates', 'save')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/updates',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Mark updates as seen',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runMarkWorkerUpdates(
        @Query() query: MarkWorkerUpdatesQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query });
        return apiSuccess(data, {
            message: 'Mark updates as seen',
        });
    }
}
