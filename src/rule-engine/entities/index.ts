import { buildEntitySchema } from '@vyapti/core';
import { RuleEngineFact } from './rule-engine-fact.entity';
import { RuleEnginePack } from './rule-engine-pack.entity';
import { RuleEngineRule } from './rule-engine-rule.entity';
import { RuleEngineRun } from './rule-engine-run.entity';
import { RuleEngineScenario } from './rule-engine-scenario.entity';

const entitySchemas = [
    buildEntitySchema(RuleEnginePack),
    buildEntitySchema(RuleEngineRule),
    buildEntitySchema(RuleEngineFact),
    buildEntitySchema(RuleEngineScenario),
    buildEntitySchema(RuleEngineRun),
];

export {
    RuleEngineFact,
    RuleEnginePack,
    RuleEngineRule,
    RuleEngineRun,
    RuleEngineScenario,
    entitySchemas,
};
