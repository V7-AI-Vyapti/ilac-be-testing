import { Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { list_worker_family_requests } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ListWorkerFamilyRequestsQuerySchema = z.object({
    page: z.coerce.number().optional(),
    limit: z.coerce.number().optional(),
});

export class ListWorkerFamilyRequestsQueryDto extends createZodDto(
    ListWorkerFamilyRequestsQuerySchema,
) {}

type RunListWorkerFamilyRequestsServiceArgs = {
    query: ListWorkerFamilyRequestsQueryDto;
};

@Injectable()
export class ListWorkerFamilyRequestsService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(
        args: RunListWorkerFamilyRequestsServiceArgs,
    ): Promise<unknown> {
        const requestPayload = {
            ...args.query,
        };

        // generated tool_details chain
        let payload = await list_worker_family_requests({
            dataSource: this.dataSource,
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
export class ListWorkerFamilyRequestsController {
    constructor(private readonly service: ListWorkerFamilyRequestsService) {}

    @RequirePermission('list_worker_family_requests', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/family/requests',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'List family member and visit requests',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runListWorkerFamilyRequests(
        @Query() query: ListWorkerFamilyRequestsQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query });
        return apiSuccess(data, {
            message: 'List family member and visit requests',
        });
    }
}
