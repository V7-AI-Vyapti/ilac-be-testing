import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { record_mis_audit } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RecordMisAuditQuerySchema = z.object({});

export class RecordMisAuditQueryDto extends createZodDto(
    RecordMisAuditQuerySchema,
) {}

export const RecordMisAuditBodySchema = z.object({
    role: z.string(),
    action: z.string(),
    record_type: z.string().optional(),
    record_id: z.string().optional(),
    detail: z.string().optional(),
    result: z.string().optional(),
    scope: z.string().optional(),
    district: z.string().optional(),
});

export class RecordMisAuditBodyDto extends createZodDto(
    RecordMisAuditBodySchema,
) {}

type RunRecordMisAuditServiceArgs = {
    query: RecordMisAuditQueryDto;
    body: RecordMisAuditBodyDto;
};

@Injectable()
export class RecordMisAuditService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunRecordMisAuditServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await record_mis_audit({
                dataSource: this.dataSource,
                role: requestPayload.role,
                action: requestPayload.action,
                record_type: requestPayload.record_type,
                record_id: requestPayload.record_id,
                detail: requestPayload.detail,
                result: requestPayload.result,
                scope: requestPayload.scope,
                district: requestPayload.district,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class RecordMisAuditController {
    constructor(private readonly service: RecordMisAuditService) {}

    @RequirePermission('record_mis_audit', 'record_audit')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/mis/audit',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Write an MIS audit line',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runRecordMisAudit(
        @Query() query: RecordMisAuditQueryDto,
        @Body() body: RecordMisAuditBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Write an MIS audit line',
        });
    }
}
