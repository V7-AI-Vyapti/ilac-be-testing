import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { list_counselling_cases } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ListCounsellingCasesQuerySchema = z.object({});

export class ListCounsellingCasesQueryDto extends createZodDto(
    ListCounsellingCasesQuerySchema,
) {}

export const ListCounsellingCasesBodySchema = z.object({
    page: z.number().optional(),
    limit: z.number().optional(),
    search: z.string().optional(),
    sort_by: z.string().optional(),
    sort_order: z.string().optional(),
    worker_id: z.number().optional(),
    dependent_id: z.number().optional(),
});

export class ListCounsellingCasesBodyDto extends createZodDto(
    ListCounsellingCasesBodySchema,
) {}

type RunListCounsellingCasesServiceArgs = {
    query: ListCounsellingCasesQueryDto;
    body: ListCounsellingCasesBodyDto;
};

@Injectable()
export class ListCounsellingCasesService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunListCounsellingCasesServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        // generated tool_details chain
        let rows = await list_counselling_cases({
            dataSource: this.dataSource,
            page: requestPayload.page,
            limit: requestPayload.limit,
            search: requestPayload.search,
            sortBy: requestPayload.sort_by,
            sortOrder: requestPayload.sort_order,
            worker_id: requestPayload.worker_id,
            dependent_id: requestPayload.dependent_id,
        });
        return rows;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListCounsellingCasesController {
    constructor(private readonly service: ListCounsellingCasesService) {}

    @RequirePermission('list_counselling_cases', 'read')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/counselling/cases',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'List counselling cases with next milestone and final status',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runListCounsellingCases(
        @Query() query: ListCounsellingCasesQueryDto,
        @Body() body: ListCounsellingCasesBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message:
                'List counselling cases with next milestone and final status',
        });
    }
}
