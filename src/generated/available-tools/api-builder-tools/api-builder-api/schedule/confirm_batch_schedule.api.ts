import { Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { confirm_batch_schedule } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ConfirmBatchScheduleQuerySchema = z.object({});

export class ConfirmBatchScheduleQueryDto extends createZodDto(
    ConfirmBatchScheduleQuerySchema,
) {}

type RunConfirmBatchScheduleServiceArgs = {
    query: ConfirmBatchScheduleQueryDto;
};

@Injectable()
export class ConfirmBatchScheduleService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunConfirmBatchScheduleServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await confirm_batch_schedule({
                dataSource: this.dataSource,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ConfirmBatchScheduleController {
    constructor(private readonly service: ConfirmBatchScheduleService) {}

    @RequirePermission('confirm_batch_schedule', 'confirm_schedule')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/batches/schedule/confirm',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Confirm the proposed batch schedule',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runConfirmBatchSchedule(
        @Query() query: ConfirmBatchScheduleQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query });
        return apiSuccess(data, {
            message: 'Confirm the proposed batch schedule',
        });
    }
}
