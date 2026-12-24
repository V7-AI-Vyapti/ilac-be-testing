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
import { ProfileCorrection } from '@entities/profile_correction.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const ProfileCorrectionIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class ProfileCorrectionIdParamsDto extends createZodDto(
    ProfileCorrectionIdParamsSchema,
) {}

@Injectable()
export class ViewProfileCorrectionService {
    async getById(id: number) {
        const record = await ProfileCorrection.getByPk(id);
        if (!record) {
            throw new NotFoundException('profile_correction not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewProfileCorrectionController {
    constructor(private readonly service: ViewProfileCorrectionService) {}

    @RequirePermission('profile_correction', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/profile_correction/:id',
        tags: ['profile_correction'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'profile_correction fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'profile_correction not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getProfileCorrection(
        @Param() params: ProfileCorrectionIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'profile_correction fetched',
        });
    }
}
