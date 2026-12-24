import { UnauthorizedException } from '@nestjs/common';
import { STUDIO_MESSAGES } from '../form-studio.constants.js';
import type { SessionUser, StudioRequest } from '../types/studio.types.js';

function readSessionUser(request: StudioRequest): SessionUser {
    if (typeof request.user !== 'object' || request.user === null) {
        throw new UnauthorizedException(STUDIO_MESSAGES.UNAUTHORIZED);
    }
    const source = request.user as { id?: unknown };
    return { id: readUserId(source.id) };
}

function readUserId(value: unknown): string {
    if (typeof value === 'string' && value.trim().length > 0) {
        return value.trim();
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
        return String(value);
    }
    throw new UnauthorizedException(STUDIO_MESSAGES.UNAUTHORIZED);
}

export { readSessionUser };
