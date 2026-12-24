import {
    Controller,
    Injectable,
    NotFoundException,
    Param,
} from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { Report } from '@entities/report.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const ReportIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class ReportIdParamsDto extends createZodDto(ReportIdParamsSchema) {}

@Injectable()
export class ViewReportService {
    async getById(id: number) {
        const record = await Report.getByPk(id);
        if (!record) {
            throw new NotFoundException('report not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewReportController {
    constructor(private readonly service: ViewReportService) {}

    @RequirePermission('report', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/report/:id',
        tags: ['report'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'report fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'report not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getReport(
        @Param() params: ReportIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'report fetched',
        });
    }
}
