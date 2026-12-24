import { Inject, Injectable } from '@nestjs/common';
import {
    STEP_STATUS,
    STUDIO_ERROR_CODES,
    STUDIO_MESSAGES,
} from '../form-studio.constants.js';
import { STUDIO_PERSISTENCE_ADAPTER } from '../form-studio.tokens.js';
import { answersFromRows } from '../engine/answers-from-rows.js';
import { evaluateRules } from '../engine/evaluate-rules.js';
import { validateAnswers } from '../engine/validate-answers.js';
import type {
    SaveAnswersRequestDto,
    SubmitFormRequestDto,
} from '../schema/studio.schema.js';
import type { FormStudioPersistenceAdapter } from '../types/persistence.types.js';
import type { ProgressRow, StudioForm } from '../types/studio.types.js';
import { assertKey, nowIso } from '../utils/assert-key.util.js';
import { throwStudioError } from '../utils/throw-studio-error.util.js';
import { StudioStore } from './studio-store.service.js';

@Injectable()
class RuntimeService {
    constructor(
        @Inject(STUDIO_PERSISTENCE_ADAPTER)
        private readonly persistence: FormStudioPersistenceAdapter,
        private readonly store: StudioStore,
    ) {}

    async fetchForm(args: { formKey: string; userId: string }) {
        const form = await this.store.fetchPublishedOrThrow(assertKey(args.formKey));
        const answers = await this.persistence.listAnswers({
            userId: args.userId,
            formKey: form.formKey,
        });
        const progress = await this.persistence.findProgress({
            userId: args.userId,
            formKey: form.formKey,
        });
        const evaluation = evaluateRules({
            fields: form.fields,
            rules: form.rules,
            answers: answersFromRows(answers),
        });
        return { form, answers, progress, evaluation };
    }

    async saveAnswers(args: {
        formKey: string;
        userId: string;
        payload: SaveAnswersRequestDto;
    }) {
        const form = await this.store.fetchPublishedOrThrow(assertKey(args.formKey));
        await this.writeAnswers({
            form,
            userId: args.userId,
            items: args.payload.answers,
        });
        const answers = await this.persistence.listAnswers({
            userId: args.userId,
            formKey: form.formKey,
        });
        const evaluation = evaluateRules({
            fields: form.fields,
            rules: form.rules,
            answers: answersFromRows(answers),
        });
        const errors = validateAnswers({
            fields: form.fields,
            answers: answersFromRows(answers),
            evaluation,
        });
        if (args.payload.strict && errors.length > 0) {
            throwValidation(errors);
        }
        const progress = await this.markInProgress({
            userId: args.userId,
            formKey: form.formKey,
        });
        return {
            savedCount: args.payload.answers.length,
            stepStatus: progress.status,
            warnings: errors,
        };
    }

    async submit(args: {
        formKey: string;
        userId: string;
        payload: SubmitFormRequestDto;
    }) {
        const form = await this.store.fetchPublishedOrThrow(assertKey(args.formKey));
        if (args.payload.answers) {
            await this.writeAnswers({
                form,
                userId: args.userId,
                items: args.payload.answers,
            });
        }
        const answers = await this.persistence.listAnswers({
            userId: args.userId,
            formKey: form.formKey,
        });
        const answerMap = answersFromRows(answers);
        const evaluation = evaluateRules({
            fields: form.fields,
            rules: form.rules,
            answers: answerMap,
        });
        const errors = validateAnswers({
            fields: form.fields,
            answers: answerMap,
            evaluation,
        });
        if (errors.length > 0) {
            throwValidation(errors);
        }
        const progress = await this.markCompleted({
            userId: args.userId,
            formKey: form.formKey,
        });
        return {
            formKey: form.formKey,
            status: progress.status,
            completedAt: progress.completedAt,
        };
    }

    private async writeAnswers(args: {
        form: StudioForm;
        userId: string;
        items: Array<{ fieldKey: string; value: unknown }>;
    }): Promise<void> {
        for (const item of args.items) {
            this.store.fetchFieldOrThrow(args.form, item.fieldKey);
            await this.persistence.saveAnswer({
                row: {
                    userId: args.userId,
                    formKey: args.form.formKey,
                    fieldKey: item.fieldKey,
                    value: emptyToNull(item.value),
                    answeredAt: item.value == null || item.value === '' ? null : nowIso(),
                },
            });
        }
    }

    private async ensureProgress(args: {
        userId: string;
        formKey: string;
        markStarted: boolean;
    }): Promise<ProgressRow> {
        const existing = await this.persistence.findProgress({
            userId: args.userId,
            formKey: args.formKey,
        });
        if (existing) {
            return existing;
        }
        return this.persistence.saveProgress({
            row: {
                userId: args.userId,
                formKey: args.formKey,
                status: args.markStarted
                    ? STEP_STATUS.IN_PROGRESS
                    : STEP_STATUS.PENDING,
                startedAt: args.markStarted ? nowIso() : null,
                completedAt: null,
            },
        });
    }

    private async markInProgress(args: {
        userId: string;
        formKey: string;
    }): Promise<ProgressRow> {
        const current = await this.ensureProgress({
            userId: args.userId,
            formKey: args.formKey,
            markStarted: true,
        });
        if (current.status === STEP_STATUS.COMPLETED) {
            return current;
        }
        return this.persistence.saveProgress({
            row: {
                userId: args.userId,
                formKey: args.formKey,
                status: STEP_STATUS.IN_PROGRESS,
                startedAt: current.startedAt ?? nowIso(),
                completedAt: null,
            },
        });
    }

    private async markCompleted(args: {
        userId: string;
        formKey: string;
    }): Promise<ProgressRow> {
        const current = await this.ensureProgress({
            userId: args.userId,
            formKey: args.formKey,
            markStarted: true,
        });
        return this.persistence.saveProgress({
            row: {
                userId: args.userId,
                formKey: args.formKey,
                status: STEP_STATUS.COMPLETED,
                startedAt: current.startedAt ?? nowIso(),
                completedAt: nowIso(),
            },
        });
    }
}

function emptyToNull(value: unknown): unknown {
    if (value === '') {
        return null;
    }
    return value;
}

function throwValidation(errors: Array<{ fieldKey: string; message: string }>): never {
    throwStudioError({
        status: 'bad_request',
        code: STUDIO_ERROR_CODES.FORM_VALIDATION_FAILED,
        message: STUDIO_MESSAGES.FORM_VALIDATION_FAILED,
        details: errors,
    });
}

export { RuntimeService };
