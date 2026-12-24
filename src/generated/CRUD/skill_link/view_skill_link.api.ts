import {
    Controller,
    Injectable,
    NotFoundException,
    Param,
} from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { SkillLink } from '@entities/skill_link.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const SkillLinkIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class SkillLinkIdParamsDto extends createZodDto(
    SkillLinkIdParamsSchema,
) {}

@Injectable()
export class ViewSkillLinkService {
    async getById(id: number) {
        const record = await SkillLink.getByPk(id);
        if (!record) {
            throw new NotFoundException('skill_link not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewSkillLinkController {
    constructor(private readonly service: ViewSkillLinkService) {}

    @RequirePermission('skill_link', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/skill_link/:id',
        tags: ['skill_link'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'skill_link fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'skill_link not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getSkillLink(
        @Param() params: SkillLinkIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'skill_link fetched',
        });
    }
}
