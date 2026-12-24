import { Body, Controller, Injectable } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { Scheme } from '@entities/scheme.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const CreateSchemeRequestSchema = z.object({
    scheme_code: z.string(),
    description: z.string(),
    department: z.string(),
    scheme_owner: z.string(),
    scheme_name: z.string(),
});

export class CreateSchemeRequestDto extends createZodDto(
    CreateSchemeRequestSchema,
) {}

@Injectable()
export class CreateSchemeService {
    async create(body: CreateSchemeRequestDto) {
        const parsed = CreateSchemeRequestSchema.parse(body);
        return await Scheme.createOne(parsed);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class CreateSchemeController {
    constructor(private readonly service: CreateSchemeService) {}

    @RequirePermission('scheme', 'create')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/scheme',
        tags: ['scheme'],
        responses: {
            [HTTP_STATUS_CODES.CREATED]: 'scheme created',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async createScheme(
        @Body() body: CreateSchemeRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.create(body);
        return apiSuccess(data, {
            message: 'scheme created',
        });
    }
}
