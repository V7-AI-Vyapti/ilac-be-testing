import { Controller } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { Public } from '@vyapti/auth';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { DB_RESET_CONFIG, DB_RESET_TAGS } from '../db-reset.config';
import { DB_RESET_MESSAGES } from '../db-reset.constants';
import { ResetDbResponseDto } from '../schema/reset-db-response.schema';
import { ResetDbService } from '../services/reset-db.service';

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
class ResetDbController {
    constructor(private readonly resetDbService: ResetDbService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: DB_RESET_CONFIG.RESET_DB_ROUTE,
        tags: DB_RESET_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: DB_RESET_MESSAGES.RESET_OK,
            [HTTP_STATUS_CODES.CONFLICT]: DB_RESET_MESSAGES.RESET_IN_PROGRESS,
        },
    })
    async resetDb(): Promise<ApiSuccessResponse<ResetDbResponseDto>> {
        const data = await this.resetDbService.resetDb();
        return apiSuccess(data, {
            message: DB_RESET_MESSAGES.RESET_OK,
        });
    }
}

export { ResetDbController };
