import type {
    AnswerMap,
    FieldError,
    FieldValidation,
    RuleEvaluation,
    StudioField,
} from '../types/studio.types.js';

function validateAnswers(args: {
    fields: StudioField[];
    answers: AnswerMap;
    evaluation: RuleEvaluation;
}): FieldError[] {
    const errors: FieldError[] = [];
    for (const field of args.fields) {
        if (!field.active) {
            continue;
        }
        const state = args.evaluation.fields[field.fieldKey];
        if (!state || !state.visible) {
            continue;
        }
        const value = args.answers[field.fieldKey];
        const error = validateField({ field, value, required: state.required });
        if (error) {
            errors.push(error);
        }
    }
    return errors;
}

function validateField(args: {
    field: StudioField;
    value: unknown;
    required: boolean;
}): FieldError | null {
    if (isEmpty(args.value)) {
        if (!args.required) {
            return null;
        }
        return fieldError(args.field, args.field.label + ' is required.');
    }
    if (args.field.inputType === 'number' && !isFiniteNumber(args.value)) {
        return fieldError(args.field, args.field.label + ' must be a number.');
    }
    if (!matchesOptions(args.field, args.value)) {
        return fieldError(args.field, args.field.label + ' has an invalid choice.');
    }
    return validateConstraints(args.field, args.value);
}

function validateConstraints(
    field: StudioField,
    value: unknown,
): FieldError | null {
    const text = String(value);
    const validation = fieldValidation(field);
    if (
        validation.minLength != null &&
        text.length < validation.minLength
    ) {
        return fieldError(
            field,
            validation.message ?? field.label + ' is too short.',
        );
    }
    if (
        validation.maxLength != null &&
        text.length > validation.maxLength
    ) {
        return fieldError(
            field,
            validation.message ?? field.label + ' is too long.',
        );
    }
    if (field.inputType === 'number') {
        const numeric = Number(value);
        if (validation.min != null && numeric < validation.min) {
            return fieldError(
                field,
                validation.message ?? field.label + ' is too small.',
            );
        }
        if (validation.max != null && numeric > validation.max) {
            return fieldError(
                field,
                validation.message ?? field.label + ' is too large.',
            );
        }
    }
    if (validation.pattern && !matchesPattern(validation.pattern, text)) {
        return fieldError(
            field,
            validation.message ?? field.label + ' is invalid.',
        );
    }
    return null;
}

function matchesOptions(field: StudioField, value: unknown): boolean {
    if (field.options.length === 0) {
        return true;
    }
    if (field.inputType === 'checkbox') {
        return checkboxValuesAllowed(field, value);
    }
    return optionValueAllowed(field, String(value));
}

function checkboxValuesAllowed(field: StudioField, value: unknown): boolean {
    if (!Array.isArray(value)) {
        return false;
    }
    for (const item of value) {
        if (!optionValueAllowed(field, String(item))) {
            return false;
        }
    }
    return true;
}

function optionValueAllowed(field: StudioField, value: string): boolean {
    for (const option of field.options) {
        if (option.value === value) {
            return true;
        }
    }
    return false;
}

function matchesPattern(pattern: string, text: string): boolean {
    try {
        return new RegExp(pattern).test(text);
    } catch {
        return false;
    }
}

function isEmpty(value: unknown): boolean {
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

function isFiniteNumber(value: unknown): boolean {
    if (typeof value === 'number') {
        return Number.isFinite(value);
    }
    if (typeof value === 'string' && value.trim() !== '') {
        return Number.isFinite(Number(value));
    }
    return false;
}

function fieldValidation(field: StudioField): FieldValidation {
    return field.uiHints?.validation ?? {};
}

function fieldError(field: StudioField, fallback: string): FieldError {
    return {
        fieldKey: field.fieldKey,
        message: fieldValidation(field).message ?? fallback,
    };
}

export { validateAnswers };
