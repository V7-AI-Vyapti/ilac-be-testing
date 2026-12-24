function isEmptyValue(value: unknown): boolean {
    if (value == null) {
        return true;
    }
    if (typeof value === 'string') {
        return value.trim() === '';
    }
    if (Array.isArray(value)) {
        return value.length === 0;
    }
    return false;
}

function valuesEqual(left: unknown, right: unknown): boolean {
    if (left === right) {
        return true;
    }
    if (typeof left === 'number' || typeof right === 'number') {
        const leftNumber = Number(left);
        const rightNumber = Number(right);
        if (Number.isFinite(leftNumber) && Number.isFinite(rightNumber)) {
            return leftNumber === rightNumber;
        }
    }
    return String(left) === String(right);
}

function asNumber(value: unknown): number | null {
    if (typeof value === 'number' && Number.isFinite(value)) {
        return value;
    }
    if (typeof value === 'string' && value.trim() !== '') {
        const parsed = Number(value);
        if (Number.isFinite(parsed)) {
            return parsed;
        }
    }
    return null;
}

function asList(value: unknown): unknown[] {
    if (Array.isArray(value)) {
        return value;
    }
    return [];
}

function newId(): string {
    return crypto.randomUUID();
}

function nowIso(): string {
    return new Date().toISOString();
}

function resolvedSalience(args: {
    salience: number | null;
    priority: number;
    salienceBase: number;
}): number {
    if (args.salience != null) {
        return args.salience;
    }
    return args.salienceBase - args.priority;
}

export {
    asList,
    asNumber,
    isEmptyValue,
    newId,
    nowIso,
    resolvedSalience,
    valuesEqual,
};
