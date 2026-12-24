import { ILike } from 'typeorm';
import type {
    AnswerRow,
    FormListArgs,
    FormStudioPersistenceAdapter,
    PageResult,
    ProgressRow,
    StudioForm,
} from '@vyapti/form-studio';
import { FormStudioAnswer } from '../entities/form-studio-answer.entity';
import { FormStudioDefinition } from '../entities/form-studio-definition.entity';
import { FormStudioProgress } from '../entities/form-studio-progress.entity';
import {
    FormStudioAnswerWriteSchema,
    FormStudioDefinitionWriteSchema,
    FormStudioProgressWriteSchema,
} from '../schema/form-studio-write.schema';
import {
    mapAnswerRecord,
    mapFormRecord,
    mapProgressRecord,
} from '../utils/map-studio-record.util';
import { readPrimaryKey } from '../utils/read-record.util';

const FORM_SORT_COLUMNS = {
    formKey: 'form_key',
    title: 'title',
    status: 'status',
    version: 'version',
} as const;

class GeneratedFormStudioPersistenceAdapter
    implements FormStudioPersistenceAdapter
{
    async listForms(args: FormListArgs): Promise<PageResult<StudioForm>> {
        const where = listWhere(args);
        const [rows, total] = await Promise.all([
            FormStudioDefinition.filter(where, {
                skip: args.skip,
                take: args.take,
                order: {
                    [FORM_SORT_COLUMNS[args.sortBy]]: args.sortOrder,
                },
            }),
            FormStudioDefinition.countOf(where),
        ]);
        return { rows: mapForms(rows), total };
    }

    async findForm(args: { formKey: string }): Promise<StudioForm | null> {
        const row = await FormStudioDefinition.one({ form_key: args.formKey });
        if (!row) {
            return null;
        }
        return mapFormRecord(row);
    }

    async createForm(args: { form: StudioForm }): Promise<StudioForm> {
        const payload = FormStudioDefinitionWriteSchema.parse(toFormRow(args.form));
        await FormStudioDefinition.createOne(payload);
        const created = await this.findForm({ formKey: args.form.formKey });
        if (!created) {
            throw new Error('Form was not created');
        }
        return created;
    }

    async saveForm(args: { form: StudioForm }): Promise<StudioForm> {
        const existing = await FormStudioDefinition.one({
            form_key: args.form.formKey,
        });
        if (!existing) {
            throw new Error('Form was not found');
        }
        const payload = FormStudioDefinitionWriteSchema.parse(toFormRow(args.form));
        await FormStudioDefinition.updateByPk(
            readPrimaryKey(existing, 'form_studio_definition_id'),
            payload,
        );
        const saved = await this.findForm({ formKey: args.form.formKey });
        if (!saved) {
            throw new Error('Form was not saved');
        }
        return saved;
    }

    async listAnswers(args: {
        userId: string;
        formKey: string;
    }): Promise<AnswerRow[]> {
        const rows = await FormStudioAnswer.filter({
            user_id: args.userId,
            form_key: args.formKey,
        });
        return mapAnswers(rows);
    }

    async saveAnswer(args: { row: AnswerRow }): Promise<AnswerRow> {
        const payload = FormStudioAnswerWriteSchema.parse({
            user_id: args.row.userId,
            form_key: args.row.formKey,
            field_key: args.row.fieldKey,
            value: args.row.value,
            answered_at: args.row.answeredAt,
        });
        const existing = await FormStudioAnswer.one({
            user_id: args.row.userId,
            form_key: args.row.formKey,
            field_key: args.row.fieldKey,
        });
        if (existing) {
            await FormStudioAnswer.updateByPk(
                readPrimaryKey(existing, 'form_studio_answer_id'),
                payload,
            );
        } else {
            await FormStudioAnswer.createOne(payload);
        }
        return args.row;
    }

    async findProgress(args: {
        userId: string;
        formKey: string;
    }): Promise<ProgressRow | null> {
        const row = await FormStudioProgress.one({
            user_id: args.userId,
            form_key: args.formKey,
        });
        if (!row) {
            return null;
        }
        return mapProgressRecord(row);
    }

    async saveProgress(args: { row: ProgressRow }): Promise<ProgressRow> {
        const payload = FormStudioProgressWriteSchema.parse({
            user_id: args.row.userId,
            form_key: args.row.formKey,
            status: args.row.status,
            started_at: args.row.startedAt,
            completed_at: args.row.completedAt,
        });
        const existing = await FormStudioProgress.one({
            user_id: args.row.userId,
            form_key: args.row.formKey,
        });
        if (existing) {
            await FormStudioProgress.updateByPk(
                readPrimaryKey(existing, 'form_studio_progress_id'),
                payload,
            );
        } else {
            await FormStudioProgress.createOne(payload);
        }
        return args.row;
    }
}

function toFormRow(form: StudioForm) {
    return {
        form_key: form.formKey,
        title: form.title,
        description: form.description,
        status: form.status,
        version: form.version,
        fields: form.fields,
        groups: form.groups,
        rules: form.rules,
        updated_by: form.updatedBy,
        updated_at: form.updatedAt,
    };
}

function listWhere(
    args: FormListArgs,
): Record<string, unknown> | Array<Record<string, unknown>> {
    const statusWhere = args.status ? { status: args.status } : {};
    if (!args.search) {
        return statusWhere;
    }
    return [
        { ...statusWhere, form_key: ILike(`%${args.search}%`) },
        { ...statusWhere, title: ILike(`%${args.search}%`) },
    ];
}

function mapForms(rows: unknown[]): StudioForm[] {
    const mapped: StudioForm[] = [];
    for (const row of rows) {
        mapped.push(mapFormRecord(row));
    }
    return mapped;
}

function mapAnswers(rows: unknown[]): AnswerRow[] {
    const mapped: AnswerRow[] = [];
    for (const row of rows) {
        mapped.push(mapAnswerRecord(row));
    }
    return mapped;
}

function createGeneratedFormStudioPersistenceAdapter(): FormStudioPersistenceAdapter {
    return new GeneratedFormStudioPersistenceAdapter();
}

export {
    GeneratedFormStudioPersistenceAdapter,
    createGeneratedFormStudioPersistenceAdapter,
};
