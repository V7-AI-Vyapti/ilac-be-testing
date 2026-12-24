import { Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { withdraw_worker_privacy } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const WithdrawWorkerPrivacyQuerySchema = z.object({});

export class WithdrawWorkerPrivacyQueryDto extends createZodDto(
    WithdrawWorkerPrivacyQuerySchema,
) {}

type RunWithdrawWorkerPrivacyServiceArgs = {
    query: WithdrawWorkerPrivacyQueryDto;
};

@Injectable()
export class WithdrawWorkerPrivacyService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunWithdrawWorkerPrivacyServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await withdraw_worker_privacy({
                dataSource: this.dataSource,
            });
            return payload;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class WithdrawWorkerPrivacyController {
    constructor(private readonly service: WithdrawWorkerPrivacyService) {}

    @RequirePermission('withdraw_worker_privacy', 'withdraw')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/privacy/withdraw',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Withdraw consent',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runWithdrawWorkerPrivacy(
        @Query() query: WithdrawWorkerPrivacyQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query });
        return apiSuccess(data, {
            message: 'Withdraw consent',
        });
    }
}
