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
import { JobInterest } from '@entities/job_interest.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const JobInterestIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class JobInterestIdParamsDto extends createZodDto(
    JobInterestIdParamsSchema,
) {}

@Injectable()
export class ViewJobInterestService {
    async getById(id: number) {
        const record = await JobInterest.getByPk(id);
        if (!record) {
            throw new NotFoundException('job_interest not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewJobInterestController {
    constructor(private readonly service: ViewJobInterestService) {}

    @RequirePermission('job_interest', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/job_interest/:id',
        tags: ['job_interest'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'job_interest fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'job_interest not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getJobInterest(
        @Param() params: JobInterestIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'job_interest fetched',
        });
    }
}
