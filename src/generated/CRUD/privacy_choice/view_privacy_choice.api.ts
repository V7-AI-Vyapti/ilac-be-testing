import {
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
import { PrivacyChoice } from '@entities/privacy_choice.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const PrivacyChoiceIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class PrivacyChoiceIdParamsDto extends createZodDto(
    PrivacyChoiceIdParamsSchema,
) {}

@Injectable()
export class ViewPrivacyChoiceService {
    async getById(id: number) {
        const record = await PrivacyChoice.getByPk(id);
        if (!record) {
            throw new NotFoundException('privacy_choice not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewPrivacyChoiceController {
    constructor(private readonly service: ViewPrivacyChoiceService) {}

    @RequirePermission('privacy_choice', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/privacy_choice/:id',
        tags: ['privacy_choice'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'privacy_choice fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'privacy_choice not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getPrivacyChoice(
        @Param() params: PrivacyChoiceIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'privacy_choice fetched',
        });
    }
}
