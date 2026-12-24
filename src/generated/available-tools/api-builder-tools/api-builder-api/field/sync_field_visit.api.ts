import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { sync_field_visit } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SyncFieldVisitQuerySchema = z.object({});

export class SyncFieldVisitQueryDto extends createZodDto(
    SyncFieldVisitQuerySchema,
) {}

export const SyncFieldVisitBodySchema = z.object({
    client_id: z.string(),
    worker_id: z.number(),
    worksite_id: z.number(),
    visit_type: z.string(),
    note: z.string(),
    attendance: z.string(),
    source: z.string(),
    captured_at: z.string(),
    district: z.string(),
});

export class SyncFieldVisitBodyDto extends createZodDto(
    SyncFieldVisitBodySchema,
) {}

type RunSyncFieldVisitServiceArgs = {
    query: SyncFieldVisitQueryDto;
    body: SyncFieldVisitBodyDto;
};

@Injectable()
export class SyncFieldVisitService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunSyncFieldVisitServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await sync_field_visit({
                dataSource: this.dataSource,
                client_id: requestPayload.client_id,
                worker_id: requestPayload.worker_id,
                worksite_id: requestPayload.worksite_id,
                visit_type: requestPayload.visit_type,
                note: requestPayload.note,
                attendance: requestPayload.attendance,
                source: requestPayload.source,
                captured_at: requestPayload.captured_at,
                district: requestPayload.district,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class SyncFieldVisitController {
    constructor(private readonly service: SyncFieldVisitService) {}

    @RequirePermission('sync_field_visit', 'sync')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/field/sync',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Sync a field visit saved on the phone',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runSyncFieldVisit(
        @Query() query: SyncFieldVisitQueryDto,
        @Body() body: SyncFieldVisitBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Sync a field visit saved on the phone',
        });
    }
}
