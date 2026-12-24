function readString(record: unknown, key: string): string {
    const value = readValue(record, key);
    if (typeof value !== 'string') {
        throw new Error(`Expected string field '${key}'`);
    }
    return value;
}

function readNullableString(record: unknown, key: string): string | null {
    const value = readValue(record, key);
    if (value == null) {
        return null;
    }
    if (typeof value !== 'string') {
        throw new Error(`Expected string field '${key}'`);
    }
    return value;
}

function readNumber(record: unknown, key: string): number {
    const value = Number(readValue(record, key));
    if (!Number.isFinite(value)) {
        throw new Error(`Expected number field '${key}'`);
    }
    return value;
}

function readNullableNumber(record: unknown, key: string): number | null {
    const value = readValue(record, key);
    if (value == null) {
        return null;
    }
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) {
        throw new Error(`Expected number field '${key}'`);
    }
    return parsed;
}

function readBoolean(record: unknown, key: string): boolean {
    const value = readValue(record, key);
    if (typeof value === 'boolean') {
        return value;
    }
    if (value === 1 || value === '1' || value === 'true') {
        return true;
    }
    if (value === 0 || value === '0' || value === 'false') {
        return false;
    }
    throw new Error(`Expected boolean field '${key}'`);
}

function readJson(record: unknown, key: string): unknown {
    return readValue(record, key);
}

function readValue(record: unknown, key: string): unknown {
    if (!record || typeof record !== 'object') {
        throw new Error(`Expected object while reading '${key}'`);
    }
    return (record as Record<string, unknown>)[key];
}

function readPrimaryKey(record: unknown, key: string): number {
    const value = readNumber(record, key);
    if (!Number.isInteger(value) || value < 1) {
        throw new Error(`Expected numeric field '${key}'`);
    }
    return value;
}

export {
    readBoolean,
    readJson,
    readNullableNumber,
    readNullableString,
    readNumber,
    readPrimaryKey,
    readString,
    readValue,
};
