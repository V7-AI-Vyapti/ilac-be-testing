import type { FactCatalogEntry, FactMap, SessionUser } from './engine.types.js';
import type { RuleEnginePersistenceAdapter } from './persistence.types.js';

type CanConfigureEngine = {
    (user: SessionUser): boolean | Promise<boolean>;
};

type LoadFacts = {
    (args: {
        userId: string;
        scopeKey: string;
        scopeStep: string;
        packCode: string;
    }): Promise<FactMap>;
};

type ListKnownFacts = {
    (args: {
        packCode: string;
        scopeKey: string;
    }): Promise<FactCatalogEntry[]>;
};

type RuleEngineModuleOptions = {
    routePrefix: string;
    persistence: RuleEnginePersistenceAdapter;
    canConfigureEngine: CanConfigureEngine;
    loadFacts?: LoadFacts;
    listKnownFacts?: ListKnownFacts;
};

type ResolvedRuleEngineModuleOptions = {
    routePrefix: string;
    canConfigureEngine: CanConfigureEngine;
    loadFacts: LoadFacts | null;
    listKnownFacts: ListKnownFacts | null;
};

export type {
    CanConfigureEngine,
    ListKnownFacts,
    LoadFacts,
    ResolvedRuleEngineModuleOptions,
    RuleEngineModuleOptions,
};
