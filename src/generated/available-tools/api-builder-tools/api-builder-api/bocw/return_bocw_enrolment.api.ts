import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { return_bocw_enrolment } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ReturnBocwEnrolmentQuerySchema = z.object({});

export class ReturnBocwEnrolmentQueryDto extends createZodDto(
    ReturnBocwEnrolmentQuerySchema,
) {}

export const ReturnBocwEnrolmentBodySchema = z.object({
    bocw_enrolment_id: z.number(),
    reason: z.string().optional(),
    role: z.string(),
});

export class ReturnBocwEnrolmentBodyDto extends createZodDto(
    ReturnBocwEnrolmentBodySchema,
) {}

type RunReturnBocwEnrolmentServiceArgs = {
    query: ReturnBocwEnrolmentQueryDto;
    body: ReturnBocwEnrolmentBodyDto;
};

@Injectable()
export class ReturnBocwEnrolmentService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunReturnBocwEnrolmentServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await return_bocw_enrolment({
                dataSource: this.dataSource,
                bocw_enrolment_id: requestPayload.bocw_enrolment_id,
                reason: requestPayload.reason,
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
export class ReturnBocwEnrolmentController {
    constructor(private readonly service: ReturnBocwEnrolmentService) {}

    @RequirePermission('return_bocw_enrolment', 'return')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/bocw/enrolments/return',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'Return a BOCW enrolment referral to Field Staff',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runReturnBocwEnrolment(
        @Query() query: ReturnBocwEnrolmentQueryDto,
        @Body() body: ReturnBocwEnrolmentBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Return a BOCW enrolment referral to Field Staff',
        });
    }
}
