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
import { CounsellingChange } from '@entities/counselling_change.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const CounsellingChangeIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class CounsellingChangeIdParamsDto extends createZodDto(
    CounsellingChangeIdParamsSchema,
) {}

@Injectable()
export class ViewCounsellingChangeService {
    async getById(id: number) {
        const record = await CounsellingChange.getByPk(id);
        if (!record) {
            throw new NotFoundException('counselling_change not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewCounsellingChangeController {
    constructor(private readonly service: ViewCounsellingChangeService) {}

    @RequirePermission('counselling_change', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/counselling_change/:id',
        tags: ['counselling_change'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'counselling_change fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'counselling_change not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getCounsellingChange(
        @Param() params: CounsellingChangeIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'counselling_change fetched',
        });
    }
}
