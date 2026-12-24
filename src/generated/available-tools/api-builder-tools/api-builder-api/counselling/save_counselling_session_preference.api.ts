import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { save_counselling_session_preference } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SaveCounsellingSessionPreferenceQuerySchema = z.object({});

export class SaveCounsellingSessionPreferenceQueryDto extends createZodDto(
    SaveCounsellingSessionPreferenceQuerySchema,
) {}

export const SaveCounsellingSessionPreferenceBodySchema = z.object({
    worker_id: z.number(),
    days: z.string(),
    slots: z.string(),
    mode: z.string(),
});

export class SaveCounsellingSessionPreferenceBodyDto extends createZodDto(
    SaveCounsellingSessionPreferenceBodySchema,
) {}

type RunSaveCounsellingSessionPreferenceServiceArgs = {
    query: SaveCounsellingSessionPreferenceQueryDto;
    body: SaveCounsellingSessionPreferenceBodyDto;
};

@Injectable()
export class SaveCounsellingSessionPreferenceService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(
        args: RunSaveCounsellingSessionPreferenceServiceArgs,
    ): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await save_counselling_session_preference({
                dataSource: this.dataSource,
                worker_id: requestPayload.worker_id,
                days: requestPayload.days,
                slots: requestPayload.slots,
                mode: requestPayload.mode,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class SaveCounsellingSessionPreferenceController {
    constructor(
        private readonly service: SaveCounsellingSessionPreferenceService,
    ) {}

    @RequirePermission(
        'save_counselling_session_preference',
        'save_session_preference',
    )
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/counselling/session-preferences',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'Save household counselling days, slots, and mode',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runSaveCounsellingSessionPreference(
        @Query() query: SaveCounsellingSessionPreferenceQueryDto,
        @Body() body: SaveCounsellingSessionPreferenceBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Save household counselling days, slots, and mode',
        });
    }
}
