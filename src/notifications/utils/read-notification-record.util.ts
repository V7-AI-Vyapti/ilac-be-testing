function readString(record: unknown, fieldName: string): string {
    if (!record || typeof record !== 'object') {
        throw new Error(`Invalid notification record: ${fieldName}`);
    }

    const value = (record as Record<string, unknown>)[fieldName];

    if (typeof value !== 'string') {
        throw new Error(`Invalid notification field: ${fieldName}`);
    }

    return value;
}

function readNumber(record: unknown, fieldName: string): number {
    if (!record || typeof record !== 'object') {
        throw new Error(`Invalid notification record: ${fieldName}`);
    }

    const value = (record as Record<string, unknown>)[fieldName];
    const parsed = Number(value);

    if (value == null || !Number.isSafeInteger(parsed) || parsed < 1) {
        throw new Error(`Invalid notification field: ${fieldName}`);
    }

    return parsed;
}

function readForeignKeyId(
    record: unknown,
    fieldName: string,
    relatedPrimaryKeyFieldName: string,
): number {
    if (!record || typeof record !== 'object') {
        throw new Error(`Invalid notification record: ${fieldName}`);
    }

    const value = (record as Record<string, unknown>)[fieldName];

    if (value == null) {
        throw new Error(`Invalid notification foreign key: ${fieldName}`);
    }

    if (typeof value === 'object') {
        return readNumber(value, relatedPrimaryKeyFieldName);
    }

    const parsed = Number(value);

    if (!Number.isSafeInteger(parsed) || parsed < 1) {
        throw new Error(`Invalid notification foreign key: ${fieldName}`);
    }

    return parsed;
}

export { readForeignKeyId, readNumber, readString };