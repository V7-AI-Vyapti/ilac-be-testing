import { Controller, Inject, Injectable, Param, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { get_worker_request } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const GetWorkerRequestQuerySchema = z.object({});

export class GetWorkerRequestQueryDto extends createZodDto(
    GetWorkerRequestQuerySchema,
) {}

export const GetWorkerRequestParamsSchema = z.object({
    request_id: z.string(),
});

export class GetWorkerRequestParamsDto extends createZodDto(
    GetWorkerRequestParamsSchema,
) {}

type RunGetWorkerRequestServiceArgs = {
    path: GetWorkerRequestParamsDto;
    query: GetWorkerRequestQueryDto;
};

@Injectable()
export class GetWorkerRequestService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunGetWorkerRequestServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.path,
        };

        // generated tool_details chain
        let payload = await get_worker_request({
            dataSource: this.dataSource,
            request_id: requestPayload.request_id,
        });
        return payload;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class GetWorkerRequestController {
    constructor(private readonly service: GetWorkerRequestService) {}

    @RequirePermission('get_worker_request', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/requests/:request_id',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Read one worker case',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runGetWorkerRequest(
        @Param() params: GetWorkerRequestParamsDto,
        @Query() query: GetWorkerRequestQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ path: params, query });
        return apiSuccess(data, {
            message: 'Read one worker case',
        });
    }
}
