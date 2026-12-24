import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { save_counselling_schedule_config } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SaveCounsellingScheduleConfigQuerySchema = z.object({});

export class SaveCounsellingScheduleConfigQueryDto extends createZodDto(
    SaveCounsellingScheduleConfigQuerySchema,
) {}

export const SaveCounsellingScheduleConfigBodySchema = z.object({
    week_start: z.string().optional(),
    week_end: z.string().optional(),
    value_order: z.array(z.unknown()).optional(),
    owner_limit_per_value: z.number().optional(),
    default_capacity: z.number().optional(),
    capacities: z.array(z.unknown()).optional(),
    constraints: z.array(z.unknown()).optional(),
    enabled: z.boolean().optional(),
    title: z.string().optional(),
});

export class SaveCounsellingScheduleConfigBodyDto extends createZodDto(
    SaveCounsellingScheduleConfigBodySchema,
) {}

type RunSaveCounsellingScheduleConfigServiceArgs = {
    query: SaveCounsellingScheduleConfigQueryDto;
    body: SaveCounsellingScheduleConfigBodyDto;
};

@Injectable()
export class SaveCounsellingScheduleConfigService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(
        args: RunSaveCounsellingScheduleConfigServiceArgs,
    ): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await save_counselling_schedule_config({
                dataSource: this.dataSource,
                week_start: requestPayload.week_start,
                week_end: requestPayload.week_end,
                value_order: requestPayload.value_order,
                owner_limit_per_value: requestPayload.owner_limit_per_value,
                default_capacity: requestPayload.default_capacity,
                capacities: requestPayload.capacities,
                constraints: requestPayload.constraints,
                enabled: requestPayload.enabled,
                title: requestPayload.title,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class SaveCounsellingScheduleConfigController {
    constructor(
        private readonly service: SaveCounsellingScheduleConfigService,
    ) {}

    @RequirePermission(
        'save_counselling_schedule_config',
        'save_schedule_config',
    )
    @buildEndpoint({
        method: API_METHOD_TYPES.PUT,
        path: '/counselling/schedule-config',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Save predefined counselling CSP rules',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runSaveCounsellingScheduleConfig(
        @Query() query: SaveCounsellingScheduleConfigQueryDto,
        @Body() body: SaveCounsellingScheduleConfigBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Save predefined counselling CSP rules',
        });
    }
}
