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
import { CounsellingScheduleConfig } from '@entities/counselling_schedule_config.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const CounsellingScheduleConfigIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class CounsellingScheduleConfigIdParamsDto extends createZodDto(
    CounsellingScheduleConfigIdParamsSchema,
) {}

@Injectable()
export class ViewCounsellingScheduleConfigService {
    async getById(id: number) {
        const record = await CounsellingScheduleConfig.getByPk(id);
        if (!record) {
            throw new NotFoundException(
                'counselling_schedule_config not found',
            );
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewCounsellingScheduleConfigController {
    constructor(
        private readonly service: ViewCounsellingScheduleConfigService,
    ) {}

    @RequirePermission('counselling_schedule_config', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/counselling_schedule_config/:id',
        tags: ['counselling_schedule_config'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'counselling_schedule_config fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]:
                'counselling_schedule_config not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getCounsellingScheduleConfig(
        @Param() params: CounsellingScheduleConfigIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'counselling_schedule_config fetched',
        });
    }
}
