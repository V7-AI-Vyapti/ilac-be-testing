import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { list_worker_household } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ListWorkerHouseholdQuerySchema = z.object({});

export class ListWorkerHouseholdQueryDto extends createZodDto(
    ListWorkerHouseholdQuerySchema,
) {}

export const ListWorkerHouseholdBodySchema = z.object({
    worker_id: z.number(),
});

export class ListWorkerHouseholdBodyDto extends createZodDto(
    ListWorkerHouseholdBodySchema,
) {}

type RunListWorkerHouseholdServiceArgs = {
    query: ListWorkerHouseholdQueryDto;
    body: ListWorkerHouseholdBodyDto;
};

@Injectable()
export class ListWorkerHouseholdService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunListWorkerHouseholdServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        // generated tool_details chain
        let rows = await list_worker_household({
            dataSource: this.dataSource,
            worker_id: requestPayload.worker_id,
        });
        return rows;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListWorkerHouseholdController {
    constructor(private readonly service: ListWorkerHouseholdService) {}

    @RequirePermission('list_worker_household', 'read')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/workers/household',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'List a worker household, with the worker as Self',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runListWorkerHousehold(
        @Query() query: ListWorkerHouseholdQueryDto,
        @Body() body: ListWorkerHouseholdBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'List a worker household, with the worker as Self',
        });
    }
}
