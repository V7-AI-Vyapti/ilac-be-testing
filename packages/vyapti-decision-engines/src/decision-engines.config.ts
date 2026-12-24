const DECISION_ENGINE_ROUTE_PATHS = {
    CONFIGURATIONS: 'configurations',
    CONFIGURATION_BY_CODE: 'configurations/:configurationCode',
    CONFIGURATION_CONSTRAINTS: 'configurations/:configurationCode/constraints',
    CONFIGURATION_CONSTRAINT_BY_ID:
        'configurations/:configurationCode/constraints/:constraintId',
    CONFIGURATION_CAPACITIES: 'configurations/:configurationCode/capacities',
    CONFIGURATION_DATASETS: 'configurations/:configurationCode/datasets',
    CONFIGURATION_DATASET_BY_CODE:
        'configurations/:configurationCode/datasets/:datasetCode',
    CONFIGURATION_DATASET_RUN:
        'configurations/:configurationCode/datasets/:datasetCode/run',
    CONFIGURATION_TEST: 'configurations/:configurationCode/test',
    CONFIGURATION_PROPOSE: 'configurations/:configurationCode/propose',
    CSP_SOLVE: 'csp/solve',
    SEARCH_SHORTEST_PATH: 'search/shortest-path',
    SEARCH_GREEDY_PATH: 'search/greedy-path',
    SEARCH_COMPARE_PATHS: 'search/compare-paths',
    RUNS: 'runs',
    RUN_BY_ID: 'runs/:runId',
    RUN_CONFIRM: 'runs/:runId/confirm',
    RUN_REJECT: 'runs/:runId/reject',
} as const;

export { DECISION_ENGINE_ROUTE_PATHS };
