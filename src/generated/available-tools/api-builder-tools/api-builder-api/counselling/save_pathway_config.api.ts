import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { save_pathway_config } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SavePathwayConfigQuerySchema = z.object({});

export class SavePathwayConfigQueryDto extends createZodDto(
    SavePathwayConfigQuerySchema,
) {}

export const SavePathwayConfigBodySchema = z.object({
    qualifications: z.array(z.unknown()).optional(),
    skill_links: z.array(z.unknown()).optional(),
    start_rules: z.array(z.unknown()).optional(),
    goal_rules: z.array(z.unknown()).optional(),
    algorithm: z.string().optional(),
    heuristic_mode: z.string().optional(),
    compare: z.boolean().optional(),
});

export class SavePathwayConfigBodyDto extends createZodDto(
    SavePathwayConfigBodySchema,
) {}

type RunSavePathwayConfigServiceArgs = {
    query: SavePathwayConfigQueryDto;
    body: SavePathwayConfigBodyDto;
};

@Injectable()
export class SavePathwayConfigService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunSavePathwayConfigServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await save_pathway_config({
                dataSource: this.dataSource,
                qualifications: requestPayload.qualifications,
                skill_links: requestPayload.skill_links,
                start_rules: requestPayload.start_rules,
                goal_rules: requestPayload.goal_rules,
                algorithm: requestPayload.algorithm,
                heuristic_mode: requestPayload.heuristic_mode,
                compare: requestPayload.compare,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class SavePathwayConfigController {
    constructor(private readonly service: SavePathwayConfigService) {}

    @RequirePermission('save_pathway_config', 'save_pathway_config')
    @buildEndpoint({
        method: API_METHOD_TYPES.PUT,
        path: '/counselling/pathway-config',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'Replace the skill catalogue and mapping rules',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runSavePathwayConfig(
        @Query() query: SavePathwayConfigQueryDto,
        @Body() body: SavePathwayConfigBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Replace the skill catalogue and mapping rules',
        });
    }
}
