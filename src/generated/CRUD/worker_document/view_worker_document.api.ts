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
import { WorkerDocument } from '@entities/worker_document.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const WorkerDocumentIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class WorkerDocumentIdParamsDto extends createZodDto(
    WorkerDocumentIdParamsSchema,
) {}

@Injectable()
export class ViewWorkerDocumentService {
    async getById(id: number) {
        const record = await WorkerDocument.getByPk(id);
        if (!record) {
            throw new NotFoundException('worker_document not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewWorkerDocumentController {
    constructor(private readonly service: ViewWorkerDocumentService) {}

    @RequirePermission('worker_document', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/worker_document/:id',
        tags: ['worker_document'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'worker_document fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'worker_document not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getWorkerDocument(
        @Param() params: WorkerDocumentIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'worker_document fetched',
        });
    }
}
