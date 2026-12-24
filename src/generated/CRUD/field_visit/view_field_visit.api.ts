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
import { FieldVisit } from '@entities/field_visit.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const FieldVisitIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class FieldVisitIdParamsDto extends createZodDto(
    FieldVisitIdParamsSchema,
) {}

@Injectable()
export class ViewFieldVisitService {
    async getById(id: number) {
        const record = await FieldVisit.getByPk(id);
        if (!record) {
            throw new NotFoundException('field_visit not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewFieldVisitController {
    constructor(private readonly service: ViewFieldVisitService) {}

    @RequirePermission('field_visit', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/field_visit/:id',
        tags: ['field_visit'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'field_visit fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'field_visit not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getFieldVisit(
        @Param() params: FieldVisitIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'field_visit fetched',
        });
    }
}
