import {
    Controller,
    Inject,
    Injectable,
    NotFoundException,
    Param,
} from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { read_counselling_case } from '@vyapti/ilac-function-registry';
import { DataSource } from 'typeorm';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const CounsellingIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class CounsellingIdParamsDto extends createZodDto(
    CounsellingIdParamsSchema,
) {}

@Injectable()
export class ViewCounsellingService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async getById(id: number) {
        const record = await read_counselling_case({
            dataSource: this.dataSource,
            counselling_id: id,
        });
        if (!record) {
            throw new NotFoundException('counselling not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewCounsellingController {
    constructor(private readonly service: ViewCounsellingService) {}

    @RequirePermission('counselling', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/counselling/:id',
        tags: ['counselling'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'counselling fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'counselling not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getCounselling(
        @Param() params: CounsellingIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'counselling fetched',
        });
    }
}
