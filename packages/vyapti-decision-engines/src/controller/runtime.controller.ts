import { Body, Controller, Param, Req, UseGuards } from '@nestjs/common';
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
import {
    ConfigurationCodeParamsDto,
    CspSolveRequestDto,
    ProposeRequestDto,
    SearchSolveRequestDto,
} from '../schema/engine.schema.js';
import { RuntimeService } from '../services/runtime.service.js';
import type { EngineRequest } from '../types/engine.types.js';
import { readSessionUser } from '../utils/read-session-user.util.js';

@Controller()
@UseGuards(SessionEngineGuard)
class RuntimeController {
    constructor(private readonly runtime: RuntimeService) {}

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: DECISION_ENGINE_ROUTE_PATHS.CSP_SOLVE,
        tags: DECISION_ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: DECISION_ENGINE_MESSAGES.CSP_SOLVED,
        },
    })
    async solveConstraintSchedule(
        @Req() request: EngineRequest,
        @Body() payload: CspSolveRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const result = await this.runtime.solveConstraintSchedule({
            userId: user.id,
            payload,
        });
        return apiSuccess(result, {
            message: DECISION_ENGINE_MESSAGES.CSP_SOLVED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: DECISION_ENGINE_ROUTE_PATHS.SEARCH_SHORTEST_PATH,
        tags: DECISION_ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: DECISION_ENGINE_MESSAGES.SEARCH_RAN,
            [HTTP_STATUS_CODES.BAD_REQUEST]:
                DECISION_ENGINE_MESSAGES.HEURISTIC_NOT_ADMISSIBLE,
        },
    })
    async searchShortestPath(
        @Req() request: EngineRequest,
        @Body() payload: SearchSolveRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const result = await this.runtime.searchShortestPath({
            userId: user.id,
            payload,
        });
        return apiSuccess(result, {
            message: DECISION_ENGINE_MESSAGES.SEARCH_RAN,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: DECISION_ENGINE_ROUTE_PATHS.CONFIGURATION_PROPOSE,
        tags: DECISION_ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: DECISION_ENGINE_MESSAGES.PROPOSAL_CREATED,
        },
    })
    async proposeEngineRun(
        @Req() request: EngineRequest,
        @Param() params: ConfigurationCodeParamsDto,
        @Body() payload: ProposeRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const result = await this.runtime.proposeEngineRun({
            userId: user.id,
            configurationCode: params.configurationCode,
            payload,
        });
        return apiSuccess(result, {
            message: DECISION_ENGINE_MESSAGES.PROPOSAL_CREATED,
        });
    }
}

export { RuntimeController };
