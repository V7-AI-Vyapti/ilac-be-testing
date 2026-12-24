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
import { Grievance } from '@entities/grievance.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const GrievanceIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class GrievanceIdParamsDto extends createZodDto(
    GrievanceIdParamsSchema,
) {}

@Injectable()
export class ViewGrievanceService {
    async getById(id: number) {
        const record = await Grievance.getByPk(id);
        if (!record) {
            throw new NotFoundException('grievance not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewGrievanceController {
    constructor(private readonly service: ViewGrievanceService) {}

    @RequirePermission('grievance', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/grievance/:id',
        tags: ['grievance'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'grievance fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'grievance not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getGrievance(
        @Param() params: GrievanceIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'grievance fetched',
        });
    }
}
