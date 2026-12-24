import { Controller, Inject, Injectable, Param, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { get_worker_message } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const GetWorkerMessageQuerySchema = z.object({});

export class GetWorkerMessageQueryDto extends createZodDto(
    GetWorkerMessageQuerySchema,
) {}

export const GetWorkerMessageParamsSchema = z.object({
    message_id: z.string(),
});

export class GetWorkerMessageParamsDto extends createZodDto(
    GetWorkerMessageParamsSchema,
) {}

type RunGetWorkerMessageServiceArgs = {
    path: GetWorkerMessageParamsDto;
    query: GetWorkerMessageQueryDto;
};

@Injectable()
export class GetWorkerMessageService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunGetWorkerMessageServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.path,
        };

        // generated tool_details chain
        let payload = await get_worker_message({
            dataSource: this.dataSource,
            message_id: requestPayload.message_id,
        });
        return payload;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class GetWorkerMessageController {
    constructor(private readonly service: GetWorkerMessageService) {}

    @RequirePermission('get_worker_message', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/messages/:message_id',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Open a worker message',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runGetWorkerMessage(
        @Param() params: GetWorkerMessageParamsDto,
        @Query() query: GetWorkerMessageQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ path: params, query });
        return apiSuccess(data, {
            message: 'Open a worker message',
        });
    }
}
