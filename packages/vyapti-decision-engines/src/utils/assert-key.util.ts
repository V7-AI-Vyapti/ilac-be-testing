import {
    DECISION_ENGINE_ERROR_CODES,
    DECISION_ENGINE_LIMITS,
    DECISION_ENGINE_MESSAGES,
} from '../decision-engines.constants.js';
import { throwEngineError } from './throw-engine-error.util.js';

const KEY_PATTERN = /^[A-Za-z][A-Za-z0-9_-]*$/;

function assertKey(value: string): string {
    const key = value.trim();
    if (
        key.length === 0 ||
        key.length > DECISION_ENGINE_LIMITS.KEY ||
        !KEY_PATTERN.test(key)
    ) {
        throwEngineError({
            status: 'bad_request',
            code: DECISION_ENGINE_ERROR_CODES.BAD_REQUEST,
            message: DECISION_ENGINE_MESSAGES.VALUE_REQUIRED,
        });
    }
    return key;
}

function nowIso(): string {
    return new Date().toISOString();
}

function newId(): string {
    return crypto.randomUUID();
}

export { assertKey, newId, nowIso };
