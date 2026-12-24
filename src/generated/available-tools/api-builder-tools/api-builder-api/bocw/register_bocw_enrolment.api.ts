import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { register_bocw_enrolment } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RegisterBocwEnrolmentQuerySchema = z.object({});

export class RegisterBocwEnrolmentQueryDto extends createZodDto(
    RegisterBocwEnrolmentQuerySchema,
) {}

export const RegisterBocwEnrolmentBodySchema = z.object({
    bocw_enrolment_id: z.number(),
    role: z.string(),
});

export class RegisterBocwEnrolmentBodyDto extends createZodDto(
    RegisterBocwEnrolmentBodySchema,
) {}

type RunRegisterBocwEnrolmentServiceArgs = {
    query: RegisterBocwEnrolmentQueryDto;
    body: RegisterBocwEnrolmentBodyDto;
};

@Injectable()
export class RegisterBocwEnrolmentService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunRegisterBocwEnrolmentServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await register_bocw_enrolment({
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
export class RegisterBocwEnrolmentController {
    constructor(private readonly service: RegisterBocwEnrolmentService) {}

    @RequirePermission('register_bocw_enrolment', 'register')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/bocw/enrolments/register',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'Register a verified worker on the AP BOCW portal',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runRegisterBocwEnrolment(
        @Query() query: RegisterBocwEnrolmentQueryDto,
        @Body() body: RegisterBocwEnrolmentBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Register a verified worker on the AP BOCW portal',
        });
    }
}
