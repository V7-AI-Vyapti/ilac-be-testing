import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { set_worker_work_status } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SetWorkerWorkStatusQuerySchema = z.object({});

export class SetWorkerWorkStatusQueryDto extends createZodDto(
    SetWorkerWorkStatusQuerySchema,
) {}

export const SetWorkerWorkStatusBodySchema = z.object({
    worker_id: z.number(),
    work_status: z.string(),
});

export class SetWorkerWorkStatusBodyDto extends createZodDto(
    SetWorkerWorkStatusBodySchema,
) {}

type RunSetWorkerWorkStatusServiceArgs = {
    query: SetWorkerWorkStatusQueryDto;
    body: SetWorkerWorkStatusBodyDto;
};

@Injectable()
export class SetWorkerWorkStatusService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunSetWorkerWorkStatusServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await set_worker_work_status({
                dataSource: this.dataSource,
                worker_id: requestPayload.worker_id,
                work_status: requestPayload.work_status,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class SetWorkerWorkStatusController {
    constructor(private readonly service: SetWorkerWorkStatusService) {}

    @RequirePermission('set_worker_work_status', 'set_status')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/staff/workers/status',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'Set a worker unfinished, in perusal, sent back, or committed',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runSetWorkerWorkStatus(
        @Query() query: SetWorkerWorkStatusQueryDto,
        @Body() body: SetWorkerWorkStatusBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message:
                'Set a worker unfinished, in perusal, sent back, or committed',
        });
    }
}
