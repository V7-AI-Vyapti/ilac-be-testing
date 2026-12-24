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
    INTERNAL_SERVER_ERROR: 500,
} as const;

const ENGINE_TAGS = ['Rule Engine'];

const PACK_STATUS = {
    DRAFT: 'draft',
    ACTIVE: 'active',
    ARCHIVED: 'archived',
} as const;

const RULE_TYPES = {
    FACT_DERIVATION: 'FACT_DERIVATION',
    FLAG: 'FLAG',
    RECOMMENDATION: 'RECOMMENDATION',
} as const;

const EVENT_TYPES = {
    ADD_FACT: 'add-fact',
    ADD_FLAG: 'add-flag',
    ADD_RECOMMENDATION: 'add-recommendation',
} as const;

const APPROVAL_STATUS = {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected',
} as const;

const FACT_STATES = {
    ACTIVE: 'ACTIVE',
    REVIVED: 'REVIVED',
    SUPPRESSED: 'SUPPRESSED',
    RETRACTED: 'RETRACTED',
    INVALIDATED: 'INVALIDATED',
} as const;

const FACT_SOURCE_TYPES = {
    INPUT: 'INPUT',
    DERIVED: 'DERIVED',
} as const;

const RUN_STATUS = {
    QUEUED: 'queued',
    RUNNING: 'running',
    COMPLETED: 'completed',
    FAILED: 'failed',
} as const;

const RUN_TRIGGERS = [
    'step_submit',
    'scope_complete',
    'manual',
    'playground',
] as const;

const RECOMMENDATION_STATUS = {
    ACTIVE: 'active',
    SUPPRESSED: 'suppressed',
    CAPPED: 'capped',
} as const;

const FLAG_SEVERITIES = ['info', 'warning', 'critical'] as const;

const RULE_OPERATORS = [
    'equal',
    'notEqual',
    'in',
    'notIn',
    'contains',
    'doesNotContain',
    'lessThan',
    'lessThanInclusive',
    'greaterThan',
    'greaterThanInclusive',
    'startsWith',
    'endsWith',
    'matchesRegex',
    'empty',
    'notEmpty',
] as const;

const TRACE_PHASES = {
    PREPARE: 'prepare',
    FILTER: 'filter',
    DERIVE: 'derive',
    FLAG: 'flag',
    RECOMMEND: 'recommend',
    RANK: 'rank',
    PERSIST: 'persist',
} as const;

const TRACE_EVENT_TYPES = {
    FACTS_PREPARED: 'FACTS_PREPARED',
    RULES_FILTERED: 'RULES_FILTERED',
    FACT_SEEDED: 'FACT_SEEDED',
    RULE_MATCHED: 'RULE_MATCHED',
    RULE_SKIPPED: 'RULE_SKIPPED',
    FACT_DERIVED: 'FACT_DERIVED',
    FACT_DUPLICATE: 'FACT_DUPLICATE',
    FACT_SUPPRESSED: 'FACT_SUPPRESSED',
    FACT_RETRACTED: 'FACT_RETRACTED',
    FACT_INVALIDATED: 'FACT_INVALIDATED',
    FACT_REVIVED: 'FACT_REVIVED',
    FIXPOINT: 'FIXPOINT',
    FLAG_ADDED: 'FLAG_ADDED',
    RECOMMENDATION_ADDED: 'RECOMMENDATION_ADDED',
    RECOMMENDATION_DEDUPED: 'RECOMMENDATION_DEDUPED',
    RECOMMENDATION_SUPPRESSED: 'RECOMMENDATION_SUPPRESSED',
    RECOMMENDATION_CAPPED: 'RECOMMENDATION_CAPPED',
    RANK_ASSIGNED: 'RANK_ASSIGNED',
    RUN_COMPLETED: 'RUN_COMPLETED',
} as const;

const ENGINE_ERROR_CODES = {
    BAD_REQUEST: 'BAD_REQUEST',
    PACK_NOT_FOUND: 'PACK_NOT_FOUND',
    RULE_NOT_FOUND: 'RULE_NOT_FOUND',
    RUN_NOT_FOUND: 'RUN_NOT_FOUND',
    TRACE_NOT_FOUND: 'TRACE_NOT_FOUND',
    RULE_NAME_EXISTS: 'RULE_NAME_EXISTS',
    PACK_CODE_EXISTS: 'PACK_CODE_EXISTS',
    PACK_ARCHIVED: 'PACK_ARCHIVED',
    RULE_PACK_INVALID: 'RULE_PACK_INVALID',
    SCENARIO_FAILED: 'SCENARIO_FAILED',
    HORN_DISJUNCTIVE_CONDITIONS: 'HORN_DISJUNCTIVE_CONDITIONS',
    HORN_NOT_SINGLE_CONCLUSION: 'HORN_NOT_SINGLE_CONCLUSION',
    TRACE_VERIFY_FAILED: 'TRACE_VERIFY_FAILED',
    INFERENCE_MAX_PASSES: 'INFERENCE_MAX_PASSES',
    FACTS_REQUIRED: 'FACTS_REQUIRED',
    PACK_NOT_ACTIVE: 'PACK_NOT_ACTIVE',
} as const;

const ENGINE_MESSAGES = {
    UNAUTHORIZED: 'Authentication required',
    ACCESS_DENIED: 'Resource not found',
    PACKS_FETCHED: 'Packs fetched',
    PACK_FETCHED: 'Pack fetched',
    PACK_CREATED: 'Pack created',
    PACK_UPDATED: 'Pack updated',
    PACK_PUBLISHED: 'Pack published',
    PACK_ARCHIVED: 'Pack archived',
    PACK_VALIDATED: 'Pack validated',
    PACK_FIXED: 'Pack auto-fixes applied',
    FACTS_SAVED: 'Fact catalog saved',
    FACTS_SYNCED: 'Fact catalog synced',
    RULES_FETCHED: 'Rules fetched',
    RULE_FETCHED: 'Rule fetched',
    RULE_CREATED: 'Rule created',
    RULE_UPDATED: 'Rule updated',
    RULE_REMOVED: 'Rule removed',
    SCENARIOS_FETCHED: 'Scenarios fetched',
    SCENARIOS_SAVED: 'Scenarios saved',
    SCENARIOS_RAN: 'Scenarios ran',
    PLAYGROUND_RAN: 'Playground run completed',
    RUNS_FETCHED: 'Runs fetched',
    RUN_FETCHED: 'Run fetched',
    RUN_COMPLETED: 'Rule run completed',
    RECOMMENDATIONS_FETCHED: 'Recommendations fetched',
    TRACE_FETCHED: 'Trace fetched',
    FACT_EXPLAINED: 'Fact explained',
    RECOMMENDATION_EXPLAINED: 'Recommendation explained',
    RUN_VERIFIED: 'Run verified',
    PACK_NOT_FOUND: 'Pack not found',
    RULE_NOT_FOUND: 'Rule not found',
    RUN_NOT_FOUND: 'Run not found',
    TRACE_NOT_FOUND: 'Trace not found',
    PACK_CODE_EXISTS: 'Pack code already exists',
    RULE_NAME_EXISTS: 'Rule name already exists in this pack',
    PACK_ARCHIVED_LOCKED: 'Archived packs cannot be edited',
    PACK_NOT_ACTIVE: 'Pack is not active',
    RULE_PACK_INVALID: 'Rule pack failed verification',
    SCENARIO_FAILED: 'A required scenario failed',
    HORN_DISJUNCTIVE_CONDITIONS:
        'Horn clause requires pure conjunction in conditions (no any). Split OR into multiple rules.',
    HORN_NOT_SINGLE_CONCLUSION:
        'Derivation rule must fire exactly one add-fact conclusion',
    TRACE_VERIFY_FAILED: 'Run output did not match expected result',
    INFERENCE_MAX_PASSES: 'Inference did not reach a fixpoint',
    FACTS_REQUIRED: 'Facts are required when the host does not load them',
    VALUE_REQUIRED: 'A required value is missing or invalid',
} as const;

const ENGINE_DEFAULTS = {
    PRIORITY: 100,
    MAX_PASSES: 50,
    MAX_RECOMMENDATIONS: 10,
    SALIENCE_BASE: 1000,
    PAGE: 1,
    LIMIT: 20,
    MAX_LIMIT: 100,
} as const;

const ENGINE_LIMITS = {
    KEY: 80,
    NAME: 220,
    TITLE: 200,
    FACT: 160,
    CODE: 120,
} as const;

export {
    API_METHOD_TYPES,
    APPROVAL_STATUS,
    ENGINE_DEFAULTS,
    ENGINE_ERROR_CODES,
    ENGINE_LIMITS,
    ENGINE_MESSAGES,
    ENGINE_TAGS,
    EVENT_TYPES,
    FACT_SOURCE_TYPES,
    FACT_STATES,
    FLAG_SEVERITIES,
    HTTP_STATUS_CODES,
    PACK_STATUS,
    RECOMMENDATION_STATUS,
    RULE_OPERATORS,
    RULE_TYPES,
    RUN_STATUS,
    RUN_TRIGGERS,
    TRACE_EVENT_TYPES,
    TRACE_PHASES,
};
