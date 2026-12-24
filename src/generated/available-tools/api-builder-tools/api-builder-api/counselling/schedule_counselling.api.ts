import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { schedule_counselling } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ScheduleCounsellingQuerySchema = z.object({});

export class ScheduleCounsellingQueryDto extends createZodDto(
    ScheduleCounsellingQuerySchema,
) {}

export const ScheduleCounsellingBodySchema = z.object({
    counselling_id: z.number(),
    session_date: z.string(),
    session_time: z.string(),
});

export class ScheduleCounsellingBodyDto extends createZodDto(
    ScheduleCounsellingBodySchema,
) {}

type RunScheduleCounsellingServiceArgs = {
    query: ScheduleCounsellingQueryDto;
    body: ScheduleCounsellingBodyDto;
};

@Injectable()
export class ScheduleCounsellingService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunScheduleCounsellingServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await schedule_counselling({
                dataSource: this.dataSource,
                counselling_id: requestPayload.counselling_id,
                session_date: requestPayload.session_date,
                session_time: requestPayload.session_time,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ScheduleCounsellingController {
    constructor(private readonly service: ScheduleCounsellingService) {}

    @RequirePermission('schedule_counselling', 'schedule')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/counselling/schedule',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Schedule a counselling session',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runScheduleCounselling(
        @Query() query: ScheduleCounsellingQueryDto,
        @Body() body: ScheduleCounsellingBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Schedule a counselling session',
        });
    }
}
