import { Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { read_counsellor_availability } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ReadCounsellorAvailabilityQuerySchema = z.object({
    counsellor_name: z.string().optional(),
});

export class ReadCounsellorAvailabilityQueryDto extends createZodDto(
    ReadCounsellorAvailabilityQuerySchema,
) {}

type RunReadCounsellorAvailabilityServiceArgs = {
    query: ReadCounsellorAvailabilityQueryDto;
};

@Injectable()
export class ReadCounsellorAvailabilityService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(
        args: RunReadCounsellorAvailabilityServiceArgs,
    ): Promise<unknown> {
        const requestPayload = {
            ...args.query,
        };

        // generated tool_details chain
        let rows = await read_counsellor_availability({
            dataSource: this.dataSource,
            counsellor_name: requestPayload.counsellor_name,
        });
        return rows;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ReadCounsellorAvailabilityController {
    constructor(private readonly service: ReadCounsellorAvailabilityService) {}

    @RequirePermission('read_counsellor_availability', 'read_availability')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/counselling/availability',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'Read counsellor weekly slots and date exceptions',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runReadCounsellorAvailability(
        @Query() query: ReadCounsellorAvailabilityQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query });
        return apiSuccess(data, {
            message: 'Read counsellor weekly slots and date exceptions',
        });
    }
}
