import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { record_training } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RecordTrainingQuerySchema = z.object({});

export class RecordTrainingQueryDto extends createZodDto(
    RecordTrainingQuerySchema,
) {}

export const RecordTrainingBodySchema = z.object({
    placement_id: z.number(),
    training: z.string(),
});

export class RecordTrainingBodyDto extends createZodDto(
    RecordTrainingBodySchema,
) {}

type RunRecordTrainingServiceArgs = {
    query: RecordTrainingQueryDto;
    body: RecordTrainingBodyDto;
};

@Injectable()
export class RecordTrainingService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunRecordTrainingServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await record_training({
                dataSource: this.dataSource,
                placement_id: requestPayload.placement_id,
                training: requestPayload.training,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class RecordTrainingController {
    constructor(private readonly service: RecordTrainingService) {}

    @RequirePermission('record_training', 'record_training')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/mela/training',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Record voluntary training',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runRecordTraining(
        @Query() query: RecordTrainingQueryDto,
        @Body() body: RecordTrainingBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Record voluntary training',
        });
    }
}
