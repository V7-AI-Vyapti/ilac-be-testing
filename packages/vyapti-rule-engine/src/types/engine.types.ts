import type {
    APPROVAL_STATUS,
    EVENT_TYPES,
    FACT_SOURCE_TYPES,
    FACT_STATES,
    FLAG_SEVERITIES,
    PACK_STATUS,
    RECOMMENDATION_STATUS,
    RULE_OPERATORS,
    RULE_TYPES,
    RUN_STATUS,
    TRACE_EVENT_TYPES,
    TRACE_PHASES,
} from '../rule-engine.constants.js';

type PackStatus = (typeof PACK_STATUS)[keyof typeof PACK_STATUS];
type RuleType = (typeof RULE_TYPES)[keyof typeof RULE_TYPES];
type EventType = (typeof EVENT_TYPES)[keyof typeof EVENT_TYPES];
type ApprovalStatus = (typeof APPROVAL_STATUS)[keyof typeof APPROVAL_STATUS];
type FactState = (typeof FACT_STATES)[keyof typeof FACT_STATES];
type FactSourceType = (typeof FACT_SOURCE_TYPES)[keyof typeof FACT_SOURCE_TYPES];
type RunStatus = (typeof RUN_STATUS)[keyof typeof RUN_STATUS];
type RecommendationStatus =
    (typeof RECOMMENDATION_STATUS)[keyof typeof RECOMMENDATION_STATUS];
type FlagSeverity = (typeof FLAG_SEVERITIES)[number];
type RuleOperator = (typeof RULE_OPERATORS)[number];
type TracePhase = (typeof TRACE_PHASES)[keyof typeof TRACE_PHASES];
type TraceEventType = (typeof TRACE_EVENT_TYPES)[keyof typeof TRACE_EVENT_TYPES];
type SortOrder = 'ASC' | 'DESC';
type FactMap = Record<string, unknown>;

type PackSettings = {
    maxPasses: number;
    maxRecommendations: number;
    includeHiddenFacts: boolean;
};

type EnginePack = {
    id: string;
    code: string;
    scopeKey: string;
    displayName: string;
    status: PackStatus;
    version: number;
    settings: PackSettings;
    createdAt: string;
    updatedAt: string;
};

type ConditionLeaf = {
    fact: string;
    operator: RuleOperator;
    value?: unknown;
};

type ConditionNode = {
    all?: ConditionNode[];
    any?: ConditionNode[];
    fact?: string;
    operator?: RuleOperator;
    value?: unknown;
};

type AddFactEvent = {
    type: typeof EVENT_TYPES.ADD_FACT;
    params: {
        fact: string;
        value: unknown;
    };
};

type AddFlagEvent = {
    type: typeof EVENT_TYPES.ADD_FLAG;
    params: {
        code: string;
        severity: FlagSeverity;
        message: string;
    };
};

type AddRecommendationEvent = {
    type: typeof EVENT_TYPES.ADD_RECOMMENDATION;
    params: {
        code: string;
        title: string;
        category?: string;
        priority?: number;
        reason?: string;
        payload?: Record<string, unknown>;
    };
};

type RuleEvent = AddFactEvent | AddFlagEvent | AddRecommendationEvent;

type EngineRule = {
    id: string;
    packId: string;
    packCode: string;
    name: string;
    type: RuleType;
    scopeKey: string;
    scopeStep: string;
    description: string | null;
    priority: number;
    salience: number | null;
    conditions: ConditionNode;
    event: RuleEvent;
    contradictionGroup: string | null;
    mutuallyExclusiveGroup: string | null;
    explanationTemplate: string | null;
    isActive: boolean;
    approvalStatus: ApprovalStatus;
    version: number;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
};

type FactCatalogEntry = {
    id: string;
    packId: string;
    scopeKey: string;
    scopeStep: string | null;
    factKey: string;
    source: 'input' | 'derived' | 'system';
    valueKind: string | null;
};

type EngineScenario = {
    id: string;
    packId: string;
    scopeKey: string;
    scopeStep: string;
    code: string;
    title: string;
    facts: FactMap;
    expect: ScenarioExpect;
    required: boolean;
    isActive: boolean;
};

type ScenarioExpect = {
    facts?: FactMap;
    flagCodes?: string[];
    recommendationCodes?: string[];
    topRecommendation?: string;
    absentFacts?: string[];
};

type WorkingFact = {
    id: string;
    factKey: string;
    value: unknown;
    sourceType: FactSourceType;
    state: FactState;
    ruleId: string | null;
    ruleName: string | null;
    supportingFacts: string[];
    salience: number;
    contradictionGroup: string | null;
    mutuallyExclusiveGroup: string | null;
    createdAt: string;
};

type Justification = {
    fact: string;
    value: unknown;
    ruleId: string | null;
    ruleName: string | null;
    supportingFacts: string[];
};

type EngineFlag = {
    code: string;
    severity: FlagSeverity;
    message: string;
    ruleId: string | null;
    ruleName: string | null;
    supportingFacts: string[];
};

type EngineRecommendation = {
    code: string;
    title: string;
    category: string | null;
    priority: number;
    rank: number | null;
    reason: string | null;
    payload: Record<string, unknown> | null;
    ruleId: string | null;
    ruleName: string | null;
    salience: number;
    contradictionGroup: string | null;
    supportingFacts: string[];
    status: RecommendationStatus;
};

type TraceEvent = {
    seq: number;
    passNo: number | null;
    phase: TracePhase;
    eventType: TraceEventType;
    ruleId: string | null;
    ruleName: string | null;
    factKey: string | null;
    recommendationCode: string | null;
    detail: Record<string, unknown>;
};

type EngineRunResult = {
    status: 'completed' | 'failed';
    errorCode: string | null;
    errorMessage: string | null;
    inputFacts: FactMap;
    closedFacts: FactMap;
    derivedFacts: FactMap;
    workingFacts: WorkingFact[];
    justifications: Justification[];
    flags: EngineFlag[];
    recommendations: EngineRecommendation[];
    traces: TraceEvent[];
    passCount: number;
    rulesLoaded: number;
    rulesMatched: number;
};

type VerifyIssue = {
    severity: 'error' | 'warning';
    code: string;
    ruleName: string | null;
    message: string;
};

type VerifyPackResult = {
    valid: boolean;
    errorCount: number;
    warningCount: number;
    hornValid: boolean;
    issues: VerifyIssue[];
};

type EngineRun = {
    id: string;
    packId: string;
    packCode: string;
    packVersion: number;
    userId: string;
    scopeKey: string;
    scopeStep: string;
    trigger: string;
    status: RunStatus;
    inputFacts: FactMap;
    closedFacts: FactMap | null;
    derivedFacts: FactMap | null;
    flags: EngineFlag[];
    recommendations: EngineRecommendation[];
    workingFacts: WorkingFact[];
    justifications: Justification[];
    traces: TraceEvent[];
    engineMeta: Record<string, unknown> | null;
    error: Record<string, unknown> | null;
    createdAt: string;
    updatedAt: string;
};

type SessionUser = {
    id: string;
};

type EngineRequest = {
    user?: unknown;
};

export type {
    AddFactEvent,
    AddFlagEvent,
    AddRecommendationEvent,
    ApprovalStatus,
    ConditionLeaf,
    ConditionNode,
    EngineFlag,
    EnginePack,
    EngineRecommendation,
    EngineRequest,
    EngineRule,
    EngineRun,
    EngineRunResult,
    EngineScenario,
    FactCatalogEntry,
    FactMap,
    FactSourceType,
    FactState,
    FlagSeverity,
    Justification,
    PackSettings,
    PackStatus,
    RecommendationStatus,
    RuleEvent,
    RuleOperator,
    RuleType,
    RunStatus,
    ScenarioExpect,
    SessionUser,
    SortOrder,
    TraceEvent,
    TraceEventType,
    TracePhase,
    VerifyIssue,
    VerifyPackResult,
    WorkingFact,
};
