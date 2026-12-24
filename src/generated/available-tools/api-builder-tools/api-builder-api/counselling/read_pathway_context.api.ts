import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { read_pathway_context } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ReadPathwayContextQuerySchema = z.object({});

export class ReadPathwayContextQueryDto extends createZodDto(
    ReadPathwayContextQuerySchema,
) {}

export const ReadPathwayContextBodySchema = z.object({
    counselling_id: z.number(),
});

export class ReadPathwayContextBodyDto extends createZodDto(
    ReadPathwayContextBodySchema,
) {}

type RunReadPathwayContextServiceArgs = {
    query: ReadPathwayContextQueryDto;
    body: ReadPathwayContextBodyDto;
};

@Injectable()
export class ReadPathwayContextService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunReadPathwayContextServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await read_pathway_context({
                dataSource: this.dataSource,
                counselling_id: requestPayload.counselling_id,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ReadPathwayContextController {
    constructor(private readonly service: ReadPathwayContextService) {}

    @RequirePermission('read_pathway_context', 'read_context')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/counselling/pathways/context',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'Read pathway facts for one counselling case',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runReadPathwayContext(
        @Query() query: ReadPathwayContextQueryDto,
        @Body() body: ReadPathwayContextBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Read pathway facts for one counselling case',
        });
    }
}
