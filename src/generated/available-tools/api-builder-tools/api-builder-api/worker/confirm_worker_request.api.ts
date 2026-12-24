import {
    Body,
    Controller,
    Inject,
    Injectable,
    Param,
    Query,
} from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { confirm_worker_request } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ConfirmWorkerRequestQuerySchema = z.object({});

export class ConfirmWorkerRequestQueryDto extends createZodDto(
    ConfirmWorkerRequestQuerySchema,
) {}

export const ConfirmWorkerRequestBodySchema = z.object({
    action: z.string(),
});

export class ConfirmWorkerRequestBodyDto extends createZodDto(
    ConfirmWorkerRequestBodySchema,
) {}

export const ConfirmWorkerRequestParamsSchema = z.object({
    request_id: z.string(),
});

export class ConfirmWorkerRequestParamsDto extends createZodDto(
    ConfirmWorkerRequestParamsSchema,
) {}

type RunConfirmWorkerRequestServiceArgs = {
    path: ConfirmWorkerRequestParamsDto;
    query: ConfirmWorkerRequestQueryDto;
    body: ConfirmWorkerRequestBodyDto;
};

@Injectable()
export class ConfirmWorkerRequestService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunConfirmWorkerRequestServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
            ...args.path,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await confirm_worker_request({
                dataSource: this.dataSource,
                request_id: requestPayload.request_id,
                action: requestPayload.action,
            });
            return payload;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ConfirmWorkerRequestController {
    constructor(private readonly service: ConfirmWorkerRequestService) {}

    @RequirePermission('confirm_worker_request', 'confirm')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/requests/:request_id',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Confirm scholarship receipt',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runConfirmWorkerRequest(
        @Param() params: ConfirmWorkerRequestParamsDto,
        @Query() query: ConfirmWorkerRequestQueryDto,
        @Body() body: ConfirmWorkerRequestBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ path: params, query, body });
        return apiSuccess(data, {
            message: 'Confirm scholarship receipt',
        });
    }
}
