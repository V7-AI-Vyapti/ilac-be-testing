import { Body, Controller, Param, Query, UseGuards } from '@nestjs/common';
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
import { ConfigureEngineGuard } from '../guards/configure-engine.guard.js';
import {
    ListScenariosQueryDto,
    PackCodeParamsDto,
    ReplaceScenariosRequestDto,
} from '../schema/engine.schema.js';
import { ScenariosService } from '../services/scenarios.service.js';

@Controller()
@UseGuards(ConfigureEngineGuard)
class ScenariosController {
    constructor(private readonly scenarios: ScenariosService) {}

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: ENGINE_ROUTE_PATHS.PACK_SCENARIOS,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.SCENARIOS_FETCHED,
        },
    })
    async list(
        @Param() params: PackCodeParamsDto,
        @Query() query: ListScenariosQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const scenarios = await this.scenarios.list({
            packCode: params.packCode,
            query,
        });
        return apiSuccess(scenarios, {
            message: ENGINE_MESSAGES.SCENARIOS_FETCHED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.PUT,
        path: ENGINE_ROUTE_PATHS.PACK_SCENARIOS,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.SCENARIOS_SAVED,
        },
    })
    async replace(
        @Param() params: PackCodeParamsDto,
        @Body() payload: ReplaceScenariosRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const scenarios = await this.scenarios.replace({
            packCode: params.packCode,
            payload,
        });
        return apiSuccess(scenarios, {
            message: ENGINE_MESSAGES.SCENARIOS_SAVED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: ENGINE_ROUTE_PATHS.PACK_SCENARIOS_RUN,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.SCENARIOS_RAN,
        },
    })
    async run(
        @Param() params: PackCodeParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const results = await this.scenarios.run(params.packCode);
        return apiSuccess(results, { message: ENGINE_MESSAGES.SCENARIOS_RAN });
    }
}

export { ScenariosController };
