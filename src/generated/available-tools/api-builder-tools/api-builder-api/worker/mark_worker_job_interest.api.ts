import { Controller, Inject, Injectable, Param, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { mark_worker_job_interest } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const MarkWorkerJobInterestQuerySchema = z.object({});

export class MarkWorkerJobInterestQueryDto extends createZodDto(
    MarkWorkerJobInterestQuerySchema,
) {}

export const MarkWorkerJobInterestParamsSchema = z.object({
    job_id: z.string(),
});

export class MarkWorkerJobInterestParamsDto extends createZodDto(
    MarkWorkerJobInterestParamsSchema,
) {}

type RunMarkWorkerJobInterestServiceArgs = {
    path: MarkWorkerJobInterestParamsDto;
    query: MarkWorkerJobInterestQueryDto;
};

@Injectable()
export class MarkWorkerJobInterestService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunMarkWorkerJobInterestServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.path,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await mark_worker_job_interest({
                dataSource: this.dataSource,
                job_id: requestPayload.job_id,
            });
            return payload;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class MarkWorkerJobInterestController {
    constructor(private readonly service: MarkWorkerJobInterestService) {}

    @RequirePermission('mark_worker_job_interest', 'interest')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/jobs/:job_id',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Mark interest in a job',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runMarkWorkerJobInterest(
        @Param() params: MarkWorkerJobInterestParamsDto,
        @Query() query: MarkWorkerJobInterestQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ path: params, query });
        return apiSuccess(data, {
            message: 'Mark interest in a job',
        });
    }
}
