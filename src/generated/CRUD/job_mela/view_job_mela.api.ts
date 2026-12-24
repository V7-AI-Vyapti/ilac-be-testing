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
import { JobMela } from '@entities/job_mela.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const JobMelaIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class JobMelaIdParamsDto extends createZodDto(JobMelaIdParamsSchema) {}

@Injectable()
export class ViewJobMelaService {
    async getById(id: number) {
        const record = await JobMela.getByPk(id);
        if (!record) {
            throw new NotFoundException('job_mela not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewJobMelaController {
    constructor(private readonly service: ViewJobMelaService) {}

    @RequirePermission('job_mela', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/job_mela/:id',
        tags: ['job_mela'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'job_mela fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'job_mela not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getJobMela(
        @Param() params: JobMelaIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'job_mela fetched',
        });
    }
}
