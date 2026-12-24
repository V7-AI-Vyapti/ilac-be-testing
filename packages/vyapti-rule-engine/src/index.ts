export { runRuleEngine } from './engine/run-engine.js';
export { matchConditions } from './engine/match-conditions.js';
export { verifyRulePack, splitDisjunctiveRules } from './engine/verify-pack.js';
export {
    explainFact,
    explainRecommendation,
    verifyRunOutput,
} from './engine/explain-run.js';
export { rankRecommendations } from './engine/rank-recommendations.js';
export { createMemoryRuleEnginePersistenceAdapter } from './persistence/memory-adapter.js';
export { ENGINE_ERROR_CODES } from './rule-engine.constants.js';
export { RuleEngineModule } from './rule-engine.module.js';
export type { RuleEngineModuleOptions } from './types/module.types.js';
export type {
    PackListArgs,
    PageResult,
    RuleEnginePersistenceAdapter,
    RuleListArgs,
    RunListArgs,
} from './types/persistence.types.js';
export type {
    EnginePack,
    EngineRecommendation,
    EngineRule,
    EngineRun,
    EngineRunResult,
    EngineScenario,
    FactCatalogEntry,
    FactMap,
    PackSettings,
    SessionUser,
    VerifyPackResult,
} from './types/engine.types.js';
