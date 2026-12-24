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
    CreatePackRequestDto,
    ListPacksQueryDto,
    PackCodeParamsDto,
    PlaygroundRequestDto,
    ReplaceFactsRequestDto,
    UpdatePackRequestDto,
    ValidatePackRequestDto,
} from '../schema/engine.schema.js';
import { PacksService } from '../services/packs.service.js';
import type { EngineRequest } from '../types/engine.types.js';
import { readSessionUser } from '../utils/read-session-user.util.js';

@Controller()
@UseGuards(ConfigureEngineGuard)
class PacksController {
    constructor(private readonly packs: PacksService) {}

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: ENGINE_ROUTE_PATHS.PACKS,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.PACKS_FETCHED,
        },
    })
    async list(
        @Query() query: ListPacksQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const result = await this.packs.list(query);
        return apiSuccess(result.rows, {
            message: ENGINE_MESSAGES.PACKS_FETCHED,
            meta: buildPaginationMeta(query.page, query.limit, result.total),
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: ENGINE_ROUTE_PATHS.PACKS,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.CREATED]: ENGINE_MESSAGES.PACK_CREATED,
            [HTTP_STATUS_CODES.CONFLICT]: ENGINE_MESSAGES.PACK_CODE_EXISTS,
        },
    })
    async create(
        @Body() payload: CreatePackRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const pack = await this.packs.create(payload);
        return apiSuccess(pack, { message: ENGINE_MESSAGES.PACK_CREATED });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: ENGINE_ROUTE_PATHS.PACK_BY_CODE,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.PACK_FETCHED,
            [HTTP_STATUS_CODES.NOT_FOUND]: ENGINE_MESSAGES.PACK_NOT_FOUND,
        },
    })
    async get(
        @Param() params: PackCodeParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const pack = await this.packs.get(params.packCode);
        return apiSuccess(pack, { message: ENGINE_MESSAGES.PACK_FETCHED });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.PUT,
        path: ENGINE_ROUTE_PATHS.PACK_BY_CODE,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.PACK_UPDATED,
        },
    })
    async update(
        @Param() params: PackCodeParamsDto,
        @Body() payload: UpdatePackRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const pack = await this.packs.update({
            packCode: params.packCode,
            payload,
        });
        return apiSuccess(pack, { message: ENGINE_MESSAGES.PACK_UPDATED });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: ENGINE_ROUTE_PATHS.PACK_PUBLISH,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.PACK_PUBLISHED,
            [HTTP_STATUS_CODES.BAD_REQUEST]: ENGINE_MESSAGES.RULE_PACK_INVALID,
        },
    })
    async publish(
        @Param() params: PackCodeParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const pack = await this.packs.publish(params.packCode);
        return apiSuccess(pack, { message: ENGINE_MESSAGES.PACK_PUBLISHED });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: ENGINE_ROUTE_PATHS.PACK_ARCHIVE,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.PACK_ARCHIVED,
        },
    })
    async archive(
        @Param() params: PackCodeParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const pack = await this.packs.archive(params.packCode);
        return apiSuccess(pack, { message: ENGINE_MESSAGES.PACK_ARCHIVED });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: ENGINE_ROUTE_PATHS.PACK_VALIDATE,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.PACK_VALIDATED,
        },
    })
    async validate(
        @Param() params: PackCodeParamsDto,
        @Body() payload: ValidatePackRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const result = await this.packs.validate({
            packCode: params.packCode,
            payload,
        });
        return apiSuccess(result, { message: ENGINE_MESSAGES.PACK_VALIDATED });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: ENGINE_ROUTE_PATHS.PACK_VALIDATE_FIX,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.PACK_FIXED,
        },
    })
    async fix(
        @Param() params: PackCodeParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const result = await this.packs.fix(params.packCode);
        return apiSuccess(result, { message: ENGINE_MESSAGES.PACK_FIXED });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: ENGINE_ROUTE_PATHS.PACK_FACTS,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.FACTS_SAVED,
        },
    })
    async listFacts(
        @Param() params: PackCodeParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const facts = await this.packs.listFacts(params.packCode);
        return apiSuccess(facts, { message: ENGINE_MESSAGES.FACTS_SAVED });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.PUT,
        path: ENGINE_ROUTE_PATHS.PACK_FACTS,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.FACTS_SAVED,
        },
    })
    async replaceFacts(
        @Param() params: PackCodeParamsDto,
        @Body() payload: ReplaceFactsRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const facts = await this.packs.replaceFacts({
            packCode: params.packCode,
            payload,
        });
        return apiSuccess(facts, { message: ENGINE_MESSAGES.FACTS_SAVED });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: ENGINE_ROUTE_PATHS.PACK_FACTS_SYNC,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.FACTS_SYNCED,
        },
    })
    async syncFacts(
        @Param() params: PackCodeParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const facts = await this.packs.syncFacts(params.packCode);
        return apiSuccess(facts, { message: ENGINE_MESSAGES.FACTS_SYNCED });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: ENGINE_ROUTE_PATHS.PACK_PLAYGROUND,
        tags: ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: ENGINE_MESSAGES.PLAYGROUND_RAN,
        },
    })
    async playground(
        @Req() request: EngineRequest,
        @Param() params: PackCodeParamsDto,
        @Body() payload: PlaygroundRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const result = await this.packs.playground({
            packCode: params.packCode,
            userId: user.id,
            payload,
        });
        return apiSuccess(result, { message: ENGINE_MESSAGES.PLAYGROUND_RAN });
    }
}

export { PacksController };
