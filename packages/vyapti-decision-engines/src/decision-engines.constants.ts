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

const DECISION_ENGINE_TAGS = ['Decision Engines'];

const CONFIGURATION_KINDS = {
    CSP: 'csp',
    SEARCH: 'search',
} as const;

const RUN_STATUS = {
    PROPOSED: 'proposed',
    CONFIRMED: 'confirmed',
    REJECTED: 'rejected',
} as const;

const RUN_SOURCES = {
    DATASET: 'dataset',
    LIVE: 'live',
    POSTED: 'posted',
} as const;

const CONSTRAINT_KINDS = [
    'unavailable_owner',
    'capacity',
    'domain',
    'precedence',
] as const;

const DECISION_ENGINE_ERROR_CODES = {
    BAD_REQUEST: 'BAD_REQUEST',
    CONFIGURATION_NOT_FOUND: 'CONFIGURATION_NOT_FOUND',
    CONFIGURATION_CODE_EXISTS: 'CONFIGURATION_CODE_EXISTS',
    CONFIGURATION_DISABLED: 'CONFIGURATION_DISABLED',
    CONSTRAINT_NOT_FOUND: 'CONSTRAINT_NOT_FOUND',
    DATASET_NOT_FOUND: 'DATASET_NOT_FOUND',
    DATASET_CODE_EXISTS: 'DATASET_CODE_EXISTS',
    RUN_NOT_FOUND: 'RUN_NOT_FOUND',
    RUN_ALREADY_DECIDED: 'RUN_ALREADY_DECIDED',
    ENGINE_INFEASIBLE: 'ENGINE_INFEASIBLE',
    LIVE_INPUT_REQUIRED: 'LIVE_INPUT_REQUIRED',
    HEURISTIC_NOT_ADMISSIBLE: 'HEURISTIC_NOT_ADMISSIBLE',
    KIND_MISMATCH: 'KIND_MISMATCH',
} as const;

const DECISION_ENGINE_MESSAGES = {
    UNAUTHORIZED: 'Authentication required',
    ACCESS_DENIED: 'Resource not found',
    CONFIGURATIONS_FETCHED: 'Engine configurations fetched',
    CONFIGURATION_FETCHED: 'Engine configuration fetched',
    CONFIGURATION_CREATED: 'Engine configuration created',
    CONFIGURATION_UPDATED: 'Engine configuration updated',
    CONSTRAINTS_FETCHED: 'Constraints fetched',
    CONSTRAINT_CREATED: 'Constraint created',
    CONSTRAINT_UPDATED: 'Constraint updated',
    CAPACITIES_FETCHED: 'Capacities fetched',
    CAPACITY_SAVED: 'Capacity saved',
    DATASETS_FETCHED: 'Datasets fetched',
    DATASET_SAVED: 'Dataset saved',
    DATASET_UPDATED: 'Dataset updated',
    DATASET_RAN: 'Dataset ran',
    CONFIGURATION_TESTED: 'Engine configuration datasets ran',
    CSP_SOLVED: 'CSP solved',
    SEARCH_RAN: 'Shortest path search completed',
    GREEDY_SEARCH_RAN: 'Greedy path search completed',
    COMPARE_PATHS_RAN: 'A* and greedy paths compared',
    PROPOSAL_CREATED: 'Proposal created',
    RUNS_FETCHED: 'Runs fetched',
    RUN_FETCHED: 'Run fetched',
    RUN_CONFIRMED: 'Run confirmed',
    RUN_REJECTED: 'Run rejected',
    CONFIGURATION_NOT_FOUND: 'Engine configuration not found',
    CONFIGURATION_CODE_EXISTS: 'Engine configuration code already exists',
    CONFIGURATION_DISABLED: 'Engine configuration is disabled',
    CONSTRAINT_NOT_FOUND: 'Constraint not found',
    DATASET_NOT_FOUND: 'Dataset not found',
    DATASET_CODE_EXISTS: 'Dataset code already exists',
    RUN_NOT_FOUND: 'Run not found',
    RUN_ALREADY_DECIDED: 'Run is already confirmed or rejected',
    ENGINE_INFEASIBLE: 'Confirm requires a feasible proposal',
    LIVE_INPUT_REQUIRED:
        'Live input is required when no payload or dataset is posted',
    HEURISTIC_NOT_ADMISSIBLE: 'Heuristic overestimates remaining cost',
    KIND_MISMATCH: 'Engine configuration kind does not match this engine',
    VALUE_REQUIRED: 'A required value is missing or invalid',
} as const;

const DECISION_ENGINE_DEFAULTS = {
    PAGE: 1,
    LIMIT: 20,
    MAX_LIMIT: 100,
} as const;

const DECISION_ENGINE_LIMITS = {
    KEY: 80,
    TITLE: 200,
    KIND: 16,
    SLOT: 40,
} as const;

export {
    API_METHOD_TYPES,
    CONFIGURATION_KINDS,
    CONSTRAINT_KINDS,
    DECISION_ENGINE_DEFAULTS,
    DECISION_ENGINE_ERROR_CODES,
    DECISION_ENGINE_LIMITS,
    DECISION_ENGINE_MESSAGES,
    DECISION_ENGINE_TAGS,
    HTTP_STATUS_CODES,
    RUN_SOURCES,
    RUN_STATUS,
};
