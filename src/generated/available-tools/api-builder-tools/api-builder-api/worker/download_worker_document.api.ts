import { Controller, Inject, Injectable, Param, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { download_worker_document } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const DownloadWorkerDocumentQuerySchema = z.object({});

export class DownloadWorkerDocumentQueryDto extends createZodDto(
    DownloadWorkerDocumentQuerySchema,
) {}

export const DownloadWorkerDocumentParamsSchema = z.object({
    document_id: z.string(),
});

export class DownloadWorkerDocumentParamsDto extends createZodDto(
    DownloadWorkerDocumentParamsSchema,
) {}

type RunDownloadWorkerDocumentServiceArgs = {
    path: DownloadWorkerDocumentParamsDto;
    query: DownloadWorkerDocumentQueryDto;
};

@Injectable()
export class DownloadWorkerDocumentService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(
        args: RunDownloadWorkerDocumentServiceArgs,
    ): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.path,
        };

        // generated tool_details chain
        let payload = await download_worker_document({
            dataSource: this.dataSource,
            document_id: requestPayload.document_id,
        });
        return payload;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class DownloadWorkerDocumentController {
    constructor(private readonly service: DownloadWorkerDocumentService) {}

    @RequirePermission('download_worker_document', 'download')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/documents/:document_id/download',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Download one worker document',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runDownloadWorkerDocument(
        @Param() params: DownloadWorkerDocumentParamsDto,
        @Query() query: DownloadWorkerDocumentQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ path: params, query });
        return apiSuccess(data, {
            message: 'Download one worker document',
        });
    }
}
