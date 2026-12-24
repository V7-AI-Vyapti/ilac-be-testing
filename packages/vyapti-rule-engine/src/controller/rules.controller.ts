import { Body, Controller, Param, Query, UseGuards } from '@nestjs/common';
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
    CreateRuleRequestDto,
    ListRulesQueryDto,
    PackCodeParamsDto,
    RuleIdParamsDto,
    ScopeStepParamsDto,
    UpdateRuleRequestDto,
} from '../schema/engine.schema.js';
import { RulesService } from '../services/rules.service.js';

@Controller()
@UseGuards(ConfigureEngineGuard)
class RulesController {
    constructor(private readonly rules: RulesService) {}

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: ENGINE_ROUTE_PATHS.PACK_RULES,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.RULES_FETCHED,
        },
    })
    async list(
        @Param() params: PackCodeParamsDto,
        @Query() query: ListRulesQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const result = await this.rules.list({
            packCode: params.packCode,
            query,
        });
        return apiSuccess(result.rows, {
            message: ENGINE_MESSAGES.RULES_FETCHED,
            meta: buildPaginationMeta(query.page, query.limit, result.total),
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: ENGINE_ROUTE_PATHS.SCOPE_STEP_RULES,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.RULES_FETCHED,
        },
    })
    async listForStep(
        @Param() params: ScopeStepParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const rules = await this.rules.listForStep(params);
        return apiSuccess(rules, { message: ENGINE_MESSAGES.RULES_FETCHED });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: ENGINE_ROUTE_PATHS.PACK_RULES,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.CREATED]: ENGINE_MESSAGES.RULE_CREATED,
        },
    })
    async create(
        @Param() params: PackCodeParamsDto,
        @Body() payload: CreateRuleRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const rule = await this.rules.create({
            packCode: params.packCode,
            payload,
        });
        return apiSuccess(rule, { message: ENGINE_MESSAGES.RULE_CREATED });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: ENGINE_ROUTE_PATHS.RULE_BY_ID,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.RULE_FETCHED,
        },
    })
    async get(
        @Param() params: RuleIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const rule = await this.rules.get(params.ruleId);
        return apiSuccess(rule, { message: ENGINE_MESSAGES.RULE_FETCHED });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.PUT,
        path: ENGINE_ROUTE_PATHS.RULE_BY_ID,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.RULE_UPDATED,
        },
    })
    async update(
        @Param() params: RuleIdParamsDto,
        @Body() payload: UpdateRuleRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const rule = await this.rules.update({
            ruleId: params.ruleId,
            payload,
        });
        return apiSuccess(rule, { message: ENGINE_MESSAGES.RULE_UPDATED });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: ENGINE_ROUTE_PATHS.RULE_REMOVE,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.RULE_REMOVED,
        },
    })
    async remove(
        @Param() params: RuleIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const rule = await this.rules.remove(params.ruleId);
        return apiSuccess(rule, { message: ENGINE_MESSAGES.RULE_REMOVED });
    }
}

export { RulesController };
