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
import { ReferralAsk } from '@entities/referral_ask.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const ReferralAskIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class ReferralAskIdParamsDto extends createZodDto(
    ReferralAskIdParamsSchema,
) {}

@Injectable()
export class ViewReferralAskService {
    async getById(id: number) {
        const record = await ReferralAsk.getByPk(id);
        if (!record) {
            throw new NotFoundException('referral_ask not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewReferralAskController {
    constructor(private readonly service: ViewReferralAskService) {}

    @RequirePermission('referral_ask', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/referral_ask/:id',
        tags: ['referral_ask'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'referral_ask fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'referral_ask not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getReferralAsk(
        @Param() params: ReferralAskIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'referral_ask fetched',
        });
    }
}
