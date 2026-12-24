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
import { AssessmentBatch } from '@entities/assessment_batch.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const AssessmentBatchIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class AssessmentBatchIdParamsDto extends createZodDto(
    AssessmentBatchIdParamsSchema,
) {}

@Injectable()
export class ViewAssessmentBatchService {
    async getById(id: number) {
        const record = await AssessmentBatch.getByPk(id);
        if (!record) {
            throw new NotFoundException('assessment_batch not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewAssessmentBatchController {
    constructor(private readonly service: ViewAssessmentBatchService) {}

    @RequirePermission('assessment_batch', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/assessment_batch/:id',
        tags: ['assessment_batch'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'assessment_batch fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'assessment_batch not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getAssessmentBatch(
        @Param() params: AssessmentBatchIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'assessment_batch fetched',
        });
    }
}
