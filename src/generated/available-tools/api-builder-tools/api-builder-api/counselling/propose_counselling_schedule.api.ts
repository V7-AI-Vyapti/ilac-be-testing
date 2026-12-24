import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { propose_counselling_schedule } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ProposeCounsellingScheduleQuerySchema = z.object({});

export class ProposeCounsellingScheduleQueryDto extends createZodDto(
    ProposeCounsellingScheduleQuerySchema,
) {}

export const ProposeCounsellingScheduleBodySchema = z.object({
    week_start: z.string().optional(),
});

export class ProposeCounsellingScheduleBodyDto extends createZodDto(
    ProposeCounsellingScheduleBodySchema,
) {}

type RunProposeCounsellingScheduleServiceArgs = {
    query: ProposeCounsellingScheduleQueryDto;
    body: ProposeCounsellingScheduleBodyDto;
};

@Injectable()
export class ProposeCounsellingScheduleService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(
        args: RunProposeCounsellingScheduleServiceArgs,
    ): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await propose_counselling_schedule({
                dataSource: this.dataSource,
                week_start: requestPayload.week_start,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ProposeCounsellingScheduleController {
    constructor(private readonly service: ProposeCounsellingScheduleService) {}

    @RequirePermission('propose_counselling_schedule', 'propose_schedule')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/counselling/schedule/propose',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'Propose counselling slots for open referred cases',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runProposeCounsellingSchedule(
        @Query() query: ProposeCounsellingScheduleQueryDto,
        @Body() body: ProposeCounsellingScheduleBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Propose counselling slots for open referred cases',
        });
    }
}
