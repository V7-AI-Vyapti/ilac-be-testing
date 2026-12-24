import { buildEntitySchema } from '@vyapti/core';
import { DecisionEngineCapacity } from './decision-engine-capacity.entity';
import { DecisionEngineConfiguration } from './decision-engine-configuration.entity';
import { DecisionEngineConstraint } from './decision-engine-constraint.entity';
import { DecisionEngineDataset } from './decision-engine-dataset.entity';
import { DecisionEngineRun } from './decision-engine-run.entity';

const entitySchemas = [
    buildEntitySchema(DecisionEngineConfiguration),
    buildEntitySchema(DecisionEngineConstraint),
    buildEntitySchema(DecisionEngineCapacity),
    buildEntitySchema(DecisionEngineDataset),
    buildEntitySchema(DecisionEngineRun),
];

export {
    DecisionEngineCapacity,
    DecisionEngineConfiguration,
    DecisionEngineConstraint,
    DecisionEngineDataset,
    DecisionEngineRun,
    entitySchemas,
};
