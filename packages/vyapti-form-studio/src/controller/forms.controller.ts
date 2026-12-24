import { Body, Controller, Param, Query, Req, UseGuards } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    buildPaginationMeta,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { STUDIO_ROUTE_PATHS } from '../form-studio.config.js';
import {
    API_METHOD_TYPES,
    HTTP_STATUS_CODES,
    STUDIO_MESSAGES,
    STUDIO_TAGS,
} from '../form-studio.constants.js';
import { ConfigureStudioGuard } from '../guards/configure-studio.guard.js';
import {
    CreateFormRequestDto,
    FieldParamsDto,
    FormKeyParamsDto,
    ListFormsQueryDto,
    ReorderFieldsRequestDto,
    ReplaceGroupsRequestDto,
    ReplaceRulesRequestDto,
    RuleParamsDto,
    SaveFieldRequestDto,
    UpdateFormRequestDto,
} from '../schema/studio.schema.js';
import { FormsService } from '../services/forms.service.js';
import type { StudioRequest } from '../types/studio.types.js';
import { toFormList, toFormResponse } from '../utils/form-response.util.js';
import { readSessionUser } from '../utils/read-session-user.util.js';

@Controller()
@UseGuards(ConfigureStudioGuard)
class FormsController {
    constructor(private readonly forms: FormsService) {}

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: STUDIO_ROUTE_PATHS.FORMS,
        tags: STUDIO_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: STUDIO_MESSAGES.FORMS_FETCHED,
            [HTTP_STATUS_CODES.UNAUTHORIZED]: STUDIO_MESSAGES.UNAUTHORIZED,
        },
    })
    async list(
        @Query() query: ListFormsQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const result = await this.forms.list(query);
        return apiSuccess(toFormList(result.rows), {
            message: STUDIO_MESSAGES.FORMS_FETCHED,
            meta: buildPaginationMeta(query.page, query.limit, result.total),
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: STUDIO_ROUTE_PATHS.FORMS,
        tags: STUDIO_TAGS,
        responses: {
            [HTTP_STATUS_CODES.CREATED]: STUDIO_MESSAGES.FORM_CREATED,
            [HTTP_STATUS_CODES.CONFLICT]: STUDIO_MESSAGES.FORM_KEY_EXISTS,
        },
    })
    async create(
        @Req() request: StudioRequest,
        @Body() payload: CreateFormRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const form = await this.forms.create({
            payload,
            actorUserId: user.id,
        });
        return apiSuccess(toFormResponse(form), {
            message: STUDIO_MESSAGES.FORM_CREATED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: STUDIO_ROUTE_PATHS.FORM_BY_KEY,
        tags: STUDIO_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: STUDIO_MESSAGES.FORM_FETCHED,
            [HTTP_STATUS_CODES.NOT_FOUND]: STUDIO_MESSAGES.FORM_NOT_FOUND,
        },
    })
    async get(
        @Param() params: FormKeyParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const form = await this.forms.get(params.formKey);
        return apiSuccess(toFormResponse(form), {
            message: STUDIO_MESSAGES.FORM_FETCHED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.PUT,
        path: STUDIO_ROUTE_PATHS.FORM_BY_KEY,
        tags: STUDIO_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: STUDIO_MESSAGES.FORM_UPDATED,
        },
    })
    async update(
        @Req() request: StudioRequest,
        @Param() params: FormKeyParamsDto,
        @Body() payload: UpdateFormRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const form = await this.forms.update({
            formKey: params.formKey,
            payload,
            actorUserId: user.id,
        });
        return apiSuccess(toFormResponse(form), {
            message: STUDIO_MESSAGES.FORM_UPDATED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: STUDIO_ROUTE_PATHS.FORM_PUBLISH,
        tags: STUDIO_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: STUDIO_MESSAGES.FORM_PUBLISHED,
        },
    })
    async publish(
        @Req() request: StudioRequest,
        @Param() params: FormKeyParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const form = await this.forms.publish({
            formKey: params.formKey,
            actorUserId: user.id,
        });
        return apiSuccess(toFormResponse(form), {
            message: STUDIO_MESSAGES.FORM_PUBLISHED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: STUDIO_ROUTE_PATHS.FORM_ARCHIVE,
        tags: STUDIO_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: STUDIO_MESSAGES.FORM_ARCHIVED,
        },
    })
    async archive(
        @Req() request: StudioRequest,
        @Param() params: FormKeyParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const form = await this.forms.archive({
            formKey: params.formKey,
            actorUserId: user.id,
        });
        return apiSuccess(toFormResponse(form), {
            message: STUDIO_MESSAGES.FORM_ARCHIVED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: STUDIO_ROUTE_PATHS.FIELDS,
        tags: STUDIO_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: STUDIO_MESSAGES.FIELD_SAVED,
        },
    })
    async saveField(
        @Req() request: StudioRequest,
        @Param() params: FormKeyParamsDto,
        @Body() payload: SaveFieldRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const form = await this.forms.saveField({
            formKey: params.formKey,
            payload,
            actorUserId: user.id,
        });
        return apiSuccess(toFormResponse(form), {
            message: STUDIO_MESSAGES.FIELD_SAVED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.PUT,
        path: STUDIO_ROUTE_PATHS.FIELD_ORDER,
        tags: STUDIO_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: STUDIO_MESSAGES.FIELDS_REORDERED,
        },
    })
    async reorderFields(
        @Req() request: StudioRequest,
        @Param() params: FormKeyParamsDto,
        @Body() payload: ReorderFieldsRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const form = await this.forms.reorderFields({
            formKey: params.formKey,
            payload,
            actorUserId: user.id,
        });
        return apiSuccess(toFormResponse(form), {
            message: STUDIO_MESSAGES.FIELDS_REORDERED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: STUDIO_ROUTE_PATHS.FIELD_REMOVE,
        tags: STUDIO_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: STUDIO_MESSAGES.FIELD_REMOVED,
        },
    })
    async removeField(
        @Req() request: StudioRequest,
        @Param() params: FieldParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const form = await this.forms.removeField({
            formKey: params.formKey,
            fieldKey: params.fieldKey,
            actorUserId: user.id,
        });
        return apiSuccess(toFormResponse(form), {
            message: STUDIO_MESSAGES.FIELD_REMOVED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.PUT,
        path: STUDIO_ROUTE_PATHS.GROUPS,
        tags: STUDIO_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: STUDIO_MESSAGES.GROUPS_SAVED,
        },
    })
    async replaceGroups(
        @Req() request: StudioRequest,
        @Param() params: FormKeyParamsDto,
        @Body() payload: ReplaceGroupsRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const form = await this.forms.replaceGroups({
            formKey: params.formKey,
            payload,
            actorUserId: user.id,
        });
        return apiSuccess(toFormResponse(form), {
            message: STUDIO_MESSAGES.GROUPS_SAVED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.PUT,
        path: STUDIO_ROUTE_PATHS.RULES,
        tags: STUDIO_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: STUDIO_MESSAGES.RULES_SAVED,
        },
    })
    async replaceRules(
        @Req() request: StudioRequest,
        @Param() params: FormKeyParamsDto,
        @Body() payload: ReplaceRulesRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const form = await this.forms.replaceRules({
            formKey: params.formKey,
            payload,
            actorUserId: user.id,
        });
        return apiSuccess(toFormResponse(form), {
            message: STUDIO_MESSAGES.RULES_SAVED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: STUDIO_ROUTE_PATHS.RULE_REMOVE,
        tags: STUDIO_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: STUDIO_MESSAGES.RULE_REMOVED,
        },
    })
    async removeRule(
        @Req() request: StudioRequest,
        @Param() params: RuleParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const form = await this.forms.removeRule({
            formKey: params.formKey,
            ruleId: params.ruleId,
            actorUserId: user.id,
        });
        return apiSuccess(toFormResponse(form), {
            message: STUDIO_MESSAGES.RULE_REMOVED,
        });
    }
}

export { FormsController };
