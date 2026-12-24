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
import { WorkerAvailability } from '@entities/worker_availability.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const WorkerAvailabilityIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class WorkerAvailabilityIdParamsDto extends createZodDto(
    WorkerAvailabilityIdParamsSchema,
) {}

@Injectable()
export class ViewWorkerAvailabilityService {
    async getById(id: number) {
        const record = await WorkerAvailability.getByPk(id);
        if (!record) {
            throw new NotFoundException('worker_availability not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewWorkerAvailabilityController {
    constructor(private readonly service: ViewWorkerAvailabilityService) {}

    @RequirePermission('worker_availability', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/worker_availability/:id',
        tags: ['worker_availability'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'worker_availability fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'worker_availability not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getWorkerAvailability(
        @Param() params: WorkerAvailabilityIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'worker_availability fetched',
        });
    }
}
