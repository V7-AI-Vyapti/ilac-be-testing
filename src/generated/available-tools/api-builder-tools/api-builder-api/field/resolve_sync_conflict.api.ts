import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { resolve_sync_conflict } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ResolveSyncConflictQuerySchema = z.object({});

export class ResolveSyncConflictQueryDto extends createZodDto(
    ResolveSyncConflictQuerySchema,
) {}

export const ResolveSyncConflictBodySchema = z.object({
    client_id: z.string(),
    decision: z.string(),
});

export class ResolveSyncConflictBodyDto extends createZodDto(
    ResolveSyncConflictBodySchema,
) {}

type RunResolveSyncConflictServiceArgs = {
    query: ResolveSyncConflictQueryDto;
    body: ResolveSyncConflictBodyDto;
};

@Injectable()
export class ResolveSyncConflictService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunResolveSyncConflictServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await resolve_sync_conflict({
                dataSource: this.dataSource,
                client_id: requestPayload.client_id,
                decision: requestPayload.decision,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ResolveSyncConflictController {
    constructor(private readonly service: ResolveSyncConflictService) {}

    @RequirePermission('resolve_sync_conflict', 'resolve_conflict')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/field/conflicts/resolve',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Settle a sync conflict',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runResolveSyncConflict(
        @Query() query: ResolveSyncConflictQueryDto,
        @Body() body: ResolveSyncConflictBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Settle a sync conflict',
        });
    }
}
