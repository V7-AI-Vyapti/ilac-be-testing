import {
    STUDIO_ERROR_CODES,
    STUDIO_LIMITS,
    STUDIO_MESSAGES,
} from '../form-studio.constants.js';
import { throwStudioError } from './throw-studio-error.util.js';

const KEY_PATTERN = /^[A-Za-z][A-Za-z0-9_]*$/;

function assertKey(value: string): string {
    const key = value.trim();
    if (key.length === 0 || key.length > STUDIO_LIMITS.KEY || !KEY_PATTERN.test(key)) {
        throwStudioError({
            status: 'bad_request',
            code: STUDIO_ERROR_CODES.VALUE_REQUIRED,
            message: STUDIO_MESSAGES.VALUE_REQUIRED,
        });
    }
    return key;
}

function nowIso(): string {
    return new Date().toISOString();
}

export { assertKey, nowIso };
