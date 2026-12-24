import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { read_mis_records } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ReadMisRecordsQuerySchema = z.object({});

export class ReadMisRecordsQueryDto extends createZodDto(
    ReadMisRecordsQuerySchema,
) {}

export const ReadMisRecordsBodySchema = z.object({
    scope: z.string(),
    district: z.string().optional(),
    role: z.string(),
    subject: z.string(),
    status: z.string().optional(),
    q: z.string().optional(),
});

export class ReadMisRecordsBodyDto extends createZodDto(
    ReadMisRecordsBodySchema,
) {}

type RunReadMisRecordsServiceArgs = {
    query: ReadMisRecordsQueryDto;
    body: ReadMisRecordsBodyDto;
};

@Injectable()
export class ReadMisRecordsService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunReadMisRecordsServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        // generated tool_details chain
        let rows = await read_mis_records({
            dataSource: this.dataSource,
            scope: requestPayload.scope,
            district: requestPayload.district,
            role: requestPayload.role,
            subject: requestPayload.subject,
            status: requestPayload.status,
            q: requestPayload.q,
        });
        return rows;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ReadMisRecordsController {
    constructor(private readonly service: ReadMisRecordsService) {}

    @RequirePermission('read_mis_records', 'read_records')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/mis/records',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'List MIS rows in the caller scope',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runReadMisRecords(
        @Query() query: ReadMisRecordsQueryDto,
        @Body() body: ReadMisRecordsBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'List MIS rows in the caller scope',
        });
    }
}
