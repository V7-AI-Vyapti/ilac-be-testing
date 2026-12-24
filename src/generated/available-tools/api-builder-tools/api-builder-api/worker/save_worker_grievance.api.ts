import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { save_worker_grievance } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SaveWorkerGrievanceQuerySchema = z.object({});

export class SaveWorkerGrievanceQueryDto extends createZodDto(
    SaveWorkerGrievanceQuerySchema,
) {}

export const SaveWorkerGrievanceBodySchema = z.object({
    category: z.string(),
    detail: z.string(),
    related_request_id: z.string().optional(),
    attachment: z.string().optional(),
});

export class SaveWorkerGrievanceBodyDto extends createZodDto(
    SaveWorkerGrievanceBodySchema,
) {}

type RunSaveWorkerGrievanceServiceArgs = {
    query: SaveWorkerGrievanceQueryDto;
    body: SaveWorkerGrievanceBodyDto;
};

@Injectable()
export class SaveWorkerGrievanceService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunSaveWorkerGrievanceServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await save_worker_grievance({
                dataSource: this.dataSource,
                category: requestPayload.category,
                detail: requestPayload.detail,
                related_request_id: requestPayload.related_request_id,
                attachment: requestPayload.attachment,
            });
            return payload;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class SaveWorkerGrievanceController {
    constructor(private readonly service: SaveWorkerGrievanceService) {}

    @RequirePermission('save_worker_grievance', 'save')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/grievances',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.CREATED]: 'Submit a grievance',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runSaveWorkerGrievance(
        @Query() query: SaveWorkerGrievanceQueryDto,
        @Body() body: SaveWorkerGrievanceBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Submit a grievance',
        });
    }
}
