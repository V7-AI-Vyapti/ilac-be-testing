import type { EngineRun, LiveEngineInput, SessionUser } from './engine.types.js';
import type { DecisionEnginePersistenceAdapter } from './persistence.types.js';

type CanConfigureEngine = {
    (user: SessionUser): boolean | Promise<boolean>;
};

type LoadLiveInput = {
    (args: {
        userId: string;
        configurationCode: string;
        kind: 'csp' | 'search';
        payload: Record<string, unknown> | null;
    }): Promise<LiveEngineInput>;
};

type OnConfirmRun = {
    (args: { userId: string; run: EngineRun }): Promise<void>;
};

type DecisionEngineModuleOptions = {
    routePrefix: string;
    persistence: DecisionEnginePersistenceAdapter;
    canConfigureEngine: CanConfigureEngine;
    loadLiveInput?: LoadLiveInput;
    onConfirm?: OnConfirmRun;
};

type ResolvedDecisionEngineModuleOptions = {
    routePrefix: string;
    canConfigureEngine: CanConfigureEngine;
    loadLiveInput: LoadLiveInput | null;
    onConfirm: OnConfirmRun | null;
};

export type {
    CanConfigureEngine,
    DecisionEngineModuleOptions,
    LoadLiveInput,
    OnConfirmRun,
    ResolvedDecisionEngineModuleOptions,
};
