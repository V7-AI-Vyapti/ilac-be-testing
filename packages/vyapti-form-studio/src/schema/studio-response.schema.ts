import { z } from 'zod';
import {
    FORM_STATUS,
    INPUT_TYPES,
    RULE_ACTIONS,
    RULE_OPERATORS,
    STEP_STATUS,
} from '../form-studio.constants.js';
import {
    FieldOptionSchema,
    GroupSchema,
    UiHintsSchema,
} from './studio.schema.js';

const StudioFieldResponseSchema = z.object({
    fieldKey: z.string(),
    label: z.string(),
    inputType: z.enum(INPUT_TYPES),
    required: z.boolean(),
    help: z.string().nullable(),
    placeholder: z.string().nullable(),
    options: z.array(FieldOptionSchema),
    uiHints: UiHintsSchema,
    sortOrder: z.number().int(),
    active: z.boolean(),
});

const StudioRuleResponseSchema = z.object({
    id: z.string(),
    title: z.string().nullable(),
    whenFieldKey: z.string(),
    operator: z.enum(RULE_OPERATORS),
    whenValue: z.union([z.string(), z.array(z.string()), z.null()]),
    action: z.enum(RULE_ACTIONS),
    targetFieldKey: z.string(),
    sortOrder: z.number().int(),
});

const FormResponseSchema = z.object({
    formKey: z.string(),
    title: z.string(),
    description: z.string().nullable(),
    status: z.enum([FORM_STATUS.DRAFT, FORM_STATUS.PUBLISHED, FORM_STATUS.ARCHIVED]),
    version: z.number().int(),
    fields: z.array(StudioFieldResponseSchema),
    groups: z.array(GroupSchema),
    rules: z.array(StudioRuleResponseSchema),
    updatedAt: z.string(),
});

const FormListItemSchema = z.object({
    formKey: z.string(),
    title: z.string(),
    status: z.enum([FORM_STATUS.DRAFT, FORM_STATUS.PUBLISHED, FORM_STATUS.ARCHIVED]),
    version: z.number().int(),
    fieldCount: z.number().int().nonnegative(),
});

const RuntimeFieldResponseSchema = z.object({
    fieldKey: z.string(),
    label: z.string(),
    inputType: z.enum(INPUT_TYPES),
    help: z.string().nullable(),
    placeholder: z.string().nullable(),
    options: z.array(FieldOptionSchema),
    uiHints: UiHintsSchema,
    sortOrder: z.number().int(),
    response: z
        .object({
            value: z.unknown(),
            answeredAt: z.string().nullable(),
        })
        .nullable(),
    visible: z.boolean(),
    required: z.boolean(),
});

const RuntimeFormResponseSchema = z.object({
    formKey: z.string(),
    title: z.string(),
    description: z.string().nullable(),
    version: z.number().int(),
    fields: z.array(RuntimeFieldResponseSchema),
    groups: z.array(GroupSchema),
    rules: z.array(StudioRuleResponseSchema),
    stepStatus: z.enum([
        STEP_STATUS.PENDING,
        STEP_STATUS.IN_PROGRESS,
        STEP_STATUS.COMPLETED,
    ]),
});

type FormResponse = z.infer<typeof FormResponseSchema>;
type FormListItem = z.infer<typeof FormListItemSchema>;
type RuntimeFormResponse = z.infer<typeof RuntimeFormResponseSchema>;

export {
    FormListItemSchema,
    FormResponseSchema,
    RuntimeFormResponseSchema,
};
export type { FormListItem, FormResponse, RuntimeFormResponse };
