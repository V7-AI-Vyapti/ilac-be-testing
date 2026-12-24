import { Body, Controller, Param, Req, UseGuards } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { STUDIO_ROUTE_PATHS } from '../form-studio.config.js';
import {
    API_METHOD_TYPES,
    HTTP_STATUS_CODES,
    STUDIO_MESSAGES,
    STUDIO_TAGS,
} from '../form-studio.constants.js';
import { SessionStudioGuard } from '../guards/session-studio.guard.js';
import {
    FormKeyParamsDto,
    SaveAnswersRequestDto,
    SubmitFormRequestDto,
} from '../schema/studio.schema.js';
import { RuntimeService } from '../services/runtime.service.js';
import type { StudioRequest } from '../types/studio.types.js';
import { toRuntimeFormResponse } from '../utils/form-response.util.js';
import { readSessionUser } from '../utils/read-session-user.util.js';

@Controller()
@UseGuards(SessionStudioGuard)
class RuntimeController {
    constructor(private readonly runtime: RuntimeService) {}

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: STUDIO_ROUTE_PATHS.RUNTIME_FORM,
        tags: STUDIO_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: STUDIO_MESSAGES.RUNTIME_FORM_FETCHED,
            [HTTP_STATUS_CODES.NOT_FOUND]: STUDIO_MESSAGES.NOT_PUBLISHED,
        },
    })
    async fetchForm(
        @Req() request: StudioRequest,
        @Param() params: FormKeyParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const result = await this.runtime.fetchForm({
            formKey: params.formKey,
            userId: user.id,
        });
        return apiSuccess(toRuntimeFormResponse(result), {
            message: STUDIO_MESSAGES.RUNTIME_FORM_FETCHED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.PUT,
        path: STUDIO_ROUTE_PATHS.RUNTIME_ANSWERS,
        tags: STUDIO_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: STUDIO_MESSAGES.ANSWERS_SAVED,
        },
    })
    async saveAnswers(
        @Req() request: StudioRequest,
        @Param() params: FormKeyParamsDto,
        @Body() payload: SaveAnswersRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const result = await this.runtime.saveAnswers({
            formKey: params.formKey,
            userId: user.id,
            payload,
        });
        return apiSuccess(result, {
            message: STUDIO_MESSAGES.ANSWERS_SAVED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: STUDIO_ROUTE_PATHS.RUNTIME_SUBMIT,
        tags: STUDIO_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: STUDIO_MESSAGES.FORM_SUBMITTED,
            [HTTP_STATUS_CODES.BAD_REQUEST]: STUDIO_MESSAGES.FORM_VALIDATION_FAILED,
        },
    })
    async submit(
        @Req() request: StudioRequest,
        @Param() params: FormKeyParamsDto,
        @Body() payload: SubmitFormRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const user = readSessionUser(request);
        const result = await this.runtime.submit({
            formKey: params.formKey,
            userId: user.id,
            payload,
        });
        return apiSuccess(result, {
            message: STUDIO_MESSAGES.FORM_SUBMITTED,
        });
    }
}

export { RuntimeController };
