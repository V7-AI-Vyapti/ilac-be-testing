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
import { StaffAssignment } from '@entities/staff_assignment.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const StaffAssignmentIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class StaffAssignmentIdParamsDto extends createZodDto(
    StaffAssignmentIdParamsSchema,
) {}

@Injectable()
export class ViewStaffAssignmentService {
    async getById(id: number) {
        const record = await StaffAssignment.getByPk(id);
        if (!record) {
            throw new NotFoundException('staff_assignment not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewStaffAssignmentController {
    constructor(private readonly service: ViewStaffAssignmentService) {}

    @RequirePermission('staff_assignment', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/staff_assignment/:id',
        tags: ['staff_assignment'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'staff_assignment fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'staff_assignment not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getStaffAssignment(
        @Param() params: StaffAssignmentIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'staff_assignment fetched',
        });
    }
}
