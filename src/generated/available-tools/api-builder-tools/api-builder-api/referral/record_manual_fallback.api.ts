import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { record_manual_fallback } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RecordManualFallbackQuerySchema = z.object({});

export class RecordManualFallbackQueryDto extends createZodDto(
    RecordManualFallbackQuerySchema,
) {}

export const RecordManualFallbackBodySchema = z.object({
    referral_id: z.number(),
    acknowledgement: z.string(),
});

export class RecordManualFallbackBodyDto extends createZodDto(
    RecordManualFallbackBodySchema,
) {}

type RunRecordManualFallbackServiceArgs = {
    query: RecordManualFallbackQueryDto;
    body: RecordManualFallbackBodyDto;
};

@Injectable()
export class RecordManualFallbackService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunRecordManualFallbackServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await record_manual_fallback({
                dataSource: this.dataSource,
                referral_id: requestPayload.referral_id,
                acknowledgement: requestPayload.acknowledgement,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class RecordManualFallbackController {
    constructor(private readonly service: RecordManualFallbackService) {}

    @RequirePermission('record_manual_fallback', 'manual_fallback')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/referrals/manual-fallback',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Record a manual acknowledgement',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runRecordManualFallback(
        @Query() query: RecordManualFallbackQueryDto,
        @Body() body: RecordManualFallbackBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Record a manual acknowledgement',
        });
    }
}
