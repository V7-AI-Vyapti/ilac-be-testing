import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { save_plan } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SavePlanQuerySchema = z.object({});

export class SavePlanQueryDto extends createZodDto(SavePlanQuerySchema) {}

export const SavePlanBodySchema = z.object({
    worker_id: z.number(),
    plan: z.string(),
    otp: z.string().optional(),
});

export class SavePlanBodyDto extends createZodDto(SavePlanBodySchema) {}

type RunSavePlanServiceArgs = {
    query: SavePlanQueryDto;
    body: SavePlanBodyDto;
};

@Injectable()
export class SavePlanService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunSavePlanServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await save_plan({
                dataSource: this.dataSource,
                worker_id: requestPayload.worker_id,
                plan: requestPayload.plan,
                otp: requestPayload.otp,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class SavePlanController {
    constructor(private readonly service: SavePlanService) {}

    @RequirePermission('save_plan', 'save_plan')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/registration/plans',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Save the worker development plan',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runSavePlan(
        @Query() query: SavePlanQueryDto,
        @Body() body: SavePlanBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Save the worker development plan',
        });
    }
}
