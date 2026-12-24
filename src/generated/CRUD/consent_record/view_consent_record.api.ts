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
import { ConsentRecord } from '@entities/consent_record.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const ConsentRecordIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class ConsentRecordIdParamsDto extends createZodDto(
    ConsentRecordIdParamsSchema,
) {}

@Injectable()
export class ViewConsentRecordService {
    async getById(id: number) {
        const record = await ConsentRecord.getByPk(id);
        if (!record) {
            throw new NotFoundException('consent_record not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewConsentRecordController {
    constructor(private readonly service: ViewConsentRecordService) {}

    @RequirePermission('consent_record', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/consent_record/:id',
        tags: ['consent_record'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'consent_record fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'consent_record not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getConsentRecord(
        @Param() params: ConsentRecordIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'consent_record fetched',
        });
    }
}
