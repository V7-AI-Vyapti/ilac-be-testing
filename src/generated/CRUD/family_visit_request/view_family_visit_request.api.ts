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
import { FamilyVisitRequest } from '@entities/family_visit_request.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const FamilyVisitRequestIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class FamilyVisitRequestIdParamsDto extends createZodDto(
    FamilyVisitRequestIdParamsSchema,
) {}

@Injectable()
export class ViewFamilyVisitRequestService {
    async getById(id: number) {
        const record = await FamilyVisitRequest.getByPk(id);
        if (!record) {
            throw new NotFoundException('family_visit_request not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewFamilyVisitRequestController {
    constructor(private readonly service: ViewFamilyVisitRequestService) {}

    @RequirePermission('family_visit_request', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/family_visit_request/:id',
        tags: ['family_visit_request'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'family_visit_request fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'family_visit_request not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getFamilyVisitRequest(
        @Param() params: FamilyVisitRequestIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'family_visit_request fetched',
        });
    }
}
