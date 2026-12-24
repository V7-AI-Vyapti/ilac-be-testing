/**
 * Worker mobile OTP login.
 *
 * TODO:
 * - Send the generated OTP over SMS when AUTH_OTP_PROVIDER and
 *   AUTH_OTP_API_KEY are set. Configured mode currently issues a random
 *   OTP and does not deliver it.
 * - Move the 10-minute challenge out of process memory before running
 *   more than one app instance.
 * - Replace the {mobile}@worker.ilac.local lookup when worker identity
 *   is no longer ILAC-specific.
 * - Remove the hardcoded demo OTP after SMS is live.
 */
import { randomInt } from 'node:crypto';
import {
    BadRequestException,
    Inject,
    Injectable,
    NotFoundException,
    ServiceUnavailableException,
    UnauthorizedException,
} from '@nestjs/common';
import { AUTH_MESSAGES, AUTH_OTP, AUTH_OTP_ENV } from '../auth.constants.js';
import { AUTH_PERSISTENCE_ADAPTER } from '../auth.tokens.js';
import type {
    AuthPersistenceAdapter,
    AuthUserRecord,
} from '../types/auth.types.js';
import {
    AuthSessionService,
    type SessionTokens,
} from './auth-session.service.js';

type OtpChallenge = {
    mobile: string;
    otp: string;
    expiresAtMs: number;
};

type VerifyOtpResult = {
    mobile: string;
    session: SessionTokens;
};

@Injectable()
class OtpService {
    private readonly challenges = new Map<string, OtpChallenge>();
    private lastChallengeMobile: string | null = null;

    constructor(
        @Inject(AUTH_PERSISTENCE_ADAPTER)
        private readonly persistence: AuthPersistenceAdapter,
        private readonly authSessionService: AuthSessionService,
    ) {}

    async sendOtp(args: { mobile: string }): Promise<{ mobile: string }> {
        const mobile = this.normalizeMobile(args.mobile);
        this.assertOtpLoginAvailable();
        await this.requireActiveWorker({ mobile });

        const otp = this.issueOtp();
        this.storeChallenge({ mobile, otp });

        // TODO: deliver `otp` through the configured SMS provider.
        // Never put the OTP on the HTTP response.
        return { mobile };
    }

    async verifyOtp(args: {
        mobile: string;
        otp: string;
    }): Promise<VerifyOtpResult> {
        const mobile = this.normalizeMobile(args.mobile);
        this.assertOtpLoginAvailable();
        const user = await this.requireActiveWorker({ mobile });
        this.assertSubmittedOtp({
            mobile,
            otp: args.otp,
        });

        const session = await this.authSessionService.issueSessionForUser(user);
        this.challenges.delete(mobile);
        if (this.lastChallengeMobile === mobile) {
            this.lastChallengeMobile = null;
        }

        return { mobile, session };
    }

    private normalizeMobile(rawMobile: string): string {
        const digits = rawMobile.replace(/\D/g, '');
        if (digits.length !== AUTH_OTP.MOBILE_LENGTH) {
            throw new BadRequestException(AUTH_MESSAGES.OTP_MOBILE_INVALID);
        }
        return digits;
    }

    private assertOtpLoginAvailable(): void {
        if (this.isOtpConfigured()) {
            return;
        }
        if (this.readEnvironment() === AUTH_OTP.PRODUCTION_ENVIRONMENT) {
            throw new ServiceUnavailableException(
                AUTH_MESSAGES.OTP_NOT_CONFIGURED,
            );
        }
    }

    private async requireActiveWorker(args: {
        mobile: string;
    }): Promise<AuthUserRecord> {
        const email = `${args.mobile}@${AUTH_OTP.WORKER_EMAIL_DOMAIN}`;
        const user = await this.persistence.findUserByEmail({ email });
        if (!user) {
            throw new NotFoundException(AUTH_MESSAGES.OTP_MOBILE_UNKNOWN);
        }
        if (!user.isActive) {
            throw new UnauthorizedException(AUTH_MESSAGES.ACCOUNT_DISABLED);
        }
        return user;
    }

    private issueOtp(): string {
        if (this.isOtpConfigured()) {
            return this.createRandomOtp();
        }
        return this.readDemoOtp();
    }

    private createRandomOtp(): string {
        const maxExclusive = 10 ** AUTH_OTP.OTP_LENGTH;
        const value = randomInt(0, maxExclusive);
        return String(value).padStart(AUTH_OTP.OTP_LENGTH, '0');
    }

    private readDemoOtp(): string {
        const configuredDemoOtp = process.env[AUTH_OTP_ENV.DEMO_OTP]?.trim();
        if (
            configuredDemoOtp &&
            configuredDemoOtp.length === AUTH_OTP.OTP_LENGTH &&
            this.isAllDigits(configuredDemoOtp)
        ) {
            return configuredDemoOtp;
        }
        return AUTH_OTP.DEFAULT_DEMO_OTP;
    }

    private storeChallenge(args: { mobile: string; otp: string }): void {
        const challenge: OtpChallenge = {
            mobile: args.mobile,
            otp: args.otp,
            expiresAtMs: Date.now() + AUTH_OTP.CHALLENGE_TTL_MS,
        };
        this.challenges.set(args.mobile, challenge);
        this.lastChallengeMobile = args.mobile;
    }

    private assertSubmittedOtp(args: { mobile: string; otp: string }): void {
        const submittedOtp = args.otp.trim();
        const challenge = this.readLiveChallenge(args.mobile);

        if (
            this.lastChallengeMobile &&
            this.lastChallengeMobile !== args.mobile &&
            this.readLiveChallenge(this.lastChallengeMobile)
        ) {
            throw new BadRequestException(AUTH_MESSAGES.OTP_MOBILE_MISMATCH);
        }

        if (challenge) {
            if (challenge.otp !== submittedOtp) {
                throw new BadRequestException(AUTH_MESSAGES.OTP_INVALID);
            }
            return;
        }

        if (this.canSkipSend()) {
            if (submittedOtp !== this.readDemoOtp()) {
                throw new BadRequestException(AUTH_MESSAGES.OTP_INVALID);
            }
            return;
        }

        throw new BadRequestException(AUTH_MESSAGES.OTP_SEND_REQUIRED);
    }

    private readLiveChallenge(mobile: string): OtpChallenge | null {
        const challenge = this.challenges.get(mobile);
        if (!challenge) {
            return null;
        }
        if (challenge.expiresAtMs <= Date.now()) {
            this.challenges.delete(mobile);
            if (this.lastChallengeMobile === mobile) {
                this.lastChallengeMobile = null;
            }
            return null;
        }
        return challenge;
    }

    private canSkipSend(): boolean {
        if (this.isOtpConfigured()) {
            return false;
        }
        return this.readEnvironment() !== AUTH_OTP.PRODUCTION_ENVIRONMENT;
    }

    private isOtpConfigured(): boolean {
        const configuredFlag = process.env[AUTH_OTP_ENV.CONFIGURED]
            ?.trim()
            .toLowerCase();
        if (configuredFlag && this.isConfiguredTrueValue(configuredFlag)) {
            return true;
        }

        const provider = process.env[AUTH_OTP_ENV.PROVIDER]?.trim();
        const apiKey = process.env[AUTH_OTP_ENV.API_KEY]?.trim();
        return Boolean(provider && apiKey);
    }

    private readEnvironment(): string {
        const authEnvironment = process.env[AUTH_OTP_ENV.AUTH_ENVIRONMENT]
            ?.trim()
            .toLowerCase();
        if (authEnvironment) {
            return authEnvironment;
        }

        const appEnvironment = process.env[AUTH_OTP_ENV.APP_ENV]
            ?.trim()
            .toLowerCase();
        if (appEnvironment) {
            return appEnvironment;
        }

        const nodeEnvironment = process.env[AUTH_OTP_ENV.NODE_ENV]
            ?.trim()
            .toLowerCase();
        if (nodeEnvironment) {
            return nodeEnvironment;
        }

        return AUTH_OTP.DEFAULT_ENVIRONMENT;
    }

    private isConfiguredTrueValue(value: string): boolean {
        for (const allowed of AUTH_OTP.CONFIGURED_TRUE_VALUES) {
            if (allowed === value) {
                return true;
            }
        }
        return false;
    }

    private isAllDigits(value: string): boolean {
        return /^\d+$/.test(value);
    }
}

export { OtpService };
export type { VerifyOtpResult };
