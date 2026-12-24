import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { save_counselling_session } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SaveCounsellingSessionQuerySchema = z.object({});

export class SaveCounsellingSessionQueryDto extends createZodDto(
    SaveCounsellingSessionQuerySchema,
) {}

export const SaveCounsellingSessionBodySchema = z.object({
    counselling_id: z.number(),
    interests: z.string(),
    constraints: z.string().optional(),
    chosen_path: z.string(),
    notes: z.string().optional(),
});

export class SaveCounsellingSessionBodyDto extends createZodDto(
    SaveCounsellingSessionBodySchema,
) {}

type RunSaveCounsellingSessionServiceArgs = {
    query: SaveCounsellingSessionQueryDto;
    body: SaveCounsellingSessionBodyDto;
};

@Injectable()
export class SaveCounsellingSessionService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(
        args: RunSaveCounsellingSessionServiceArgs,
    ): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await save_counselling_session({
                dataSource: this.dataSource,
                counselling_id: requestPayload.counselling_id,
                interests: requestPayload.interests,
                constraints: requestPayload.constraints,
                chosen_path: requestPayload.chosen_path,
                notes: requestPayload.notes,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class SaveCounsellingSessionController {
    constructor(private readonly service: SaveCounsellingSessionService) {}

    @RequirePermission('save_counselling_session', 'save_session')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/counselling/sessions/save',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'Save a counselling session on an open case',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runSaveCounsellingSession(
        @Query() query: SaveCounsellingSessionQueryDto,
        @Body() body: SaveCounsellingSessionBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Save a counselling session on an open case',
        });
    }
}
