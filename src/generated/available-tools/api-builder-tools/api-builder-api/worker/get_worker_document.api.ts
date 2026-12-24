import { Controller, Inject, Injectable, Param, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { get_worker_document } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const GetWorkerDocumentQuerySchema = z.object({});

export class GetWorkerDocumentQueryDto extends createZodDto(
    GetWorkerDocumentQuerySchema,
) {}

export const GetWorkerDocumentParamsSchema = z.object({
    document_id: z.string(),
});

export class GetWorkerDocumentParamsDto extends createZodDto(
    GetWorkerDocumentParamsSchema,
) {}

type RunGetWorkerDocumentServiceArgs = {
    path: GetWorkerDocumentParamsDto;
    query: GetWorkerDocumentQueryDto;
};

@Injectable()
export class GetWorkerDocumentService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunGetWorkerDocumentServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.path,
        };

        // generated tool_details chain
        let payload = await get_worker_document({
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
export class GetWorkerDocumentController {
    constructor(private readonly service: GetWorkerDocumentService) {}

    @RequirePermission('get_worker_document', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/documents/:document_id',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Read one worker document',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runGetWorkerDocument(
        @Param() params: GetWorkerDocumentParamsDto,
        @Query() query: GetWorkerDocumentQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ path: params, query });
        return apiSuccess(data, {
            message: 'Read one worker document',
        });
    }
}
