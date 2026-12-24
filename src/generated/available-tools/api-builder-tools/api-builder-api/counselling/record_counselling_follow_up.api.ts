import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { record_counselling_follow_up } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RecordCounsellingFollowUpQuerySchema = z.object({});

export class RecordCounsellingFollowUpQueryDto extends createZodDto(
    RecordCounsellingFollowUpQuerySchema,
) {}

export const RecordCounsellingFollowUpBodySchema = z.object({
    counselling_id: z.number(),
    follow_up: z.string(),
    outcome: z.string().optional(),
    milestones: z.string().optional(),
});

export class RecordCounsellingFollowUpBodyDto extends createZodDto(
    RecordCounsellingFollowUpBodySchema,
) {}

type RunRecordCounsellingFollowUpServiceArgs = {
    query: RecordCounsellingFollowUpQueryDto;
    body: RecordCounsellingFollowUpBodyDto;
};

@Injectable()
export class RecordCounsellingFollowUpService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(
        args: RunRecordCounsellingFollowUpServiceArgs,
    ): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await record_counselling_follow_up({
                dataSource: this.dataSource,
                counselling_id: requestPayload.counselling_id,
                follow_up: requestPayload.follow_up,
                outcome: requestPayload.outcome,
                milestones: requestPayload.milestones,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class RecordCounsellingFollowUpController {
    constructor(private readonly service: RecordCounsellingFollowUpService) {}

    @RequirePermission('record_counselling_follow_up', 'record_follow_up')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/counselling/follow-ups',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Record a counselling follow-up or outcome',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runRecordCounsellingFollowUp(
        @Query() query: RecordCounsellingFollowUpQueryDto,
        @Body() body: RecordCounsellingFollowUpBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Record a counselling follow-up or outcome',
        });
    }
}
