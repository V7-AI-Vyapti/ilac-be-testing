import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { confirm_counselling_schedule } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ConfirmCounsellingScheduleQuerySchema = z.object({});

export class ConfirmCounsellingScheduleQueryDto extends createZodDto(
    ConfirmCounsellingScheduleQuerySchema,
) {}

export const ConfirmCounsellingScheduleBodySchema = z.object({
    run_id: z.number(),
});

export class ConfirmCounsellingScheduleBodyDto extends createZodDto(
    ConfirmCounsellingScheduleBodySchema,
) {}

type RunConfirmCounsellingScheduleServiceArgs = {
    query: ConfirmCounsellingScheduleQueryDto;
    body: ConfirmCounsellingScheduleBodyDto;
};

@Injectable()
export class ConfirmCounsellingScheduleService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(
        args: RunConfirmCounsellingScheduleServiceArgs,
    ): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await confirm_counselling_schedule({
                dataSource: this.dataSource,
                run_id: requestPayload.run_id,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ConfirmCounsellingScheduleController {
    constructor(private readonly service: ConfirmCounsellingScheduleService) {}

    @RequirePermission('confirm_counselling_schedule', 'confirm_schedule')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/counselling/schedule/confirm',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Confirm a proposed counselling schedule',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runConfirmCounsellingSchedule(
        @Query() query: ConfirmCounsellingScheduleQueryDto,
        @Body() body: ConfirmCounsellingScheduleBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Confirm a proposed counselling schedule',
        });
    }
}
