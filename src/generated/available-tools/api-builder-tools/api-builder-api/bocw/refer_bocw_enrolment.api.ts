import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { refer_bocw_enrolment } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ReferBocwEnrolmentQuerySchema = z.object({});

export class ReferBocwEnrolmentQueryDto extends createZodDto(
    ReferBocwEnrolmentQuerySchema,
) {}

export const ReferBocwEnrolmentBodySchema = z.object({
    worker_id: z.number(),
    staff_name: z.string().optional(),
    documents: z.string().optional(),
});

export class ReferBocwEnrolmentBodyDto extends createZodDto(
    ReferBocwEnrolmentBodySchema,
) {}

type RunReferBocwEnrolmentServiceArgs = {
    query: ReferBocwEnrolmentQueryDto;
    body: ReferBocwEnrolmentBodyDto;
};

@Injectable()
export class ReferBocwEnrolmentService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunReferBocwEnrolmentServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await refer_bocw_enrolment({
                dataSource: this.dataSource,
                worker_id: requestPayload.worker_id,
                staff_name: requestPayload.staff_name,
                documents: requestPayload.documents,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ReferBocwEnrolmentController {
    constructor(private readonly service: ReferBocwEnrolmentService) {}

    @RequirePermission('refer_bocw_enrolment', 'refer')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/bocw/enrolments',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'Refer a worker for AP BOCW portal registration',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runReferBocwEnrolment(
        @Query() query: ReferBocwEnrolmentQueryDto,
        @Body() body: ReferBocwEnrolmentBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Refer a worker for AP BOCW portal registration',
        });
    }
}
