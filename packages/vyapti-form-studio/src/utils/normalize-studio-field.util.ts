import { StoredStudioFieldSchema } from '../schema/studio.schema.js';
import type { StudioField, UiHints } from '../types/studio.types.js';

function normalizeStudioField(value: unknown): StudioField {
    const stored = StoredStudioFieldSchema.parse(value);
    return {
        fieldKey: stored.fieldKey,
        label: stored.label,
        inputType: stored.inputType,
        required: stored.required ?? false,
        help: stored.help ?? null,
        placeholder: stored.placeholder ?? null,
        options: stored.options ?? [],
        uiHints: mergeUiHints({
            uiHints: stored.uiHints,
            legacyValidation: stored.validation,
        }),
        sortOrder: stored.sortOrder ?? 0,
        active: stored.active ?? true,
    };
}

function normalizeStudioFields(values: unknown[]): StudioField[] {
    const fields: StudioField[] = [];
    for (const value of values) {
        fields.push(normalizeStudioField(value));
    }
    return fields;
}

function mergeUiHints(args: {
    uiHints: UiHints | undefined;
    legacyValidation: StudioField['uiHints']['validation'];
}): UiHints {
    const uiHints: UiHints = { ...(args.uiHints ?? {}) };
    if (uiHints.validation == null && args.legacyValidation) {
        uiHints.validation = args.legacyValidation;
    }
    return uiHints;
}

export { normalizeStudioField, normalizeStudioFields };
