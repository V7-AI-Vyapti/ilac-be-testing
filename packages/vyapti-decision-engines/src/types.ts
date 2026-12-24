type CspVariable = {
    id: string;
    label?: string;
    owner: string;
    allowedValues: string[];
    predecessor?: string | null;
};

type CspHardRule =
    | {
          kind: 'unavailable_owner';
          owner: string;
          value: string;
      }
    | {
          kind: 'capacity';
          value: string;
          capacity: number;
      };

type CspInput = {
    variables: CspVariable[];
    valueOrder: string[];
    resources: {
        ownerLimitPerValue?: number;
        capacityByValue: Record<string, number>;
    };
    hardRules?: CspHardRule[];
};

type CspReason = {
    variableId: string;
    value: string;
    reason: string;
};

type CspPrunedValue = {
    variableId: string;
    value: string;
    rule: string;
};

type CspConflict = {
    rule: string;
    detail: string;
};

type CspRelaxation = {
    kind: string;
    value: string;
    from: number;
    to: number;
    authorisedBy: string;
};

type EngineTraceEvent = {
    event: string;
    detail: Record<string, unknown>;
};

type CspResult = {
    feasible: boolean;
    assignment: Record<string, string> | null;
    reasons: CspReason[];
    triedCount: number;
    prunedValues: CspPrunedValue[];
    conflicts: CspConflict[];
    relaxation: CspRelaxation | null;
    trace: EngineTraceEvent[];
};

type SearchNode = {
    id: string;
    label?: string;
    level?: number;
    coordinates?: {
        x: number;
        y: number;
    };
};

type SearchEdge = {
    from: string;
    to: string;
    cost: number;
};

type HeuristicMode = 'levelClimb' | 'straightLine' | 'explicit';

type SearchInput = {
    nodes: SearchNode[];
    edges: SearchEdge[];
    start: string;
    goal: string;
    heuristicMode: HeuristicMode;
    heuristic?: Record<string, number>;
    compare?: boolean;
};

type SearchCompareResult = {
    path: string[];
    cost: number;
    expanded: number;
};

type SearchResult = {
    found: boolean;
    path: string[];
    totalCost: number | null;
    expansionOrder: string[];
    skippedNodes: string[];
    reason: string;
    compare: {
        breadthFirst: SearchCompareResult;
        uniformCost: SearchCompareResult;
        greedy: SearchCompareResult;
    } | null;
    trace: EngineTraceEvent[];
    errorCode: string | null;
};

type PathComparison = {
    samePath: boolean;
    cheaperAlgorithm: 'astar' | 'greedy' | 'tie' | null;
    astarCost: number | null;
    greedyCost: number | null;
    astarExpanded: number;
    greedyExpanded: number;
    summary: string;
};

type CompareSearchPathsResult = {
    found: boolean;
    astar: SearchResult;
    greedy: SearchResult;
    comparison: PathComparison;
    trace: EngineTraceEvent[];
    errorCode: string | null;
};

export type {
    CompareSearchPathsResult,
    CspConflict,
    CspHardRule,
    CspInput,
    CspPrunedValue,
    CspReason,
    CspRelaxation,
    CspResult,
    CspVariable,
    EngineTraceEvent,
    HeuristicMode,
    PathComparison,
    SearchCompareResult,
    SearchEdge,
    SearchInput,
    SearchNode,
    SearchResult,
};
