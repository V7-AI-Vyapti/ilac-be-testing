import {
    normalizeStudioFields,
    type AnswerRow,
    type FormStatus,
    type ProgressRow,
    type StepStatus,
    type StudioForm,
    type StudioGroup,
    type StudioRule,
} from '@vyapti/form-studio';
import {
    readJsonArray,
    readNullableString,
    readNumber,
    readString,
    readValue,
} from './read-record.util';

function mapFormRecord(row: unknown): StudioForm {
    return {
        formKey: readString(row, 'form_key'),
        title: readString(row, 'title'),
        description: readNullableString(row, 'description'),
        status: readString(row, 'status') as FormStatus,
        version: readNumber(row, 'version'),
        fields: normalizeStudioFields(readJsonArray(row, 'fields')),
        groups: readJsonArray(row, 'groups') as StudioGroup[],
        rules: readJsonArray(row, 'rules') as StudioRule[],
        updatedBy: readNullableString(row, 'updated_by'),
        updatedAt: readString(row, 'updated_at'),
    };
}

function mapAnswerRecord(row: unknown): AnswerRow {
    return {
        userId: readString(row, 'user_id'),
        formKey: readString(row, 'form_key'),
        fieldKey: readString(row, 'field_key'),
        value: readValue(row, 'value'),
        answeredAt: readNullableString(row, 'answered_at'),
    };
}

function mapProgressRecord(row: unknown): ProgressRow {
    return {
        userId: readString(row, 'user_id'),
        formKey: readString(row, 'form_key'),
        status: readString(row, 'status') as StepStatus,
        startedAt: readNullableString(row, 'started_at'),
        completedAt: readNullableString(row, 'completed_at'),
    };
}

export { mapAnswerRecord, mapFormRecord, mapProgressRecord };
