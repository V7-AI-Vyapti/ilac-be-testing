import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { read_staff_home } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ReadStaffHomeQuerySchema = z.object({});

export class ReadStaffHomeQueryDto extends createZodDto(
    ReadStaffHomeQuerySchema,
) {}

export const ReadStaffHomeBodySchema = z.object({
    assignment_key: z.string().optional(),
});

export class ReadStaffHomeBodyDto extends createZodDto(
    ReadStaffHomeBodySchema,
) {}

type RunReadStaffHomeServiceArgs = {
    query: ReadStaffHomeQueryDto;
    body: ReadStaffHomeBodyDto;
};

@Injectable()
export class ReadStaffHomeService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunReadStaffHomeServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        // generated tool_details chain
        let rows = await read_staff_home({
            dataSource: this.dataSource,
            assignment_key: requestPayload.assignment_key,
        });
        return rows;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ReadStaffHomeController {
    constructor(private readonly service: ReadStaffHomeService) {}

    @RequirePermission('read_staff_home', 'read_home')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/staff/home',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'Read Field Staff home counts and enrolment targets',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runReadStaffHome(
        @Query() query: ReadStaffHomeQueryDto,
        @Body() body: ReadStaffHomeBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Read Field Staff home counts and enrolment targets',
        });
    }
}
