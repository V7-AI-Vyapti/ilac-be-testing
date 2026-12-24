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
import { Referral } from '@entities/referral.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const ReferralIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class ReferralIdParamsDto extends createZodDto(ReferralIdParamsSchema) {}

@Injectable()
export class ViewReferralService {
    async getById(id: number) {
        const record = await Referral.getByPk(id);
        if (!record) {
            throw new NotFoundException('referral not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewReferralController {
    constructor(private readonly service: ViewReferralService) {}

    @RequirePermission('referral', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/referral/:id',
        tags: ['referral'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'referral fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'referral not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getReferral(
        @Param() params: ReferralIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'referral fetched',
        });
    }
}
