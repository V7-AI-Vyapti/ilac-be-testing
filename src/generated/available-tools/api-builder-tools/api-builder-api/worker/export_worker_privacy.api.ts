import { Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { export_worker_privacy } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ExportWorkerPrivacyQuerySchema = z.object({});

export class ExportWorkerPrivacyQueryDto extends createZodDto(
    ExportWorkerPrivacyQuerySchema,
) {}

type RunExportWorkerPrivacyServiceArgs = {
    query: ExportWorkerPrivacyQueryDto;
};

@Injectable()
export class ExportWorkerPrivacyService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunExportWorkerPrivacyServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
        };

        // generated tool_details chain
        let payload = await export_worker_privacy({
            dataSource: this.dataSource,
        });
        return payload;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ExportWorkerPrivacyController {
    constructor(private readonly service: ExportWorkerPrivacyService) {}

    @RequirePermission('export_worker_privacy', 'export')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/privacy/export',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Export the worker data',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runExportWorkerPrivacy(
        @Query() query: ExportWorkerPrivacyQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query });
        return apiSuccess(data, {
            message: 'Export the worker data',
        });
    }
}
