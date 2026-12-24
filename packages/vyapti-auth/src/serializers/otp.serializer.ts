import type { SessionTokens } from '../services/auth-session.service.js';
import { serializeLogin, type LoginResponse } from './login.serializer.js';

type SendOtpResponse = {
    ok: true;
    mobile: string;
};

type VerifyOtpResponse = LoginResponse & {
    ok: true;
    mobile: string;
};

function serializeSendOtp(mobile: string): SendOtpResponse {
    return {
        ok: true,
        mobile,
    };
}

function serializeVerifyOtp(args: {
    mobile: string;
    session: SessionTokens;
}): VerifyOtpResponse {
    const login = serializeLogin(args.session);
    return {
        ok: true,
        mobile: args.mobile,
        access_token: login.access_token,
        token_type: login.token_type,
        expires_in: login.expires_in,
        user: login.user,
    };
}

export { serializeSendOtp, serializeVerifyOtp };
export type { SendOtpResponse, VerifyOtpResponse };
