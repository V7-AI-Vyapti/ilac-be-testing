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
import { Worksite } from '@entities/worksite.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const WorksiteIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class WorksiteIdParamsDto extends createZodDto(WorksiteIdParamsSchema) {}

@Injectable()
export class ViewWorksiteService {
    async getById(id: number) {
        const record = await Worksite.getByPk(id);
        if (!record) {
            throw new NotFoundException('worksite not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewWorksiteController {
    constructor(private readonly service: ViewWorksiteService) {}

    @RequirePermission('worksite', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/worksite/:id',
        tags: ['worksite'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'worksite fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'worksite not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getWorksite(
        @Param() params: WorksiteIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'worksite fetched',
        });
    }
}
