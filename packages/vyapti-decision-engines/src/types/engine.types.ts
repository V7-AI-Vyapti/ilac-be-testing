import type {
    CONFIGURATION_KINDS,
    CONSTRAINT_KINDS,
    RUN_SOURCES,
    RUN_STATUS,
} from '../decision-engines.constants.js';
import type { CspInput, HeuristicMode, SearchInput } from '../types.js';

type ConfigurationKind =
    (typeof CONFIGURATION_KINDS)[keyof typeof CONFIGURATION_KINDS];
type RunStatus = (typeof RUN_STATUS)[keyof typeof RUN_STATUS];
type RunSource = (typeof RUN_SOURCES)[keyof typeof RUN_SOURCES];
type ConstraintKind = (typeof CONSTRAINT_KINDS)[number];
type SortOrder = 'ASC' | 'DESC';

type SearchAlgorithm = 'astar' | 'greedy';

type EngineConfigurationSettings = {
    valueOrder: string[];
    ownerLimitPerValue: number;
    heuristicMode: HeuristicMode;
    compare: boolean;
    algorithm: SearchAlgorithm;
};

type EngineConfiguration = {
    id: string;
    code: string;
    kind: ConfigurationKind;
    title: string;
    enabled: boolean;
    solverSettings: EngineConfigurationSettings;
    createdAt: string;
    updatedAt: string;
};

type EngineConstraint = {
    id: string;
    configurationId: string;
    kind: ConstraintKind;
    parameters: Record<string, unknown>;
    hardness: 'hard' | 'soft';
    enabled: boolean;
    createdAt: string;
    updatedAt: string;
};

type EngineCapacity = {
    id: string;
    configurationId: string;
    capacitySlot: string;
    capacity: number;
    createdAt: string;
    updatedAt: string;
};

type EngineDataset = {
    id: string;
    configurationId: string;
    code: string;
    title: string;
    payload: Record<string, unknown>;
    expectedResult: Record<string, unknown>;
    createdAt: string;
    updatedAt: string;
};

type EngineRun = {
    id: string;
    configurationId: string;
    configurationCode: string;
    datasetId: string | null;
    source: RunSource;
    userId: string;
    kind: ConfigurationKind;
    inputSnapshot: Record<string, unknown>;
    result: Record<string, unknown> | null;
    explanationTrace: unknown;
    runStatus: RunStatus;
    confirmedBy: string | null;
    confirmedAt: string | null;
    rejectedBy: string | null;
    rejectedAt: string | null;
    rejectReason: string | null;
    createdAt: string;
    updatedAt: string;
};

type SessionUser = {
    id: string;
};

type EngineRequest = {
    user?: unknown;
};

type LiveEngineInput = CspInput | SearchInput;

export type {
    ConfigurationKind,
    ConstraintKind,
    EngineCapacity,
    EngineConfiguration,
    EngineConfigurationSettings,
    EngineConstraint,
    EngineDataset,
    EngineRequest,
    EngineRun,
    LiveEngineInput,
    RunSource,
    RunStatus,
    SearchAlgorithm,
    SessionUser,
    SortOrder,
};
