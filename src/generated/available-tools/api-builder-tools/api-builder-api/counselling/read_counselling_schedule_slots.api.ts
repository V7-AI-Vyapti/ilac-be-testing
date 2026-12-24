import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { read_counselling_schedule_slots } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ReadCounsellingScheduleSlotsQuerySchema = z.object({});

export class ReadCounsellingScheduleSlotsQueryDto extends createZodDto(
    ReadCounsellingScheduleSlotsQuerySchema,
) {}

export const ReadCounsellingScheduleSlotsBodySchema = z.object({
    counselling_id: z.number(),
});

export class ReadCounsellingScheduleSlotsBodyDto extends createZodDto(
    ReadCounsellingScheduleSlotsBodySchema,
) {}

type RunReadCounsellingScheduleSlotsServiceArgs = {
    query: ReadCounsellingScheduleSlotsQueryDto;
    body: ReadCounsellingScheduleSlotsBodyDto;
};

@Injectable()
export class ReadCounsellingScheduleSlotsService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(
        args: RunReadCounsellingScheduleSlotsServiceArgs,
    ): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        // generated tool_details chain
        let rows = await read_counselling_schedule_slots({
            dataSource: this.dataSource,
            counselling_id: requestPayload.counselling_id,
        });
        return rows;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ReadCounsellingScheduleSlotsController {
    constructor(
        private readonly service: ReadCounsellingScheduleSlotsService,
    ) {}

    @RequirePermission('read_counselling_schedule_slots', 'read_slots')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/counselling/schedule/slots',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'List remaining counselling slots for one case',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runReadCounsellingScheduleSlots(
        @Query() query: ReadCounsellingScheduleSlotsQueryDto,
        @Body() body: ReadCounsellingScheduleSlotsBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'List remaining counselling slots for one case',
        });
    }
}
