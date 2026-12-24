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
import { AuditLog } from '@entities/audit_log.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const AuditLogIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class AuditLogIdParamsDto extends createZodDto(AuditLogIdParamsSchema) {}

@Injectable()
export class ViewAuditLogService {
    async getById(id: number) {
        const record = await AuditLog.getByPk(id);
        if (!record) {
            throw new NotFoundException('audit_log not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewAuditLogController {
    constructor(private readonly service: ViewAuditLogService) {}

    @RequirePermission('audit_log', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/audit_log/:id',
        tags: ['audit_log'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'audit_log fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'audit_log not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getAuditLog(
        @Param() params: AuditLogIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'audit_log fetched',
        });
    }
}
