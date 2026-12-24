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
import { AccidentReport } from '@entities/accident_report.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const AccidentReportIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class AccidentReportIdParamsDto extends createZodDto(
    AccidentReportIdParamsSchema,
) {}

@Injectable()
export class ViewAccidentReportService {
    async getById(id: number) {
        const record = await AccidentReport.getByPk(id);
        if (!record) {
            throw new NotFoundException('accident_report not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewAccidentReportController {
    constructor(private readonly service: ViewAccidentReportService) {}

    @RequirePermission('accident_report', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/accident_report/:id',
        tags: ['accident_report'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'accident_report fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'accident_report not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getAccidentReport(
        @Param() params: AccidentReportIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'accident_report fetched',
        });
    }
}
