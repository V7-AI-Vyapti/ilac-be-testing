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
import { CounsellingScheduleRun } from '@entities/counselling_schedule_run.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const CounsellingScheduleRunIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class CounsellingScheduleRunIdParamsDto extends createZodDto(
    CounsellingScheduleRunIdParamsSchema,
) {}

@Injectable()
export class ViewCounsellingScheduleRunService {
    async getById(id: number) {
        const record = await CounsellingScheduleRun.getByPk(id);
        if (!record) {
            throw new NotFoundException('counselling_schedule_run not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewCounsellingScheduleRunController {
    constructor(private readonly service: ViewCounsellingScheduleRunService) {}

    @RequirePermission('counselling_schedule_run', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/counselling_schedule_run/:id',
        tags: ['counselling_schedule_run'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'counselling_schedule_run fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'counselling_schedule_run not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getCounsellingScheduleRun(
        @Param() params: CounsellingScheduleRunIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'counselling_schedule_run fetched',
        });
    }
}
