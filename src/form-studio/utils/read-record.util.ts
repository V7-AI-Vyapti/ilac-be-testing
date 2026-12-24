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

function readJsonArray(record: unknown, key: string): unknown[] {
    const value = readValue(record, key);
    if (!Array.isArray(value)) {
        return [];
    }
    return value;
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
    readJsonArray,
    readNullableString,
    readNumber,
    readPrimaryKey,
    readString,
    readValue,
};
