import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { register_worker_job_mela } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RegisterWorkerJobMelaQuerySchema = z.object({});

export class RegisterWorkerJobMelaQueryDto extends createZodDto(
    RegisterWorkerJobMelaQuerySchema,
) {}

export const RegisterWorkerJobMelaBodySchema = z.object({
    preferred_employers: z.string().optional(),
});

export class RegisterWorkerJobMelaBodyDto extends createZodDto(
    RegisterWorkerJobMelaBodySchema,
) {}

type RunRegisterWorkerJobMelaServiceArgs = {
    query: RegisterWorkerJobMelaQueryDto;
    body: RegisterWorkerJobMelaBodyDto;
};

@Injectable()
export class RegisterWorkerJobMelaService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunRegisterWorkerJobMelaServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await register_worker_job_mela({
                dataSource: this.dataSource,
                preferred_employers: requestPayload.preferred_employers,
            });
            return payload;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class RegisterWorkerJobMelaController {
    constructor(private readonly service: RegisterWorkerJobMelaService) {}

    @RequirePermission('register_worker_job_mela', 'register')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/job-mela',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Register for the job mela',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runRegisterWorkerJobMela(
        @Query() query: RegisterWorkerJobMelaQueryDto,
        @Body() body: RegisterWorkerJobMelaBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Register for the job mela',
        });
    }
}
