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
import { FamilyMemberRequest } from '@entities/family_member_request.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const FamilyMemberRequestIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class FamilyMemberRequestIdParamsDto extends createZodDto(
    FamilyMemberRequestIdParamsSchema,
) {}

@Injectable()
export class ViewFamilyMemberRequestService {
    async getById(id: number) {
        const record = await FamilyMemberRequest.getByPk(id);
        if (!record) {
            throw new NotFoundException('family_member_request not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewFamilyMemberRequestController {
    constructor(private readonly service: ViewFamilyMemberRequestService) {}

    @RequirePermission('family_member_request', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/family_member_request/:id',
        tags: ['family_member_request'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'family_member_request fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'family_member_request not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getFamilyMemberRequest(
        @Param() params: FamilyMemberRequestIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'family_member_request fetched',
        });
    }
}
