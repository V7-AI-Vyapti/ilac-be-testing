import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { save_counselling } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SaveCounsellingQuerySchema = z.object({});

export class SaveCounsellingQueryDto extends createZodDto(
    SaveCounsellingQuerySchema,
) {}

export const SaveCounsellingBodySchema = z.object({
    worker_id: z.number(),
    dependent_id: z.number().optional(),
    counsellor_name: z.string(),
    notes: z.string(),
    chosen_path: z.string(),
    referral_code: z.string(),
    milestones: z.string(),
    follow_up: z.string(),
    outcome: z.string(),
});

export class SaveCounsellingBodyDto extends createZodDto(
    SaveCounsellingBodySchema,
) {}

type RunSaveCounsellingServiceArgs = {
    query: SaveCounsellingQueryDto;
    body: SaveCounsellingBodyDto;
};

@Injectable()
export class SaveCounsellingService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunSaveCounsellingServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await save_counselling({
                dataSource: this.dataSource,
                worker_id: requestPayload.worker_id,
                dependent_id: requestPayload.dependent_id,
                counsellor_name: requestPayload.counsellor_name,
                notes: requestPayload.notes,
                chosen_path: requestPayload.chosen_path,
                referral_code: requestPayload.referral_code,
                milestones: requestPayload.milestones,
                follow_up: requestPayload.follow_up,
                outcome: requestPayload.outcome,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class SaveCounsellingController {
    constructor(private readonly service: SaveCounsellingService) {}

    @RequirePermission('save_counselling', 'save_counselling')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/counselling/sessions',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Save a counselling session',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runSaveCounselling(
        @Query() query: SaveCounsellingQueryDto,
        @Body() body: SaveCounsellingBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Save a counselling session',
        });
    }
}
