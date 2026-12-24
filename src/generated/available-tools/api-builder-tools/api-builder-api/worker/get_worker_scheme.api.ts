import { Controller, Inject, Injectable, Param, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { get_worker_scheme } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const GetWorkerSchemeQuerySchema = z.object({});

export class GetWorkerSchemeQueryDto extends createZodDto(
    GetWorkerSchemeQuerySchema,
) {}

export const GetWorkerSchemeParamsSchema = z.object({
    scheme_id: z.string(),
});

export class GetWorkerSchemeParamsDto extends createZodDto(
    GetWorkerSchemeParamsSchema,
) {}

type RunGetWorkerSchemeServiceArgs = {
    path: GetWorkerSchemeParamsDto;
    query: GetWorkerSchemeQueryDto;
};

@Injectable()
export class GetWorkerSchemeService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunGetWorkerSchemeServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.path,
        };

        // generated tool_details chain
        let payload = await get_worker_scheme({
            dataSource: this.dataSource,
            scheme_id: requestPayload.scheme_id,
        });
        return payload;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class GetWorkerSchemeController {
    constructor(private readonly service: GetWorkerSchemeService) {}

    @RequirePermission('get_worker_scheme', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/schemes/:scheme_id',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Read one scheme for the household',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runGetWorkerScheme(
        @Param() params: GetWorkerSchemeParamsDto,
        @Query() query: GetWorkerSchemeQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ path: params, query });
        return apiSuccess(data, {
            message: 'Read one scheme for the household',
        });
    }
}
