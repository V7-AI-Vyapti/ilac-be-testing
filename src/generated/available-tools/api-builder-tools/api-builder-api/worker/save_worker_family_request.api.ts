import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { save_worker_family_request } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SaveWorkerFamilyRequestQuerySchema = z.object({});

export class SaveWorkerFamilyRequestQueryDto extends createZodDto(
    SaveWorkerFamilyRequestQuerySchema,
) {}

export const SaveWorkerFamilyRequestBodySchema = z.object({
    kind: z.string().optional(),
    name: z.string().optional(),
    relationship: z.string().optional(),
    gender: z.string().optional(),
    dob: z.string().optional(),
    occupation: z.string().optional(),
    education: z.string().optional(),
    aadhaar: z.string().optional(),
    note: z.string().optional(),
});

export class SaveWorkerFamilyRequestBodyDto extends createZodDto(
    SaveWorkerFamilyRequestBodySchema,
) {}

type RunSaveWorkerFamilyRequestServiceArgs = {
    query: SaveWorkerFamilyRequestQueryDto;
    body: SaveWorkerFamilyRequestBodyDto;
};

@Injectable()
export class SaveWorkerFamilyRequestService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(
        args: RunSaveWorkerFamilyRequestServiceArgs,
    ): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await save_worker_family_request({
                dataSource: this.dataSource,
                kind: requestPayload.kind,
                name: requestPayload.name,
                relationship: requestPayload.relationship,
                gender: requestPayload.gender,
                dob: requestPayload.dob,
                occupation: requestPayload.occupation,
                education: requestPayload.education,
                aadhaar: requestPayload.aadhaar,
                note: requestPayload.note,
            });
            return payload;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class SaveWorkerFamilyRequestController {
    constructor(private readonly service: SaveWorkerFamilyRequestService) {}

    @RequirePermission('save_worker_family_request', 'save')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/family/requests',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Submit a family member or visit request',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runSaveWorkerFamilyRequest(
        @Query() query: SaveWorkerFamilyRequestQueryDto,
        @Body() body: SaveWorkerFamilyRequestBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Submit a family member or visit request',
        });
    }
}
