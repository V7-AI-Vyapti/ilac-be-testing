import { StudioFieldPersistSchema } from '@vyapti/form-studio';
import { z } from 'zod';

const FormStudioDefinitionWriteSchema = z.object({
    form_key: z.string().trim().min(1).max(80),
    title: z.string().trim().min(1).max(200),
    description: z.string().nullable(),
    status: z.string().trim().min(1).max(20),
    version: z.number().int().positive(),
    fields: z.array(StudioFieldPersistSchema),
    groups: z.array(z.unknown()),
    rules: z.array(z.unknown()),
    updated_by: z.string().nullable(),
    updated_at: z.string().trim().min(1).max(64),
});

const FormStudioAnswerWriteSchema = z.object({
    user_id: z.string().trim().min(1).max(64),
    form_key: z.string().trim().min(1).max(80),
    field_key: z.string().trim().min(1).max(80),
    value: z.unknown(),
    answered_at: z.string().nullable(),
});

const FormStudioProgressWriteSchema = z.object({
    user_id: z.string().trim().min(1).max(64),
    form_key: z.string().trim().min(1).max(80),
    status: z.string().trim().min(1).max(20),
    started_at: z.string().nullable(),
    completed_at: z.string().nullable(),
});

export {
    FormStudioAnswerWriteSchema,
    FormStudioDefinitionWriteSchema,
    FormStudioProgressWriteSchema,
};
