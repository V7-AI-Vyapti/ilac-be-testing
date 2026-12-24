import { Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { list_worker_schemes } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ListWorkerSchemesQuerySchema = z.object({
    owner: z.string().optional(),
    q: z.string().optional(),
    mine: z
        .enum(['true', 'false'])
        .transform((value) => value === 'true')
        .optional(),
    page: z.coerce.number().optional(),
    limit: z.coerce.number().optional(),
});

export class ListWorkerSchemesQueryDto extends createZodDto(
    ListWorkerSchemesQuerySchema,
) {}

type RunListWorkerSchemesServiceArgs = {
    query: ListWorkerSchemesQueryDto;
};

@Injectable()
export class ListWorkerSchemesService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunListWorkerSchemesServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
        };

        // generated tool_details chain
        let payload = await list_worker_schemes({
            dataSource: this.dataSource,
            owner: requestPayload.owner,
            q: requestPayload.q,
            mine: requestPayload.mine,
            page: requestPayload.page,
            limit: requestPayload.limit,
        });
        return payload;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListWorkerSchemesController {
    constructor(private readonly service: ListWorkerSchemesService) {}

    @RequirePermission('list_worker_schemes', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/schemes',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'List schemes for the worker household',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runListWorkerSchemes(
        @Query() query: ListWorkerSchemesQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query });
        return apiSuccess(data, {
            message: 'List schemes for the worker household',
        });
    }
}
