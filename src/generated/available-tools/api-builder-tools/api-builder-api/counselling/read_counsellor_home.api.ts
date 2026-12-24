import { Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { read_counsellor_home } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ReadCounsellorHomeQuerySchema = z.object({});

export class ReadCounsellorHomeQueryDto extends createZodDto(
    ReadCounsellorHomeQuerySchema,
) {}

type RunReadCounsellorHomeServiceArgs = {
    query: ReadCounsellorHomeQueryDto;
};

@Injectable()
export class ReadCounsellorHomeService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunReadCounsellorHomeServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
        };

        // generated tool_details chain
        let rows = await read_counsellor_home({ dataSource: this.dataSource });
        return rows;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ReadCounsellorHomeController {
    constructor(private readonly service: ReadCounsellorHomeService) {}

    @RequirePermission('read_counsellor_home', 'read_home')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/counselling/home',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Read counsellor home counts and cases',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runReadCounsellorHome(
        @Query() query: ReadCounsellorHomeQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query });
        return apiSuccess(data, {
            message: 'Read counsellor home counts and cases',
        });
    }
}
