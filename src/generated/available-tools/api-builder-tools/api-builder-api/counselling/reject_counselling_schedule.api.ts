import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { reject_counselling_schedule } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RejectCounsellingScheduleQuerySchema = z.object({});

export class RejectCounsellingScheduleQueryDto extends createZodDto(
    RejectCounsellingScheduleQuerySchema,
) {}

export const RejectCounsellingScheduleBodySchema = z.object({
    run_id: z.number(),
    reason: z.string(),
});

export class RejectCounsellingScheduleBodyDto extends createZodDto(
    RejectCounsellingScheduleBodySchema,
) {}

type RunRejectCounsellingScheduleServiceArgs = {
    query: RejectCounsellingScheduleQueryDto;
    body: RejectCounsellingScheduleBodyDto;
};

@Injectable()
export class RejectCounsellingScheduleService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(
        args: RunRejectCounsellingScheduleServiceArgs,
    ): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await reject_counselling_schedule({
                dataSource: this.dataSource,
                run_id: requestPayload.run_id,
                reason: requestPayload.reason,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class RejectCounsellingScheduleController {
    constructor(private readonly service: RejectCounsellingScheduleService) {}

    @RequirePermission('reject_counselling_schedule', 'reject_schedule')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/counselling/schedule/reject',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Reject a proposed counselling schedule',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runRejectCounsellingSchedule(
        @Query() query: RejectCounsellingScheduleQueryDto,
        @Body() body: RejectCounsellingScheduleBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Reject a proposed counselling schedule',
        });
    }
}
