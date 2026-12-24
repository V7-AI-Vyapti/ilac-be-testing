import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { read_counselling_preference } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ReadCounsellingPreferenceQuerySchema = z.object({});

export class ReadCounsellingPreferenceQueryDto extends createZodDto(
    ReadCounsellingPreferenceQuerySchema,
) {}

export const ReadCounsellingPreferenceBodySchema = z.object({
    worker_id: z.number(),
    dependent_id: z.number().optional(),
});

export class ReadCounsellingPreferenceBodyDto extends createZodDto(
    ReadCounsellingPreferenceBodySchema,
) {}

type RunReadCounsellingPreferenceServiceArgs = {
    query: ReadCounsellingPreferenceQueryDto;
    body: ReadCounsellingPreferenceBodyDto;
};

@Injectable()
export class ReadCounsellingPreferenceService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(
        args: RunReadCounsellingPreferenceServiceArgs,
    ): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        // generated tool_details chain
        let rows = await read_counselling_preference({
            dataSource: this.dataSource,
            worker_id: requestPayload.worker_id,
            dependent_id: requestPayload.dependent_id,
        });
        return rows;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ReadCounsellingPreferenceController {
    constructor(private readonly service: ReadCounsellingPreferenceService) {}

    @RequirePermission('read_counselling_preference', 'read_preference')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/counselling/preference',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Read the counselling preference screen',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runReadCounsellingPreference(
        @Query() query: ReadCounsellingPreferenceQueryDto,
        @Body() body: ReadCounsellingPreferenceBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Read the counselling preference screen',
        });
    }
}
