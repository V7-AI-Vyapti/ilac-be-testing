import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { record_spot_offer } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RecordSpotOfferQuerySchema = z.object({});

export class RecordSpotOfferQueryDto extends createZodDto(
    RecordSpotOfferQuerySchema,
) {}

export const RecordSpotOfferBodySchema = z.object({
    placement_id: z.number(),
    role: z.string(),
    wage: z.string(),
    worksite: z.string(),
});

export class RecordSpotOfferBodyDto extends createZodDto(
    RecordSpotOfferBodySchema,
) {}

type RunRecordSpotOfferServiceArgs = {
    query: RecordSpotOfferQueryDto;
    body: RecordSpotOfferBodyDto;
};

@Injectable()
export class RecordSpotOfferService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunRecordSpotOfferServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await record_spot_offer({
                dataSource: this.dataSource,
                placement_id: requestPayload.placement_id,
                role: requestPayload.role,
                wage: requestPayload.wage,
                worksite: requestPayload.worksite,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class RecordSpotOfferController {
    constructor(private readonly service: RecordSpotOfferService) {}

    @RequirePermission('record_spot_offer', 'record_offer')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/mela/offers',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Save a spot offer and placement',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runRecordSpotOffer(
        @Query() query: RecordSpotOfferQueryDto,
        @Body() body: RecordSpotOfferBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Save a spot offer and placement',
        });
    }
}
