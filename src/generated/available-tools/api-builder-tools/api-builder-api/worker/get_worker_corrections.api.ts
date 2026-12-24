import { Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { get_worker_corrections } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const GetWorkerCorrectionsQuerySchema = z.object({
    page: z.coerce.number().optional(),
    limit: z.coerce.number().optional(),
});

export class GetWorkerCorrectionsQueryDto extends createZodDto(
    GetWorkerCorrectionsQuerySchema,
) {}

type RunGetWorkerCorrectionsServiceArgs = {
    query: GetWorkerCorrectionsQueryDto;
};

@Injectable()
export class GetWorkerCorrectionsService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunGetWorkerCorrectionsServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
        };

        // generated tool_details chain
        let payload = await get_worker_corrections({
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
export class GetWorkerCorrectionsController {
    constructor(private readonly service: GetWorkerCorrectionsService) {}

    @RequirePermission('get_worker_corrections', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/profile/corrections',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'Read profile correction fields and requests',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runGetWorkerCorrections(
        @Query() query: GetWorkerCorrectionsQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query });
        return apiSuccess(data, {
            message: 'Read profile correction fields and requests',
        });
    }
}
