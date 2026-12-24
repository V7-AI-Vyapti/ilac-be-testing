import { Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { read_pathway_config } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ReadPathwayConfigQuerySchema = z.object({});

export class ReadPathwayConfigQueryDto extends createZodDto(
    ReadPathwayConfigQuerySchema,
) {}

type RunReadPathwayConfigServiceArgs = {
    query: ReadPathwayConfigQueryDto;
};

@Injectable()
export class ReadPathwayConfigService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunReadPathwayConfigServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await read_pathway_config({
                dataSource: this.dataSource,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ReadPathwayConfigController {
    constructor(private readonly service: ReadPathwayConfigService) {}

    @RequirePermission('read_pathway_config', 'read_pathway_config')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/counselling/pathway-config',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'Read the skill catalogue and mapping rules',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runReadPathwayConfig(
        @Query() query: ReadPathwayConfigQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query });
        return apiSuccess(data, {
            message: 'Read the skill catalogue and mapping rules',
        });
    }
}
