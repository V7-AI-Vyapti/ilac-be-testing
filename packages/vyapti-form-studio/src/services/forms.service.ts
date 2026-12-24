import { Inject, Injectable } from '@nestjs/common';
import {
    FORM_STATUS,
    STUDIO_ERROR_CODES,
    STUDIO_MESSAGES,
} from '../form-studio.constants.js';
import { STUDIO_PERSISTENCE_ADAPTER } from '../form-studio.tokens.js';
import type {
    CreateFormRequestDto,
    ListFormsQueryDto,
    ReorderFieldsRequestDto,
    ReplaceGroupsRequestDto,
    ReplaceRulesRequestDto,
    SaveFieldRequestDto,
    UpdateFormRequestDto,
} from '../schema/studio.schema.js';
import type { FormStudioPersistenceAdapter } from '../types/persistence.types.js';
import type {
    StudioField,
    StudioForm,
    StudioGroup,
    StudioRule,
} from '../types/studio.types.js';
import { assertKey, nowIso } from '../utils/assert-key.util.js';
import { throwStudioError } from '../utils/throw-studio-error.util.js';
import { StudioStore } from './studio-store.service.js';

@Injectable()
class FormsService {
    constructor(
        @Inject(STUDIO_PERSISTENCE_ADAPTER)
        private readonly persistence: FormStudioPersistenceAdapter,
        private readonly store: StudioStore,
    ) {}

    async list(query: ListFormsQueryDto) {
        return this.persistence.listForms({
            search: query.search?.trim() ? query.search.trim() : null,
            status: query.status ?? null,
            skip: (query.page - 1) * query.limit,
            take: query.limit,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
        });
    }

    async create(args: {
        payload: CreateFormRequestDto;
        actorUserId: string;
    }): Promise<StudioForm> {
        const formKey = assertKey(args.payload.formKey);
        const existing = await this.persistence.findForm({ formKey });
        if (existing) {
            throwStudioError({
                status: 'conflict',
                code: STUDIO_ERROR_CODES.DUPLICATE_KEY,
                message: STUDIO_MESSAGES.FORM_KEY_EXISTS,
            });
        }
        return this.persistence.createForm({
            form: emptyForm({
                formKey,
                title: args.payload.title.trim(),
                description: args.payload.description ?? null,
                actorUserId: args.actorUserId,
            }),
        });
    }

    async get(formKey: string): Promise<StudioForm> {
        return this.store.fetchFormOrThrow(assertKey(formKey));
    }

    async update(args: {
        formKey: string;
        payload: UpdateFormRequestDto;
        actorUserId: string;
    }): Promise<StudioForm> {
        const form = await this.store.fetchWritableFormOrThrow(assertKey(args.formKey));
        form.title = args.payload.title.trim();
        form.description = args.payload.description ?? null;
        return this.touchAndSave(form, args.actorUserId);
    }

    async publish(args: {
        formKey: string;
        actorUserId: string;
    }): Promise<StudioForm> {
        const form = await this.store.fetchWritableFormOrThrow(assertKey(args.formKey));
        if (!hasActiveField(form)) {
            throwStudioError({
                status: 'bad_request',
                code: STUDIO_ERROR_CODES.PUBLISH_REQUIRES_FIELD,
                message: STUDIO_MESSAGES.PUBLISH_REQUIRES_FIELD,
            });
        }
        this.store.assertRuleFieldsExist(form, form.rules);
        form.status = FORM_STATUS.PUBLISHED;
        form.version += 1;
        return this.touchAndSave(form, args.actorUserId);
    }

    async archive(args: {
        formKey: string;
        actorUserId: string;
    }): Promise<StudioForm> {
        const form = await this.store.fetchWritableFormOrThrow(assertKey(args.formKey));
        form.status = FORM_STATUS.ARCHIVED;
        return this.touchAndSave(form, args.actorUserId);
    }

    async saveField(args: {
        formKey: string;
        payload: SaveFieldRequestDto;
        actorUserId: string;
    }): Promise<StudioForm> {
        const form = await this.store.fetchWritableFormOrThrow(assertKey(args.formKey));
        const fieldKey = assertKey(args.payload.fieldKey);
        const existing = this.store.findField(form, fieldKey);
        const nextField = toField({
            payload: args.payload,
            existing,
            fallbackOrder: existing ? existing.sortOrder : form.fields.length + 1,
        });
        if (existing) {
            replaceField(form, nextField);
        } else {
            form.fields.push(nextField);
        }
        markDraft(form);
        return this.touchAndSave(form, args.actorUserId);
    }

    async removeField(args: {
        formKey: string;
        fieldKey: string;
        actorUserId: string;
    }): Promise<StudioForm> {
        const form = await this.store.fetchWritableFormOrThrow(assertKey(args.formKey));
        const field = this.store.fetchFieldOrThrow(form, assertKey(args.fieldKey));
        field.active = false;
        markDraft(form);
        return this.touchAndSave(form, args.actorUserId);
    }

    async reorderFields(args: {
        formKey: string;
        payload: ReorderFieldsRequestDto;
        actorUserId: string;
    }): Promise<StudioForm> {
        const form = await this.store.fetchWritableFormOrThrow(assertKey(args.formKey));
        applyFieldOrder(form, args.payload.fieldKeys);
        markDraft(form);
        return this.touchAndSave(form, args.actorUserId);
    }

    async replaceGroups(args: {
        formKey: string;
        payload: ReplaceGroupsRequestDto;
        actorUserId: string;
    }): Promise<StudioForm> {
        const form = await this.store.fetchWritableFormOrThrow(assertKey(args.formKey));
        const groups = toGroups(args.payload.groups);
        for (const group of groups) {
            this.store.assertGroupFieldsExist(form, group.fieldKeys);
        }
        form.groups = groups;
        markDraft(form);
        return this.touchAndSave(form, args.actorUserId);
    }

    async replaceRules(args: {
        formKey: string;
        payload: ReplaceRulesRequestDto;
        actorUserId: string;
    }): Promise<StudioForm> {
        const form = await this.store.fetchWritableFormOrThrow(assertKey(args.formKey));
        const rules = toRules(args.payload.rules);
        this.store.assertRuleFieldsExist(form, rules);
        form.rules = rules;
        markDraft(form);
        return this.touchAndSave(form, args.actorUserId);
    }

    async removeRule(args: {
        formKey: string;
        ruleId: string;
        actorUserId: string;
    }): Promise<StudioForm> {
        const form = await this.store.fetchWritableFormOrThrow(assertKey(args.formKey));
        const nextRules: StudioRule[] = [];
        for (const rule of form.rules) {
            if (rule.id !== args.ruleId) {
                nextRules.push(rule);
            }
        }
        if (nextRules.length === form.rules.length) {
            throwStudioError({
                status: 'not_found',
                code: STUDIO_ERROR_CODES.NOT_FOUND,
                message: STUDIO_MESSAGES.RULE_NOT_FOUND,
            });
        }
        form.rules = nextRules;
        markDraft(form);
        return this.touchAndSave(form, args.actorUserId);
    }

    private async touchAndSave(
        form: StudioForm,
        actorUserId: string,
    ): Promise<StudioForm> {
        form.updatedBy = actorUserId;
        form.updatedAt = nowIso();
        return this.persistence.saveForm({ form });
    }
}

function emptyForm(args: {
    formKey: string;
    title: string;
    description: string | null;
    actorUserId: string;
}): StudioForm {
    return {
        formKey: args.formKey,
        title: args.title,
        description: args.description,
        status: FORM_STATUS.DRAFT,
        version: 1,
        fields: [],
        groups: [],
        rules: [],
        updatedBy: args.actorUserId,
        updatedAt: nowIso(),
    };
}

function toField(args: {
    payload: SaveFieldRequestDto;
    existing: StudioField | null;
    fallbackOrder: number;
}): StudioField {
    const payload = args.payload;
    const existing = args.existing;
    return {
        fieldKey: assertKey(payload.fieldKey),
        label: payload.label.trim(),
        inputType: payload.inputType,
        required: payload.required ?? existing?.required ?? false,
        help: payload.help !== undefined ? payload.help : (existing?.help ?? null),
        placeholder: nextPlaceholder({
            payloadValue: payload.placeholder,
            existing: existing?.placeholder ?? null,
        }),
        options:
            payload.options ??
            existing?.options ??
            defaultOptions(payload.inputType),
        uiHints: payload.uiHints ?? existing?.uiHints ?? {},
        sortOrder: payload.sortOrder ?? args.fallbackOrder,
        active: true,
    };
}

function nextPlaceholder(args: {
    payloadValue: string | null | undefined;
    existing: string | null;
}): string | null {
    if (args.payloadValue === undefined) {
        return args.existing;
    }
    if (args.payloadValue == null || args.payloadValue === '') {
        return null;
    }
    return args.payloadValue;
}

function defaultOptions(inputType: StudioField['inputType']) {
    if (inputType === 'yes_no') {
        return [
            { value: 'yes', label: 'Yes' },
            { value: 'no', label: 'No' },
        ];
    }
    return [];
}

function replaceField(form: StudioForm, nextField: StudioField): void {
    for (let index = 0; index < form.fields.length; index += 1) {
        if (form.fields[index].fieldKey === nextField.fieldKey) {
            form.fields[index] = nextField;
            return;
        }
    }
}

function applyFieldOrder(form: StudioForm, fieldKeys: string[]): void {
    let order = 1;
    for (const fieldKey of fieldKeys) {
        const field = findFieldByKey(form, fieldKey);
        if (!field) {
            throwStudioError({
                status: 'not_found',
                code: STUDIO_ERROR_CODES.NOT_FOUND,
                message: STUDIO_MESSAGES.FIELD_NOT_FOUND,
            });
        }
        field.sortOrder = order;
        order += 1;
    }
    form.fields.sort(compareFieldOrder);
}

function findFieldByKey(form: StudioForm, fieldKey: string): StudioField | null {
    for (const field of form.fields) {
        if (field.fieldKey === fieldKey) {
            return field;
        }
    }
    return null;
}

function compareFieldOrder(left: StudioField, right: StudioField): number {
    return left.sortOrder - right.sortOrder;
}

function toGroups(
    groups: ReplaceGroupsRequestDto['groups'],
): StudioGroup[] {
    const next: StudioGroup[] = [];
    for (const group of groups) {
        next.push({
            id: group.id,
            name: group.name,
            fieldKeys: group.fieldKeys,
        });
    }
    return next;
}

function toRules(rules: ReplaceRulesRequestDto['rules']): StudioRule[] {
    const next: StudioRule[] = [];
    let order = 1;
    for (const rule of rules) {
        next.push({
            id: rule.id,
            title: rule.title ?? null,
            whenFieldKey: rule.whenFieldKey,
            operator: rule.operator,
            whenValue: rule.whenValue ?? null,
            action: rule.action,
            targetFieldKey: rule.targetFieldKey,
            sortOrder: rule.sortOrder ?? order,
        });
        order += 1;
    }
    return next;
}

function hasActiveField(form: StudioForm): boolean {
    for (const field of form.fields) {
        if (field.active) {
            return true;
        }
    }
    return false;
}

function markDraft(form: StudioForm): void {
    if (form.status === FORM_STATUS.PUBLISHED) {
        form.status = FORM_STATUS.DRAFT;
    }
}

export { FormsService };
