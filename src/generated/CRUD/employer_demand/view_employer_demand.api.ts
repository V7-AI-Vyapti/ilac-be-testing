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
import { EmployerDemand } from '@entities/employer_demand.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const EmployerDemandIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class EmployerDemandIdParamsDto extends createZodDto(
    EmployerDemandIdParamsSchema,
) {}

@Injectable()
export class ViewEmployerDemandService {
    async getById(id: number) {
        const record = await EmployerDemand.getByPk(id);
        if (!record) {
            throw new NotFoundException('employer_demand not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewEmployerDemandController {
    constructor(private readonly service: ViewEmployerDemandService) {}

    @RequirePermission('employer_demand', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/employer_demand/:id',
        tags: ['employer_demand'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'employer_demand fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'employer_demand not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getEmployerDemand(
        @Param() params: EmployerDemandIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'employer_demand fetched',
        });
    }
}
