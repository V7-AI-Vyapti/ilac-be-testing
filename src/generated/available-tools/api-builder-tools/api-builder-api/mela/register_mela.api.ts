import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { register_mela } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RegisterMelaQuerySchema = z.object({});

export class RegisterMelaQueryDto extends createZodDto(
    RegisterMelaQuerySchema,
) {}

export const RegisterMelaBodySchema = z.object({
    job_mela_id: z.number(),
    worker_id: z.number(),
    preferred_employers: z.string(),
});

export class RegisterMelaBodyDto extends createZodDto(RegisterMelaBodySchema) {}

type RunRegisterMelaServiceArgs = {
    query: RegisterMelaQueryDto;
    body: RegisterMelaBodyDto;
};

@Injectable()
export class RegisterMelaService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunRegisterMelaServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await register_mela({
                dataSource: this.dataSource,
                job_mela_id: requestPayload.job_mela_id,
                worker_id: requestPayload.worker_id,
                preferred_employers: requestPayload.preferred_employers,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class RegisterMelaController {
    constructor(private readonly service: RegisterMelaService) {}

    @RequirePermission('register_mela', 'register_mela')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/mela/registrations',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Register a worker at a job mela',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runRegisterMela(
        @Query() query: RegisterMelaQueryDto,
        @Body() body: RegisterMelaBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Register a worker at a job mela',
        });
    }
}
