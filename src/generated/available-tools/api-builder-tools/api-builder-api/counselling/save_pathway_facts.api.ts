import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { save_pathway_facts } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SavePathwayFactsQuerySchema = z.object({});

export class SavePathwayFactsQueryDto extends createZodDto(
    SavePathwayFactsQuerySchema,
) {}

export const SavePathwayFactsBodySchema = z.object({
    counselling_id: z.number(),
    interests: z.string().optional(),
    constraints: z.string().optional(),
    from_code: z.string().optional(),
    to_code: z.string().optional(),
});

export class SavePathwayFactsBodyDto extends createZodDto(
    SavePathwayFactsBodySchema,
) {}

type RunSavePathwayFactsServiceArgs = {
    query: SavePathwayFactsQueryDto;
    body: SavePathwayFactsBodyDto;
};

@Injectable()
export class SavePathwayFactsService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunSavePathwayFactsServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await save_pathway_facts({
                dataSource: this.dataSource,
                counselling_id: requestPayload.counselling_id,
                interests: requestPayload.interests,
                constraints: requestPayload.constraints,
                from_code: requestPayload.from_code,
                to_code: requestPayload.to_code,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class SavePathwayFactsController {
    constructor(private readonly service: SavePathwayFactsService) {}

    @RequirePermission('save_pathway_facts', 'save_facts')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/counselling/pathways/facts',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Save pathway facts on a counselling case',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runSavePathwayFacts(
        @Query() query: SavePathwayFactsQueryDto,
        @Body() body: SavePathwayFactsBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Save pathway facts on a counselling case',
        });
    }
}
