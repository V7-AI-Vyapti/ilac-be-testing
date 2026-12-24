import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { confirm_pathway } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ConfirmPathwayQuerySchema = z.object({});

export class ConfirmPathwayQueryDto extends createZodDto(
    ConfirmPathwayQuerySchema,
) {}

export const ConfirmPathwayBodySchema = z.object({
    counselling_id: z.number(),
    path: z.string(),
    weeks: z.number(),
});

export class ConfirmPathwayBodyDto extends createZodDto(
    ConfirmPathwayBodySchema,
) {}

type RunConfirmPathwayServiceArgs = {
    query: ConfirmPathwayQueryDto;
    body: ConfirmPathwayBodyDto;
};

@Injectable()
export class ConfirmPathwayService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunConfirmPathwayServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await confirm_pathway({
                dataSource: this.dataSource,
                counselling_id: requestPayload.counselling_id,
                path: requestPayload.path,
                weeks: requestPayload.weeks,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ConfirmPathwayController {
    constructor(private readonly service: ConfirmPathwayService) {}

    @RequirePermission('confirm_pathway', 'confirm_pathway')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/counselling/pathways/confirm',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Confirm the recommended skill route',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runConfirmPathway(
        @Query() query: ConfirmPathwayQueryDto,
        @Body() body: ConfirmPathwayBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Confirm the recommended skill route',
        });
    }
}
