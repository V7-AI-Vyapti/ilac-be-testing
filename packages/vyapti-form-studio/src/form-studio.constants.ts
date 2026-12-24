const API_METHOD_TYPES = {
    GET: 'get',
    POST: 'post',
    PUT: 'put',
} as const;

const HTTP_STATUS_CODES = {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    NOT_FOUND: 404,
    CONFLICT: 409,
} as const;

const STUDIO_TAGS = ['Form Studio'];

const FORM_STATUS = {
    DRAFT: 'draft',
    PUBLISHED: 'published',
    ARCHIVED: 'archived',
} as const;

const STEP_STATUS = {
    PENDING: 'pending',
    IN_PROGRESS: 'in_progress',
    COMPLETED: 'completed',
} as const;

const INPUT_TYPES = [
    'text',
    'textarea',
    'number',
    'date',
    'yes_no',
    'dropdown',
    'checkbox',
] as const;

const RULE_ACTIONS = [
    'show',
    'hide',
    'require',
    'optional',
    'skip',
] as const;

const RULE_OPERATORS = [
    'equals',
    'not_equals',
    'empty',
    'not_empty',
    'in',
] as const;

const STUDIO_ERROR_CODES = {
    NOT_FOUND: 'NOT_FOUND',
    NOT_PUBLISHED: 'NOT_PUBLISHED',
    DUPLICATE_KEY: 'DUPLICATE_KEY',
    VALUE_REQUIRED: 'VALUE_REQUIRED',
    FORM_VALIDATION_FAILED: 'FORM_VALIDATION_FAILED',
    PUBLISH_REQUIRES_FIELD: 'PUBLISH_REQUIRES_FIELD',
    RULE_TARGET_MISSING: 'RULE_TARGET_MISSING',
    FORM_ARCHIVED: 'FORM_ARCHIVED',
} as const;

const STUDIO_MESSAGES = {
    UNAUTHORIZED: 'Authentication required',
    ACCESS_DENIED: 'Resource not found',
    FORMS_FETCHED: 'Forms fetched',
    FORM_FETCHED: 'Form fetched',
    FORM_CREATED: 'Form created',
    FORM_UPDATED: 'Form updated',
    FORM_PUBLISHED: 'Form published',
    FORM_ARCHIVED: 'Form archived',
    FIELD_SAVED: 'Field saved',
    FIELD_REMOVED: 'Field removed',
    FIELDS_REORDERED: 'Fields reordered',
    GROUPS_SAVED: 'Groups saved',
    RULES_SAVED: 'Rules saved',
    RULE_REMOVED: 'Rule removed',
    RUNTIME_FORM_FETCHED: 'Published form fetched',
    ANSWERS_SAVED: 'Answers saved',
    FORM_SUBMITTED: 'Form submitted',
    FORM_NOT_FOUND: 'Form not found',
    FIELD_NOT_FOUND: 'Field not found',
    RULE_NOT_FOUND: 'Rule not found',
    FORM_KEY_EXISTS: 'Form key already exists',
    FIELD_KEY_EXISTS: 'Field key already exists',
    VALUE_REQUIRED: 'A required value is missing or invalid',
    PUBLISH_REQUIRES_FIELD: 'Publish requires at least one active field',
    RULE_TARGET_MISSING: 'Rule refers to a field that is not on this form',
    FORM_VALIDATION_FAILED: 'Validation failed',
    NOT_PUBLISHED: 'Form is not published',
    FORM_ARCHIVED_LOCKED: 'Archived forms cannot be edited',
} as const;

const STUDIO_LIST_DEFAULTS = {
    PAGE: 1,
    LIMIT: 20,
    MAX_LIMIT: 100,
    SORT_BY: 'formKey',
    SORT_ORDER: 'ASC',
} as const;

const STUDIO_LIMITS = {
    KEY: 80,
    TITLE: 200,
    LABEL: 200,
    PLACEHOLDER: 200,
} as const;

export {
    API_METHOD_TYPES,
    FORM_STATUS,
    HTTP_STATUS_CODES,
    INPUT_TYPES,
    RULE_ACTIONS,
    RULE_OPERATORS,
    STEP_STATUS,
    STUDIO_ERROR_CODES,
    STUDIO_LIMITS,
    STUDIO_LIST_DEFAULTS,
    STUDIO_MESSAGES,
    STUDIO_TAGS,
};
