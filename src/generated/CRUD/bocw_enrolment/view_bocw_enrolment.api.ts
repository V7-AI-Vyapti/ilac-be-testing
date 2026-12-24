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
import { BocwEnrolment } from '@entities/bocw_enrolment.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const BocwEnrolmentIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class BocwEnrolmentIdParamsDto extends createZodDto(
    BocwEnrolmentIdParamsSchema,
) {}

@Injectable()
export class ViewBocwEnrolmentService {
    async getById(id: number) {
        const record = await BocwEnrolment.getByPk(id);
        if (!record) {
            throw new NotFoundException('bocw_enrolment not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewBocwEnrolmentController {
    constructor(private readonly service: ViewBocwEnrolmentService) {}

    @RequirePermission('bocw_enrolment', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/bocw_enrolment/:id',
        tags: ['bocw_enrolment'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'bocw_enrolment fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'bocw_enrolment not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getBocwEnrolment(
        @Param() params: BocwEnrolmentIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'bocw_enrolment fetched',
        });
    }
}
