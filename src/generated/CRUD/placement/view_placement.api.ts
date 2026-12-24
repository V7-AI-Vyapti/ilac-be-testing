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
import { Placement } from '@entities/placement.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const PlacementIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class PlacementIdParamsDto extends createZodDto(
    PlacementIdParamsSchema,
) {}

@Injectable()
export class ViewPlacementService {
    async getById(id: number) {
        const record = await Placement.getByPk(id);
        if (!record) {
            throw new NotFoundException('placement not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewPlacementController {
    constructor(private readonly service: ViewPlacementService) {}

    @RequirePermission('placement', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/placement/:id',
        tags: ['placement'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'placement fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'placement not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getPlacement(
        @Param() params: PlacementIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'placement fetched',
        });
    }
}
