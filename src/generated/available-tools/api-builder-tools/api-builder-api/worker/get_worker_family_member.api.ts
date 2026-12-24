import { Controller, Inject, Injectable, Param, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { get_worker_family_member } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const GetWorkerFamilyMemberQuerySchema = z.object({});

export class GetWorkerFamilyMemberQueryDto extends createZodDto(
    GetWorkerFamilyMemberQuerySchema,
) {}

export const GetWorkerFamilyMemberParamsSchema = z.object({
    member_key: z.string(),
});

export class GetWorkerFamilyMemberParamsDto extends createZodDto(
    GetWorkerFamilyMemberParamsSchema,
) {}

type RunGetWorkerFamilyMemberServiceArgs = {
    path: GetWorkerFamilyMemberParamsDto;
    query: GetWorkerFamilyMemberQueryDto;
};

@Injectable()
export class GetWorkerFamilyMemberService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunGetWorkerFamilyMemberServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.path,
        };

        // generated tool_details chain
        let payload = await get_worker_family_member({
            dataSource: this.dataSource,
            member_key: requestPayload.member_key,
        });
        return payload;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class GetWorkerFamilyMemberController {
    constructor(private readonly service: GetWorkerFamilyMemberService) {}

    @RequirePermission('get_worker_family_member', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/family/:member_key',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Read one household member',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runGetWorkerFamilyMember(
        @Param() params: GetWorkerFamilyMemberParamsDto,
        @Query() query: GetWorkerFamilyMemberQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ path: params, query });
        return apiSuccess(data, {
            message: 'Read one household member',
        });
    }
}
