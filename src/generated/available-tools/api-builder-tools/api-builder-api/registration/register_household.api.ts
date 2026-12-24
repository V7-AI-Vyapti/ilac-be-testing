import { Body, Controller, Inject, Injectable, Query } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { register_household } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RegisterHouseholdQuerySchema = z.object({});

export class RegisterHouseholdQueryDto extends createZodDto(
    RegisterHouseholdQuerySchema,
) {}

export const RegisterHouseholdBodySchema = z.object({
    full_name: z.string(),
    phone: z.string(),
    date_of_birth: z.string(),
    gender: z.string(),
    age: z.number(),
    state: z.string(),
    district: z.string(),
    training_centre: z.string(),
    address: z.string(),
    location: z.string().optional(),
    trade: z.string(),
    bocw_registration_no: z.string().optional(),
    bocw_registration_status: z.string().optional(),
    education: z.string(),
    aadhaar_number: z.string(),
    aadhaar_last4: z.string().optional(),
    father_name: z.string(),
    candidate_photo: z.string().optional(),
    aadhaar_photo: z.string().optional(),
    house_type: z.string(),
    monthly_income: z.string(),
    ration_card: z.string(),
    bank_account: z.string(),
    children_in_school: z.string(),
    health_cover: z.string(),
    migration: z.string(),
    family: z.string(),
});

export class RegisterHouseholdBodyDto extends createZodDto(
    RegisterHouseholdBodySchema,
) {}

type RunRegisterHouseholdServiceArgs = {
    query: RegisterHouseholdQueryDto;
    body: RegisterHouseholdBodyDto;
};

@Injectable()
export class RegisterHouseholdService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunRegisterHouseholdServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let rows = await register_household({
                dataSource: this.dataSource,
                full_name: requestPayload.full_name,
                phone: requestPayload.phone,
                date_of_birth: requestPayload.date_of_birth,
                gender: requestPayload.gender,
                age: requestPayload.age,
                state: requestPayload.state,
                district: requestPayload.district,
                training_centre: requestPayload.training_centre,
                address: requestPayload.address,
                location: requestPayload.location,
                trade: requestPayload.trade,
                bocw_registration_no: requestPayload.bocw_registration_no,
                education: requestPayload.education,
                aadhaar_number: requestPayload.aadhaar_number,
                aadhaar_last4: requestPayload.aadhaar_last4,
                father_name: requestPayload.father_name,
                candidate_photo: requestPayload.candidate_photo,
                aadhaar_photo: requestPayload.aadhaar_photo,
                house_type: requestPayload.house_type,
                monthly_income: requestPayload.monthly_income,
                ration_card: requestPayload.ration_card,
                bank_account: requestPayload.bank_account,
                children_in_school: requestPayload.children_in_school,
                health_cover: requestPayload.health_cover,
                migration: requestPayload.migration,
                family: requestPayload.family,
                bocw_registration_status:
                    requestPayload.bocw_registration_status,
            });
            return rows;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class RegisterHouseholdController {
    constructor(private readonly service: RegisterHouseholdService) {}

    @RequirePermission('register_household', 'register')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/registration/households',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'Register a worker and family, or hold a duplicate',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runRegisterHousehold(
        @Query() query: RegisterHouseholdQueryDto,
        @Body() body: RegisterHouseholdBodyDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({ query, body });
        return apiSuccess(data, {
            message: 'Register a worker and family, or hold a duplicate',
        });
    }
}
