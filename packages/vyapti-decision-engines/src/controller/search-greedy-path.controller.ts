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
import { SearchGreedyPathService } from '../services/search-greedy-path.service.js';
import type { EngineRequest } from '../types/engine.types.js';
import { readSessionUser } from '../utils/read-session-user.util.js';

@Controller()
@UseGuards(SessionEngineGuard)
class SearchGreedyPathController {
    constructor(
        private readonly searchGreedyPathService: SearchGreedyPathService,
    ) {}

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: DECISION_ENGINE_ROUTE_PATHS.SEARCH_GREEDY_PATH,
        tags: DECISION_ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: DECISION_ENGINE_MESSAGES.GREEDY_SEARCH_RAN,
            [HTTP_STATUS_CODES.BAD_REQUEST]:
                DECISION_ENGINE_MESSAGES.HEURISTIC_NOT_ADMISSIBLE,
            [HTTP_STATUS_CODES.NOT_FOUND]:
                DECISION_ENGINE_MESSAGES.CONFIGURATION_NOT_FOUND,
        },
    })
    async searchGreedyPath(
        @Req() request: EngineRequest,
        @Body() payload: SearchSolveRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);

        const greedyPath = await this.searchGreedyPathService.searchGreedyPath({
            userId: user.id,
            payload,
        });

        return apiSuccess(greedyPath, {
            message: DECISION_ENGINE_MESSAGES.GREEDY_SEARCH_RAN,
        });
    }
}

export { SearchGreedyPathController };
