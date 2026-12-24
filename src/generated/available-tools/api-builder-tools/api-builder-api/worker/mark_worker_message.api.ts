import { Controller, Inject, Injectable, Param, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { mark_worker_message } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const MarkWorkerMessageQuerySchema = z.object({});

export class MarkWorkerMessageQueryDto extends createZodDto(
    MarkWorkerMessageQuerySchema,
) {}

export const MarkWorkerMessageParamsSchema = z.object({
    message_id: z.string(),
});

export class MarkWorkerMessageParamsDto extends createZodDto(
    MarkWorkerMessageParamsSchema,
) {}

type RunMarkWorkerMessageServiceArgs = {
    path: MarkWorkerMessageParamsDto;
    query: MarkWorkerMessageQueryDto;
};

@Injectable()
export class MarkWorkerMessageService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunMarkWorkerMessageServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.path,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await mark_worker_message({
                dataSource: this.dataSource,
                message_id: requestPayload.message_id,
            });
            return payload;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class MarkWorkerMessageController {
    constructor(private readonly service: MarkWorkerMessageService) {}

    @RequirePermission('mark_worker_message', 'update')
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/messages/:message_id',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Mark a worker message read',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runMarkWorkerMessage(
        @Param() params: MarkWorkerMessageParamsDto,
        @Query() query: MarkWorkerMessageQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ path: params, query });
        return apiSuccess(data, {
            message: 'Mark a worker message read',
        });
    }
}
