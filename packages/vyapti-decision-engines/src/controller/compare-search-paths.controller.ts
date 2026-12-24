import { Body, Controller, Req, UseGuards } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { DECISION_ENGINE_ROUTE_PATHS } from '../decision-engines.config.js';
import {
    API_METHOD_TYPES,
    DECISION_ENGINE_MESSAGES,
    DECISION_ENGINE_TAGS,
    HTTP_STATUS_CODES,
} from '../decision-engines.constants.js';
import { SessionEngineGuard } from '../guards/session-engine.guard.js';
import { SearchSolveRequestDto } from '../schema/engine.schema.js';
import { CompareSearchPathsService } from '../services/compare-search-paths.service.js';
import type { EngineRequest } from '../types/engine.types.js';
import { readSessionUser } from '../utils/read-session-user.util.js';

@Controller()
@UseGuards(SessionEngineGuard)
class CompareSearchPathsController {
    constructor(
        private readonly compareSearchPathsService: CompareSearchPathsService,
    ) {}

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: DECISION_ENGINE_ROUTE_PATHS.SEARCH_COMPARE_PATHS,
        tags: DECISION_ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: DECISION_ENGINE_MESSAGES.COMPARE_PATHS_RAN,
            [HTTP_STATUS_CODES.BAD_REQUEST]:
                DECISION_ENGINE_MESSAGES.HEURISTIC_NOT_ADMISSIBLE,
            [HTTP_STATUS_CODES.NOT_FOUND]:
                DECISION_ENGINE_MESSAGES.CONFIGURATION_NOT_FOUND,
        },
    })
    async compareSearchPaths(
        @Req() request: EngineRequest,
        @Body() payload: SearchSolveRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);

        const comparedPaths =
            await this.compareSearchPathsService.compareSearchPaths({
                userId: user.id,
                payload,
            });

        return apiSuccess(comparedPaths, {
            message: DECISION_ENGINE_MESSAGES.COMPARE_PATHS_RAN,
        });
    }
}

export { CompareSearchPathsController };
