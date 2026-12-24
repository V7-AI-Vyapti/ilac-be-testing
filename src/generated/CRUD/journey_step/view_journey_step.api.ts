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
import { JourneyStep } from '@entities/journey_step.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const JourneyStepIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class JourneyStepIdParamsDto extends createZodDto(
    JourneyStepIdParamsSchema,
) {}

@Injectable()
export class ViewJourneyStepService {
    async getById(id: number) {
        const record = await JourneyStep.getByPk(id);
        if (!record) {
            throw new NotFoundException('journey_step not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewJourneyStepController {
    constructor(private readonly service: ViewJourneyStepService) {}

    @RequirePermission('journey_step', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/journey_step/:id',
        tags: ['journey_step'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'journey_step fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'journey_step not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getJourneyStep(
        @Param() params: JourneyStepIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'journey_step fetched',
        });
    }
}
