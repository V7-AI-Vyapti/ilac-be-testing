import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { verify_bocw_enrolment } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const VerifyBocwEnrolmentQuerySchema = z.object({});

export class VerifyBocwEnrolmentQueryDto extends createZodDto(
    VerifyBocwEnrolmentQuerySchema,
) {}

export const VerifyBocwEnrolmentBodySchema = z.object({
    bocw_enrolment_id: z.number(),
    role: z.string(),
});

export class VerifyBocwEnrolmentBodyDto extends createZodDto(
    VerifyBocwEnrolmentBodySchema,
) {}

type RunVerifyBocwEnrolmentServiceArgs = {
    query: VerifyBocwEnrolmentQueryDto;
    body: VerifyBocwEnrolmentBodyDto;
};

@Injectable()
export class VerifyBocwEnrolmentService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunVerifyBocwEnrolmentServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await verify_bocw_enrolment({
                dataSource: this.dataSource,
                bocw_enrolment_id: requestPayload.bocw_enrolment_id,
                role: requestPayload.role,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class VerifyBocwEnrolmentController {
    constructor(private readonly service: VerifyBocwEnrolmentService) {}

    @RequirePermission('verify_bocw_enrolment', 'verify')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/bocw/enrolments/verify',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Mark BOCW enrolment documents verified',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runVerifyBocwEnrolment(
        @Query() query: VerifyBocwEnrolmentQueryDto,
        @Body() body: VerifyBocwEnrolmentBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Mark BOCW enrolment documents verified',
        });
    }
}
