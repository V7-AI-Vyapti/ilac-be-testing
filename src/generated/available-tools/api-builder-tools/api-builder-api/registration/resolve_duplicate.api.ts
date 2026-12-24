import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { resolve_duplicate } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ResolveDuplicateQuerySchema = z.object({});

export class ResolveDuplicateQueryDto extends createZodDto(
    ResolveDuplicateQuerySchema,
) {}

export const ResolveDuplicateBodySchema = z.object({
    worker_id: z.number(),
    decision: z.string(),
    reason: z.string().optional(),
});

export class ResolveDuplicateBodyDto extends createZodDto(
    ResolveDuplicateBodySchema,
) {}

type RunResolveDuplicateServiceArgs = {
    query: ResolveDuplicateQueryDto;
    body: ResolveDuplicateBodyDto;
};

@Injectable()
export class ResolveDuplicateService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunResolveDuplicateServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await resolve_duplicate({
                dataSource: this.dataSource,
                worker_id: requestPayload.worker_id,
                decision: requestPayload.decision,
                reason: requestPayload.reason,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ResolveDuplicateController {
    constructor(private readonly service: ResolveDuplicateService) {}

    @RequirePermission('resolve_duplicate', 'resolve_duplicate')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/registration/duplicates/resolve',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Keep one worker and drop the copy',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runResolveDuplicate(
        @Query() query: ResolveDuplicateQueryDto,
        @Body() body: ResolveDuplicateBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Keep one worker and drop the copy',
        });
    }
}
