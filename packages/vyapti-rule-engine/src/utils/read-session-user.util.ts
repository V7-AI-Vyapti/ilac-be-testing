import { UnauthorizedException } from '@nestjs/common';
import { ENGINE_MESSAGES } from '../rule-engine.constants.js';
import type { EngineRequest, SessionUser } from '../types/engine.types.js';

function readSessionUser(request: EngineRequest): SessionUser {
    if (typeof request.user !== 'object' || request.user === null) {
        throw new UnauthorizedException(ENGINE_MESSAGES.UNAUTHORIZED);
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
    throw new UnauthorizedException(ENGINE_MESSAGES.UNAUTHORIZED);
}

export { readSessionUser };
