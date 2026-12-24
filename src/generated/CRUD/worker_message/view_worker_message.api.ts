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
import { WorkerMessage } from '@entities/worker_message.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const WorkerMessageIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class WorkerMessageIdParamsDto extends createZodDto(
    WorkerMessageIdParamsSchema,
) {}

@Injectable()
export class ViewWorkerMessageService {
    async getById(id: number) {
        const record = await WorkerMessage.getByPk(id);
        if (!record) {
            throw new NotFoundException('worker_message not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewWorkerMessageController {
    constructor(private readonly service: ViewWorkerMessageService) {}

    @RequirePermission('worker_message', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/worker_message/:id',
        tags: ['worker_message'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'worker_message fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'worker_message not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getWorkerMessage(
        @Param() params: WorkerMessageIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'worker_message fetched',
        });
    }
}
