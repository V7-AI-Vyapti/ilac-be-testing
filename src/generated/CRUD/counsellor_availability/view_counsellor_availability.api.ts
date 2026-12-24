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
import { CounsellorAvailability } from '@entities/counsellor_availability.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const CounsellorAvailabilityIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class CounsellorAvailabilityIdParamsDto extends createZodDto(
    CounsellorAvailabilityIdParamsSchema,
) {}

@Injectable()
export class ViewCounsellorAvailabilityService {
    async getById(id: number) {
        const record = await CounsellorAvailability.getByPk(id);
        if (!record) {
            throw new NotFoundException('counsellor_availability not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewCounsellorAvailabilityController {
    constructor(private readonly service: ViewCounsellorAvailabilityService) {}

    @RequirePermission('counsellor_availability', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/counsellor_availability/:id',
        tags: ['counsellor_availability'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'counsellor_availability fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'counsellor_availability not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getCounsellorAvailability(
        @Param() params: CounsellorAvailabilityIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'counsellor_availability fetched',
        });
    }
}
