import { Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { get_worker_availability } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const GetWorkerAvailabilityQuerySchema = z.object({});

export class GetWorkerAvailabilityQueryDto extends createZodDto(
    GetWorkerAvailabilityQuerySchema,
) {}

type RunGetWorkerAvailabilityServiceArgs = {
    query: GetWorkerAvailabilityQueryDto;
};

@Injectable()
export class GetWorkerAvailabilityService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunGetWorkerAvailabilityServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
        };

        // generated tool_details chain
        let payload = await get_worker_availability({
            dataSource: this.dataSource,
        });
        return payload;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class GetWorkerAvailabilityController {
    constructor(private readonly service: GetWorkerAvailabilityService) {}

    @RequirePermission('get_worker_availability', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/profile/availability',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Read counselling availability',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runGetWorkerAvailability(
        @Query() query: GetWorkerAvailabilityQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query });
        return apiSuccess(data, {
            message: 'Read counselling availability',
        });
    }
}
