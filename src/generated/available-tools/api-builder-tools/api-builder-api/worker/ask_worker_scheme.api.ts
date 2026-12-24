import {
    Body,
    Controller,
    Inject,
    Injectable,
    Param,
    Query,
} from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { ask_worker_scheme } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const AskWorkerSchemeQuerySchema = z.object({});

export class AskWorkerSchemeQueryDto extends createZodDto(
    AskWorkerSchemeQuerySchema,
) {}

export const AskWorkerSchemeBodySchema = z.object({
    note: z.string().optional(),
});

export class AskWorkerSchemeBodyDto extends createZodDto(
    AskWorkerSchemeBodySchema,
) {}

export const AskWorkerSchemeParamsSchema = z.object({
    scheme_id: z.string(),
});

export class AskWorkerSchemeParamsDto extends createZodDto(
    AskWorkerSchemeParamsSchema,
) {}

type RunAskWorkerSchemeServiceArgs = {
    path: AskWorkerSchemeParamsDto;
    query: AskWorkerSchemeQueryDto;
    body: AskWorkerSchemeBodyDto;
};

@Injectable()
export class AskWorkerSchemeService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunAskWorkerSchemeServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
            ...args.path,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await ask_worker_scheme({
                dataSource: this.dataSource,
                scheme_id: requestPayload.scheme_id,
                note: requestPayload.note,
            });
            return payload;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class AskWorkerSchemeController {
    constructor(private readonly service: AskWorkerSchemeService) {}

    @RequirePermission('ask_worker_scheme', 'ask')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/schemes/:scheme_id',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Ask Field Staff for a referral',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runAskWorkerScheme(
        @Param() params: AskWorkerSchemeParamsDto,
        @Query() query: AskWorkerSchemeQueryDto,
        @Body() body: AskWorkerSchemeBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ path: params, query, body });
        return apiSuccess(data, {
            message: 'Ask Field Staff for a referral',
        });
    }
}
