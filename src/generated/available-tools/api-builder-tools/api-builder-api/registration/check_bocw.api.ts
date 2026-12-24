import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { check_bocw } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CheckBocwQuerySchema = z.object({});

export class CheckBocwQueryDto extends createZodDto(CheckBocwQuerySchema) {}

export const CheckBocwBodySchema = z.object({
    bocw_registration_no: z.string(),
    full_name: z.string().optional(),
    phone: z.string().optional(),
});

export class CheckBocwBodyDto extends createZodDto(CheckBocwBodySchema) {}

type RunCheckBocwServiceArgs = {
    query: CheckBocwQueryDto;
    body: CheckBocwBodyDto;
};

@Injectable()
export class CheckBocwService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunCheckBocwServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await check_bocw({
                dataSource: this.dataSource,
                bocw_registration_no: requestPayload.bocw_registration_no,
                full_name: requestPayload.full_name,
                phone: requestPayload.phone,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class CheckBocwController {
    constructor(private readonly service: CheckBocwService) {}

    @RequirePermission('check_bocw', 'check_bocw')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/registration/bocw/check',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'Check a BOCW number against the dummy Board register',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runCheckBocw(
        @Query() query: CheckBocwQueryDto,
        @Body() body: CheckBocwBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Check a BOCW number against the dummy Board register',
        });
    }
}
