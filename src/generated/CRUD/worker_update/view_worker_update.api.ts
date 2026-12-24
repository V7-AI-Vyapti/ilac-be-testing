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
import { WorkerUpdate } from '@entities/worker_update.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const WorkerUpdateIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class WorkerUpdateIdParamsDto extends createZodDto(
    WorkerUpdateIdParamsSchema,
) {}

@Injectable()
export class ViewWorkerUpdateService {
    async getById(id: number) {
        const record = await WorkerUpdate.getByPk(id);
        if (!record) {
            throw new NotFoundException('worker_update not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewWorkerUpdateController {
    constructor(private readonly service: ViewWorkerUpdateService) {}

    @RequirePermission('worker_update', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/worker_update/:id',
        tags: ['worker_update'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'worker_update fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'worker_update not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getWorkerUpdate(
        @Param() params: WorkerUpdateIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'worker_update fetched',
        });
    }
}
