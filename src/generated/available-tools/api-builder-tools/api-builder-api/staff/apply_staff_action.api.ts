import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { apply_staff_action } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ApplyStaffActionQuerySchema = z.object({});

export class ApplyStaffActionQueryDto extends createZodDto(
    ApplyStaffActionQuerySchema,
) {}

export const ApplyStaffActionBodySchema = z.object({
    action: z.string(),
    id: z.string().optional(),
    worker_id: z.number().optional(),
});

export class ApplyStaffActionBodyDto extends createZodDto(
    ApplyStaffActionBodySchema,
) {}

type RunApplyStaffActionServiceArgs = {
    query: ApplyStaffActionQueryDto;
    body: ApplyStaffActionBodyDto;
};

@Injectable()
export class ApplyStaffActionService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunApplyStaffActionServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await apply_staff_action({
                dataSource: this.dataSource,
                action: requestPayload.action,
                id: requestPayload.id,
                worker_id: requestPayload.worker_id,
            });
            return payload;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ApplyStaffActionController {
    constructor(private readonly service: ApplyStaffActionService) {}

    @RequirePermission('apply_staff_action', 'apply')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/staff/actions',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'Apply a staff transition the worker app displays',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runApplyStaffAction(
        @Query() query: ApplyStaffActionQueryDto,
        @Body() body: ApplyStaffActionBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Apply a staff transition the worker app displays',
        });
    }
}
