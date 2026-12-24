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
import { Journey } from '@entities/journey.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const JourneyIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class JourneyIdParamsDto extends createZodDto(JourneyIdParamsSchema) {}

@Injectable()
export class ViewJourneyService {
    async getById(id: number) {
        const record = await Journey.getByPk(id);
        if (!record) {
            throw new NotFoundException('journey not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewJourneyController {
    constructor(private readonly service: ViewJourneyService) {}

    @RequirePermission('journey', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/journey/:id',
        tags: ['journey'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'journey fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'journey not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getJourney(
        @Param() params: JourneyIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'journey fetched',
        });
    }
}
