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
import { BocwRegister } from '@entities/bocw_register.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const BocwRegisterIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class BocwRegisterIdParamsDto extends createZodDto(
    BocwRegisterIdParamsSchema,
) {}

@Injectable()
export class ViewBocwRegisterService {
    async getById(id: number) {
        const record = await BocwRegister.getByPk(id);
        if (!record) {
            throw new NotFoundException('bocw_register not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewBocwRegisterController {
    constructor(private readonly service: ViewBocwRegisterService) {}

    @RequirePermission('bocw_register', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/bocw_register/:id',
        tags: ['bocw_register'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'bocw_register fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'bocw_register not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getBocwRegister(
        @Param() params: BocwRegisterIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'bocw_register fetched',
        });
    }
}
