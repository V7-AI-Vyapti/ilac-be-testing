import { Body, Controller, Param, Req, UseGuards } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { ENGINE_ROUTE_PATHS } from '../rule-engine.config.js';
import {
    API_METHOD_TYPES,
    ENGINE_MESSAGES,
    ENGINE_TAGS,
    HTTP_STATUS_CODES,
} from '../rule-engine.constants.js';
import { SessionEngineGuard } from '../guards/session-engine.guard.js';
import {
    RuntimeRunRequestDto,
    ScopeParamsDto,
    ScopeStepParamsDto,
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
        path: ENGINE_ROUTE_PATHS.RUNTIME_RUN,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.RUN_COMPLETED,
        },
    })
    async run(
        @Req() request: EngineRequest,
        @Param() params: ScopeStepParamsDto,
        @Body() payload: RuntimeRunRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const run = await this.runtime.run({
            userId: user.id,
            scopeKey: params.scopeKey,
            scopeStep: params.scopeStep,
            payload,
        });
        return apiSuccess(run, { message: ENGINE_MESSAGES.RUN_COMPLETED });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: ENGINE_ROUTE_PATHS.RUNTIME_STEP_RECOMMENDATIONS,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.RECOMMENDATIONS_FETCHED,
        },
    })
    async stepRecommendations(
        @Req() request: EngineRequest,
        @Param() params: ScopeStepParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const recommendations = await this.runtime.latestStepRecommendations({
            userId: user.id,
            scopeKey: params.scopeKey,
            scopeStep: params.scopeStep,
        });
        return apiSuccess(recommendations, {
            message: ENGINE_MESSAGES.RECOMMENDATIONS_FETCHED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: ENGINE_ROUTE_PATHS.RUNTIME_SCOPE_RECOMMENDATIONS,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.RECOMMENDATIONS_FETCHED,
        },
    })
    async scopeRecommendations(
        @Req() request: EngineRequest,
        @Param() params: ScopeParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const recommendations = await this.runtime.latestScopeRecommendations({
            userId: user.id,
            scopeKey: params.scopeKey,
        });
        return apiSuccess(recommendations, {
            message: ENGINE_MESSAGES.RECOMMENDATIONS_FETCHED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: ENGINE_ROUTE_PATHS.RUNTIME_STEP_LATEST,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.RUN_FETCHED,
        },
    })
    async latestStepRun(
        @Req() request: EngineRequest,
        @Param() params: ScopeStepParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const run = await this.runtime.latestStepRun({
            userId: user.id,
            scopeKey: params.scopeKey,
            scopeStep: params.scopeStep,
        });
        return apiSuccess(run, { message: ENGINE_MESSAGES.RUN_FETCHED });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: ENGINE_ROUTE_PATHS.RUNTIME_SCOPE_LATEST,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.RUN_FETCHED,
        },
    })
    async latestScopeRun(
        @Req() request: EngineRequest,
        @Param() params: ScopeParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const run = await this.runtime.latestScopeRun({
            userId: user.id,
            scopeKey: params.scopeKey,
        });
        return apiSuccess(run, { message: ENGINE_MESSAGES.RUN_FETCHED });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: ENGINE_ROUTE_PATHS.RUNTIME_STEP_LATEST_TRACE,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.TRACE_FETCHED,
        },
    })
    async latestStepTrace(
        @Req() request: EngineRequest,
        @Param() params: ScopeStepParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const trace = await this.runtime.latestStepTrace({
            userId: user.id,
            scopeKey: params.scopeKey,
            scopeStep: params.scopeStep,
        });
        return apiSuccess(trace, { message: ENGINE_MESSAGES.TRACE_FETCHED });
    }
}

export { RuntimeController };
