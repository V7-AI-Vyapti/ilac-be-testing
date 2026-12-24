import {
    Body,
    Controller,
    Injectable,
    NotFoundException,
    Param,
} from '@nestjs/common';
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

export const UpdateSchemeRequestSchema = z
    .object({
        scheme_code: z.string(),
        description: z.string(),
        department: z.string(),
        scheme_owner: z.string(),
        scheme_name: z.string(),
    })
    .partial();

export class UpdateSchemeRequestDto extends createZodDto(
    UpdateSchemeRequestSchema,
) {}

export const SchemeIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class SchemeIdParamsDto extends createZodDto(SchemeIdParamsSchema) {}

@Injectable()
export class UpdateSchemeService {
    async update(id: number, body: UpdateSchemeRequestDto) {
        const record = await Scheme.getByPk(id);
        if (!record || record['deleted_at'] != null) {
            throw new NotFoundException('scheme not found');
        }
        const parsed = UpdateSchemeRequestSchema.parse(body);
        await Scheme.updateByPk(id, parsed);
        return await Scheme.getByPk(id);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class UpdateSchemeController {
    constructor(private readonly service: UpdateSchemeService) {}

    @RequirePermission('scheme', 'update')
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/scheme/:id',
        tags: ['scheme'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'scheme updated',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'scheme not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async updateScheme(
        @Param() params: SchemeIdParamsDto,
        @Body() body: UpdateSchemeRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.update(params.id, body);
        return apiSuccess(data, {
            message: 'scheme updated',
        });
    }
}
