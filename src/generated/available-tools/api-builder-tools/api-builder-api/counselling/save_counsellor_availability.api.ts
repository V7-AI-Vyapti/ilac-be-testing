import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { save_counsellor_availability } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SaveCounsellorAvailabilityQuerySchema = z.object({});

export class SaveCounsellorAvailabilityQueryDto extends createZodDto(
    SaveCounsellorAvailabilityQuerySchema,
) {}

export const SaveCounsellorAvailabilityBodySchema = z.object({
    weekly_slots: z.array(z.unknown()),
    unavailable_dates: z.array(z.unknown()).optional(),
    modes: z.array(z.unknown()).optional(),
    centres: z.array(z.unknown()).optional(),
    counsellor_name: z.string().optional(),
});

export class SaveCounsellorAvailabilityBodyDto extends createZodDto(
    SaveCounsellorAvailabilityBodySchema,
) {}

type RunSaveCounsellorAvailabilityServiceArgs = {
    query: SaveCounsellorAvailabilityQueryDto;
    body: SaveCounsellorAvailabilityBodyDto;
};

@Injectable()
export class SaveCounsellorAvailabilityService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(
        args: RunSaveCounsellorAvailabilityServiceArgs,
    ): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await save_counsellor_availability({
                dataSource: this.dataSource,
                weekly_slots: requestPayload.weekly_slots,
                unavailable_dates: requestPayload.unavailable_dates,
                modes: requestPayload.modes,
                centres: requestPayload.centres,
                counsellor_name: requestPayload.counsellor_name,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class SaveCounsellorAvailabilityController {
    constructor(private readonly service: SaveCounsellorAvailabilityService) {}

    @RequirePermission('save_counsellor_availability', 'save_availability')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/counselling/availability',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'Save counsellor weekly slots and date exceptions',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runSaveCounsellorAvailability(
        @Query() query: SaveCounsellorAvailabilityQueryDto,
        @Body() body: SaveCounsellorAvailabilityBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Save counsellor weekly slots and date exceptions',
        });
    }
}
