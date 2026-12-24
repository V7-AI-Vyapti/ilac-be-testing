import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { authorise_trip } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const AuthoriseTripQuerySchema = z.object({});

export class AuthoriseTripQueryDto extends createZodDto(
    AuthoriseTripQuerySchema,
) {}

export const AuthoriseTripBodySchema = z.object({
    placement_id: z.number(),
    trip_code: z.string(),
    manifest_count: z.number(),
});

export class AuthoriseTripBodyDto extends createZodDto(
    AuthoriseTripBodySchema,
) {}

type RunAuthoriseTripServiceArgs = {
    query: AuthoriseTripQueryDto;
    body: AuthoriseTripBodyDto;
};

@Injectable()
export class AuthoriseTripService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunAuthoriseTripServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await authorise_trip({
                dataSource: this.dataSource,
                placement_id: requestPayload.placement_id,
                trip_code: requestPayload.trip_code,
                manifest_count: requestPayload.manifest_count,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class AuthoriseTripController {
    constructor(private readonly service: AuthoriseTripService) {}

    @RequirePermission('authorise_trip', 'authorise_trip')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/mela/trips',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Authorise a joining trip',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runAuthoriseTrip(
        @Query() query: AuthoriseTripQueryDto,
        @Body() body: AuthoriseTripBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Authorise a joining trip',
        });
    }
}
