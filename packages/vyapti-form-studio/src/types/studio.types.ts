import type {
    FORM_STATUS,
    INPUT_TYPES,
    RULE_ACTIONS,
    RULE_OPERATORS,
    STEP_STATUS,
} from '../form-studio.constants.js';

type FormStatus = (typeof FORM_STATUS)[keyof typeof FORM_STATUS];
type StepStatus = (typeof STEP_STATUS)[keyof typeof STEP_STATUS];
type InputType = (typeof INPUT_TYPES)[number];
type RuleAction = (typeof RULE_ACTIONS)[number];
type RuleOperator = (typeof RULE_OPERATORS)[number];
type SortOrder = 'ASC' | 'DESC';

type FieldOption = {
    value: string;
    label: string;
};

type FieldValidation = {
    min?: number;
    max?: number;
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    message?: string;
};

type JsonValue =
    | string
    | number
    | boolean
    | null
    | JsonValue[]
    | { [key: string]: JsonValue };

type UiHints = {
    validation?: FieldValidation;
    [key: string]: JsonValue | FieldValidation | undefined;
};

type StudioField = {
    fieldKey: string;
    label: string;
    inputType: InputType;
    required: boolean;
    help: string | null;
    placeholder: string | null;
    options: FieldOption[];
    uiHints: UiHints;
    sortOrder: number;
    active: boolean;
};

type StudioGroup = {
    id: string;
    name: string;
    fieldKeys: string[];
};

type StudioRule = {
    id: string;
    title: string | null;
    whenFieldKey: string;
    operator: RuleOperator;
    whenValue: string | string[] | null;
    action: RuleAction;
    targetFieldKey: string;
    sortOrder: number;
};

type StudioForm = {
    formKey: string;
    title: string;
    description: string | null;
    status: FormStatus;
    version: number;
    fields: StudioField[];
    groups: StudioGroup[];
    rules: StudioRule[];
    updatedBy: string | null;
    updatedAt: string;
};

type AnswerRow = {
    userId: string;
    formKey: string;
    fieldKey: string;
    value: unknown;
    answeredAt: string | null;
};

type ProgressRow = {
    userId: string;
    formKey: string;
    status: StepStatus;
    startedAt: string | null;
    completedAt: string | null;
};

type AnswerMap = Record<string, unknown>;

type FieldState = {
    visible: boolean;
    required: boolean;
};

type RuleEvaluation = {
    fields: Record<string, FieldState>;
};

type FieldError = {
    fieldKey: string;
    message: string;
};

type SessionUser = {
    id: string;
};

type StudioRequest = {
    user?: unknown;
};

export type {
    AnswerMap,
    AnswerRow,
    FieldError,
    FieldOption,
    FieldState,
    FieldValidation,
    FormStatus,
    InputType,
    JsonValue,
    ProgressRow,
    RuleAction,
    RuleEvaluation,
    RuleOperator,
    SessionUser,
    SortOrder,
    StepStatus,
    StudioField,
    StudioForm,
    StudioGroup,
    StudioRequest,
    StudioRule,
    UiHints,
};
