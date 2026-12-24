/**
 * Public worker OTP routes.
 *
 * TODO:
 * - Keep these handlers HTTP-only after SMS sending lands in OtpService.
 * - Do not add OTP fields to Swagger examples or response bodies.
 * - Staff continue to use POST /auth/login with email and password.
 */
import { Body, Controller, Res } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { AUTH_ROUTE_PATHS } from '../auth.config.js';
import {
    API_METHOD_TYPES,
    AUTH_MESSAGES,
    AUTH_TAGS,
    HTTP_STATUS_CODES,
} from '../auth.constants.js';
import { Public } from '../guards/public.decorator.js';
import { SendOtpRequestDto } from '../schema/send-otp.schema.js';
import { VerifyOtpRequestDto } from '../schema/verify-otp.schema.js';
import {
    serializeSendOtp,
    serializeVerifyOtp,
    type SendOtpResponse,
    type VerifyOtpResponse,
} from '../serializers/otp.serializer.js';
import { OtpService } from '../services/otp.service.js';
import { RefreshCookieService } from '../services/refresh-cookie.service.js';

type CookieResponse = {
    setHeader(name: string, value: string): void;
};

@Controller()
class OtpController {
    constructor(
        private readonly otpService: OtpService,
        private readonly refreshCookieService: RefreshCookieService,
    ) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: AUTH_ROUTE_PATHS.OTP,
        tags: AUTH_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: AUTH_MESSAGES.OTP_SENT,
            [HTTP_STATUS_CODES.BAD_REQUEST]: AUTH_MESSAGES.OTP_MOBILE_INVALID,
            [HTTP_STATUS_CODES.NOT_FOUND]: AUTH_MESSAGES.OTP_MOBILE_UNKNOWN,
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.ACCOUNT_DISABLED,
            [HTTP_STATUS_CODES.SERVICE_UNAVAILABLE]:
                AUTH_MESSAGES.OTP_NOT_CONFIGURED,
        },
    })
    async sendOtp(
        @Body() payload: SendOtpRequestDto,
    ): Promise<ApiSuccessResponse<SendOtpResponse>> {
        const sent = await this.otpService.sendOtp({
            mobile: payload.mobile,
        });
        return apiSuccess(serializeSendOtp(sent.mobile), {
            message: AUTH_MESSAGES.OTP_SENT,
        });
    }

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: AUTH_ROUTE_PATHS.OTP_VERIFY,
        tags: AUTH_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: AUTH_MESSAGES.LOGGED_IN,
            [HTTP_STATUS_CODES.BAD_REQUEST]: AUTH_MESSAGES.OTP_INVALID,
            [HTTP_STATUS_CODES.NOT_FOUND]: AUTH_MESSAGES.OTP_MOBILE_UNKNOWN,
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.ACCOUNT_DISABLED,
            [HTTP_STATUS_CODES.SERVICE_UNAVAILABLE]:
                AUTH_MESSAGES.OTP_NOT_CONFIGURED,
        },
    })
    async verifyOtp(
        @Body() payload: VerifyOtpRequestDto,
        @Res({ passthrough: true }) response: CookieResponse,
    ): Promise<ApiSuccessResponse<VerifyOtpResponse>> {
        const verified = await this.otpService.verifyOtp({
            mobile: payload.mobile,
            otp: payload.otp,
        });
        this.refreshCookieService.set(response, verified.session.refreshToken);
        return apiSuccess(
            serializeVerifyOtp({
                mobile: verified.mobile,
                session: verified.session,
            }),
            { message: AUTH_MESSAGES.LOGGED_IN },
        );
    }
}

export { OtpController };
