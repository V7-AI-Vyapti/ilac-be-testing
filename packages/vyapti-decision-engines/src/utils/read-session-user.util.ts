import { UnauthorizedException } from '@nestjs/common';
import { DECISION_ENGINE_MESSAGES } from '../decision-engines.constants.js';
import type { EngineRequest, SessionUser } from '../types/engine.types.js';

function readSessionUser(request: EngineRequest): SessionUser {
    if (typeof request.user !== 'object' || request.user === null) {
        throw new UnauthorizedException(DECISION_ENGINE_MESSAGES.UNAUTHORIZED);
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
    throw new UnauthorizedException(DECISION_ENGINE_MESSAGES.UNAUTHORIZED);
}

export { readSessionUser };
