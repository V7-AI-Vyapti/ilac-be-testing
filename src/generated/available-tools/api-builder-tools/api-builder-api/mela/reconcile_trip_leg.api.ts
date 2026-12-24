import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { reconcile_trip_leg } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ReconcileTripLegQuerySchema = z.object({});

export class ReconcileTripLegQueryDto extends createZodDto(
    ReconcileTripLegQuerySchema,
) {}

export const ReconcileTripLegBodySchema = z.object({
    placement_id: z.number(),
    leg: z.string(),
    count: z.number(),
});

export class ReconcileTripLegBodyDto extends createZodDto(
    ReconcileTripLegBodySchema,
) {}

type RunReconcileTripLegServiceArgs = {
    query: ReconcileTripLegQueryDto;
    body: ReconcileTripLegBodyDto;
};

@Injectable()
export class ReconcileTripLegService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunReconcileTripLegServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await reconcile_trip_leg({
                dataSource: this.dataSource,
                placement_id: requestPayload.placement_id,
                leg: requestPayload.leg,
                count: requestPayload.count,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ReconcileTripLegController {
    constructor(private readonly service: ReconcileTripLegService) {}

    @RequirePermission('reconcile_trip_leg', 'reconcile_leg')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/mela/trips/legs',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Check an outward or return trip leg',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runReconcileTripLeg(
        @Query() query: ReconcileTripLegQueryDto,
        @Body() body: ReconcileTripLegBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Check an outward or return trip leg',
        });
    }
}
