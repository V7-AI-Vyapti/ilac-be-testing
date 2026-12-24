import { Body, Controller, Param, Query, Req, UseGuards } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    buildPaginationMeta,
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
    ListRunsQueryDto,
    RejectRunRequestDto,
    RunIdParamsDto,
} from '../schema/engine.schema.js';
import { RunsService } from '../services/runs.service.js';
import type { EngineRequest } from '../types/engine.types.js';
import { readSessionUser } from '../utils/read-session-user.util.js';

@Controller()
@UseGuards(SessionEngineGuard)
class RunsController {
    constructor(private readonly runs: RunsService) {}

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: DECISION_ENGINE_ROUTE_PATHS.RUNS,
        tags: DECISION_ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: DECISION_ENGINE_MESSAGES.RUNS_FETCHED,
        },
    })
    async listEngineRuns(
        @Query() query: ListRunsQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const result = await this.runs.listEngineRuns(query);
        return apiSuccess(result.rows, {
            message: DECISION_ENGINE_MESSAGES.RUNS_FETCHED,
            meta: buildPaginationMeta(query.page, query.limit, result.total),
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: DECISION_ENGINE_ROUTE_PATHS.RUN_BY_ID,
        tags: DECISION_ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: DECISION_ENGINE_MESSAGES.RUN_FETCHED,
            [HTTP_STATUS_CODES.NOT_FOUND]: DECISION_ENGINE_MESSAGES.RUN_NOT_FOUND,
        },
    })
    async getEngineRun(
        @Param() params: RunIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const run = await this.runs.getEngineRun(params.runId);
        return apiSuccess(run, {
            message: DECISION_ENGINE_MESSAGES.RUN_FETCHED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: DECISION_ENGINE_ROUTE_PATHS.RUN_CONFIRM,
        tags: DECISION_ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: DECISION_ENGINE_MESSAGES.RUN_CONFIRMED,
            [HTTP_STATUS_CODES.CONFLICT]:
                DECISION_ENGINE_MESSAGES.RUN_ALREADY_DECIDED,
            [HTTP_STATUS_CODES.BAD_REQUEST]:
                DECISION_ENGINE_MESSAGES.ENGINE_INFEASIBLE,
        },
    })
    async confirmEngineRun(
        @Req() request: EngineRequest,
        @Param() params: RunIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const run = await this.runs.confirmEngineRun({
            userId: user.id,
            runId: params.runId,
        });
        return apiSuccess(run, {
            message: DECISION_ENGINE_MESSAGES.RUN_CONFIRMED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: DECISION_ENGINE_ROUTE_PATHS.RUN_REJECT,
        tags: DECISION_ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: DECISION_ENGINE_MESSAGES.RUN_REJECTED,
            [HTTP_STATUS_CODES.CONFLICT]:
                DECISION_ENGINE_MESSAGES.RUN_ALREADY_DECIDED,
        },
    })
    async rejectEngineRun(
        @Req() request: EngineRequest,
        @Param() params: RunIdParamsDto,
        @Body() payload: RejectRunRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const run = await this.runs.rejectEngineRun({
            userId: user.id,
            runId: params.runId,
            payload,
        });
        return apiSuccess(run, {
            message: DECISION_ENGINE_MESSAGES.RUN_REJECTED,
        });
    }
}

export { RunsController };
