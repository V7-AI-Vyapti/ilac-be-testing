import type {
    AnswerMap,
    FieldState,
    RuleEvaluation,
    StudioField,
    StudioRule,
} from '../types/studio.types.js';

function evaluateRules(args: {
    fields: StudioField[];
    rules: StudioRule[];
    answers: AnswerMap;
}): RuleEvaluation {
    const fields = activeFields(args.fields);
    const state = startFieldState(fields, args.rules);
    const orderedRules = sortRules(args.rules);

    for (const rule of orderedRules) {
        if (!matchesRule(rule, args.answers)) {
            continue;
        }
        applyRule(state, rule);
    }

    hideRequiredOnInvisibleFields(state);
    return { fields: state };
}

function activeFields(fields: StudioField[]): StudioField[] {
    const active: StudioField[] = [];
    for (const field of fields) {
        if (field.active) {
            active.push(field);
        }
    }
    return active;
}

function startFieldState(
    fields: StudioField[],
    rules: StudioRule[],
): Record<string, FieldState> {
    const shownByRule = showTargets(rules);
    const state: Record<string, FieldState> = {};
    for (const field of fields) {
        state[field.fieldKey] = {
            visible: !shownByRule.has(field.fieldKey),
            required: field.required,
        };
    }
    return state;
}

function showTargets(rules: StudioRule[]): Set<string> {
    const keys = new Set<string>();
    for (const rule of rules) {
        if (rule.action === 'show') {
            keys.add(rule.targetFieldKey);
        }
    }
    return keys;
}

function sortRules(rules: StudioRule[]): StudioRule[] {
    const copy = rules.slice();
    copy.sort(compareRuleOrder);
    return copy;
}

function compareRuleOrder(left: StudioRule, right: StudioRule): number {
    return left.sortOrder - right.sortOrder;
}

function matchesRule(rule: StudioRule, answers: AnswerMap): boolean {
    const value = answers[rule.whenFieldKey];
    if (rule.operator === 'empty') {
        return isEmpty(value);
    }
    if (rule.operator === 'not_empty') {
        return !isEmpty(value);
    }
    if (rule.operator === 'equals') {
        return String(value ?? '') === String(rule.whenValue ?? '');
    }
    if (rule.operator === 'not_equals') {
        return String(value ?? '') !== String(rule.whenValue ?? '');
    }
    if (rule.operator === 'in') {
        return valueIsInList(value, rule.whenValue);
    }
    return false;
}

function valueIsInList(
    value: unknown,
    whenValue: string | string[] | null,
): boolean {
    if (!Array.isArray(whenValue)) {
        return false;
    }
    const current = String(value ?? '');
    for (const item of whenValue) {
        if (item === current) {
            return true;
        }
    }
    return false;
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

function applyRule(
    state: Record<string, FieldState>,
    rule: StudioRule,
): void {
    const target = state[rule.targetFieldKey];
    if (!target) {
        return;
    }
    if (rule.action === 'show') {
        target.visible = true;
    }
    if (rule.action === 'hide' || rule.action === 'skip') {
        target.visible = false;
    }
    if (rule.action === 'require') {
        target.required = true;
    }
    if (rule.action === 'optional') {
        target.required = false;
    }
}

function hideRequiredOnInvisibleFields(
    state: Record<string, FieldState>,
): void {
    for (const key of Object.keys(state)) {
        if (!state[key].visible) {
            state[key].required = false;
        }
    }
}

export { evaluateRules };
