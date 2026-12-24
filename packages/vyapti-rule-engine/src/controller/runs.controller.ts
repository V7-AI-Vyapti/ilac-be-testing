import { Body, Controller, Param, Query, Req, UseGuards } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    buildPaginationMeta,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { ENGINE_ROUTE_PATHS } from '../rule-engine.config.js';
import {
    API_METHOD_TYPES,
    ENGINE_MESSAGES,
    ENGINE_TAGS,
    HTTP_STATUS_CODES,
} from '../rule-engine.constants.js';
import { ConfigureEngineGuard } from '../guards/configure-engine.guard.js';
import {
    FactKeyParamsDto,
    ListRunsQueryDto,
    RecommendationCodeParamsDto,
    RunIdParamsDto,
    TraceQueryDto,
    VerifyRunRequestDto,
} from '../schema/engine.schema.js';
import { RunsService } from '../services/runs.service.js';
import type { EngineRequest } from '../types/engine.types.js';
import { readSessionUser } from '../utils/read-session-user.util.js';

@Controller()
@UseGuards(ConfigureEngineGuard)
class RunsController {
    constructor(private readonly runs: RunsService) {}

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: ENGINE_ROUTE_PATHS.RUNS,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.RUNS_FETCHED,
        },
    })
    async list(
        @Query() query: ListRunsQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const result = await this.runs.list(query);
        return apiSuccess(result.rows, {
            message: ENGINE_MESSAGES.RUNS_FETCHED,
            meta: buildPaginationMeta(query.page, query.limit, result.total),
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: ENGINE_ROUTE_PATHS.RUN_BY_ID,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.RUN_FETCHED,
        },
    })
    async get(
        @Param() params: RunIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const run = await this.runs.get(params.runId);
        return apiSuccess(run, { message: ENGINE_MESSAGES.RUN_FETCHED });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: ENGINE_ROUTE_PATHS.RUN_FACTS,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.FACT_EXPLAINED,
        },
    })
    async explainFact(
        @Param() params: FactKeyParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const explained = await this.runs.explainFact(params);
        return apiSuccess(explained, {
            message: ENGINE_MESSAGES.FACT_EXPLAINED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: ENGINE_ROUTE_PATHS.RUN_RECOMMENDATIONS,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.RECOMMENDATIONS_FETCHED,
        },
    })
    async recommendations(
        @Param() params: RunIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const recommendations = await this.runs.recommendations(params.runId);
        return apiSuccess(recommendations, {
            message: ENGINE_MESSAGES.RECOMMENDATIONS_FETCHED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: ENGINE_ROUTE_PATHS.RUN_TRACE,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.TRACE_FETCHED,
        },
    })
    async trace(
        @Param() params: RunIdParamsDto,
        @Query() query: TraceQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const trace = await this.runs.trace({
            runId: params.runId,
            query,
        });
        return apiSuccess(trace, { message: ENGINE_MESSAGES.TRACE_FETCHED });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: ENGINE_ROUTE_PATHS.RUN_TRACE_FACT,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.FACT_EXPLAINED,
        },
    })
    async traceFact(
        @Param() params: FactKeyParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const explained = await this.runs.traceFact(params);
        return apiSuccess(explained, {
            message: ENGINE_MESSAGES.FACT_EXPLAINED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: ENGINE_ROUTE_PATHS.RUN_TRACE_RECOMMENDATION,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.RECOMMENDATION_EXPLAINED,
        },
    })
    async traceRecommendation(
        @Param() params: RecommendationCodeParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const explained = await this.runs.traceRecommendation(params);
        return apiSuccess(explained, {
            message: ENGINE_MESSAGES.RECOMMENDATION_EXPLAINED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: ENGINE_ROUTE_PATHS.RUN_VERIFY,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.RUN_VERIFIED,
            [HTTP_STATUS_CODES.BAD_REQUEST]: ENGINE_MESSAGES.TRACE_VERIFY_FAILED,
        },
    })
    async verify(
        @Req() request: EngineRequest,
        @Param() params: RunIdParamsDto,
        @Body() payload: VerifyRunRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const result = await this.runs.verify({
            runId: params.runId,
            userId: user.id,
            payload,
        });
        return apiSuccess(result, { message: ENGINE_MESSAGES.RUN_VERIFIED });
    }
}

export { RunsController };
