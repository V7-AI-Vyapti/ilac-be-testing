const STUDIO_ROUTE_PATHS = {
    FORMS: 'forms',
    FORM_BY_KEY: 'forms/:formKey',
    FORM_PUBLISH: 'forms/:formKey/publish',
    FORM_ARCHIVE: 'forms/:formKey/archive',
    FIELDS: 'forms/:formKey/fields',
    FIELD_ORDER: 'forms/:formKey/fields/order',
    FIELD_REMOVE: 'forms/:formKey/fields/:fieldKey/remove',
    GROUPS: 'forms/:formKey/groups',
    RULES: 'forms/:formKey/rules',
    RULE_REMOVE: 'forms/:formKey/rules/:ruleId/remove',
    RUNTIME_FORM: 'runtime/forms/:formKey',
    RUNTIME_ANSWERS: 'runtime/forms/:formKey/answers',
    RUNTIME_SUBMIT: 'runtime/forms/:formKey/submit',
} as const;

export { STUDIO_ROUTE_PATHS };
