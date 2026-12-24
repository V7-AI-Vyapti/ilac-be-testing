import { Inject, Injectable } from '@nestjs/common';
import {
    FORM_STATUS,
    STUDIO_ERROR_CODES,
    STUDIO_MESSAGES,
} from '../form-studio.constants.js';
import { STUDIO_PERSISTENCE_ADAPTER } from '../form-studio.tokens.js';
import type { FormStudioPersistenceAdapter } from '../types/persistence.types.js';
import type { StudioField, StudioForm, StudioRule } from '../types/studio.types.js';
import { throwStudioError } from '../utils/throw-studio-error.util.js';

@Injectable()
class StudioStore {
    constructor(
        @Inject(STUDIO_PERSISTENCE_ADAPTER)
        private readonly persistence: FormStudioPersistenceAdapter,
    ) {}

    async fetchFormOrThrow(formKey: string): Promise<StudioForm> {
        const form = await this.persistence.findForm({ formKey });
        if (!form) {
            throwStudioError({
                status: 'not_found',
                code: STUDIO_ERROR_CODES.NOT_FOUND,
                message: STUDIO_MESSAGES.FORM_NOT_FOUND,
            });
        }
        return form;
    }

    async fetchWritableFormOrThrow(formKey: string): Promise<StudioForm> {
        const form = await this.fetchFormOrThrow(formKey);
        if (form.status === FORM_STATUS.ARCHIVED) {
            throwStudioError({
                status: 'bad_request',
                code: STUDIO_ERROR_CODES.FORM_ARCHIVED,
                message: STUDIO_MESSAGES.FORM_ARCHIVED_LOCKED,
            });
        }
        return form;
    }

    async fetchPublishedOrThrow(formKey: string): Promise<StudioForm> {
        const form = await this.fetchFormOrThrow(formKey);
        if (form.status !== FORM_STATUS.PUBLISHED) {
            throwStudioError({
                status: 'not_found',
                code: STUDIO_ERROR_CODES.NOT_PUBLISHED,
                message: STUDIO_MESSAGES.NOT_PUBLISHED,
            });
        }
        return form;
    }

    findField(form: StudioForm, fieldKey: string): StudioField | null {
        for (const field of form.fields) {
            if (field.fieldKey === fieldKey) {
                return field;
            }
        }
        return null;
    }

    fetchFieldOrThrow(form: StudioForm, fieldKey: string): StudioField {
        const field = this.findField(form, fieldKey);
        if (!field || !field.active) {
            throwStudioError({
                status: 'not_found',
                code: STUDIO_ERROR_CODES.NOT_FOUND,
                message: STUDIO_MESSAGES.FIELD_NOT_FOUND,
            });
        }
        return field;
    }

    assertRuleFieldsExist(form: StudioForm, rules: StudioRule[]): void {
        for (const rule of rules) {
            this.assertFieldKeyOnForm(form, rule.whenFieldKey);
            this.assertFieldKeyOnForm(form, rule.targetFieldKey);
        }
    }

    assertGroupFieldsExist(form: StudioForm, fieldKeys: string[]): void {
        for (const fieldKey of fieldKeys) {
            this.assertFieldKeyOnForm(form, fieldKey);
        }
    }

    private assertFieldKeyOnForm(form: StudioForm, fieldKey: string): void {
        if (!this.findField(form, fieldKey)) {
            throwStudioError({
                status: 'bad_request',
                code: STUDIO_ERROR_CODES.RULE_TARGET_MISSING,
                message: STUDIO_MESSAGES.RULE_TARGET_MISSING,
            });
        }
    }
}

export { StudioStore };
