import {
    ENGINE_ERROR_CODES,
    ENGINE_LIMITS,
    ENGINE_MESSAGES,
} from '../rule-engine.constants.js';
import { throwEngineError } from './throw-engine-error.util.js';

const KEY_PATTERN = /^[A-Za-z][A-Za-z0-9_-]*$/;
const FACT_PATTERN = /^[A-Za-z][A-Za-z0-9_.]*$/;

function assertKey(value: string): string {
    const key = value.trim();
    if (
        key.length === 0 ||
        key.length > ENGINE_LIMITS.KEY ||
        !KEY_PATTERN.test(key)
    ) {
        throwEngineError({
            status: 'bad_request',
            code: ENGINE_ERROR_CODES.BAD_REQUEST,
            message: ENGINE_MESSAGES.VALUE_REQUIRED,
        });
    }
    return key;
}

function assertFactKey(value: string): string {
    const key = value.trim();
    if (
        key.length === 0 ||
        key.length > ENGINE_LIMITS.FACT ||
        !FACT_PATTERN.test(key)
    ) {
        throwEngineError({
            status: 'bad_request',
            code: ENGINE_ERROR_CODES.BAD_REQUEST,
            message: ENGINE_MESSAGES.VALUE_REQUIRED,
        });
    }
    return key;
}

function nowIso(): string {
    return new Date().toISOString();
}

export { assertFactKey, assertKey, nowIso };
