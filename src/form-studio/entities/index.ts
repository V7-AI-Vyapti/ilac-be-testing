import { buildEntitySchema } from '@vyapti/core';
import { FormStudioAnswer } from './form-studio-answer.entity';
import { FormStudioDefinition } from './form-studio-definition.entity';
import { FormStudioProgress } from './form-studio-progress.entity';

const entitySchemas = [
    buildEntitySchema(FormStudioDefinition),
    buildEntitySchema(FormStudioAnswer),
    buildEntitySchema(FormStudioProgress),
];

export {
    FormStudioAnswer,
    FormStudioDefinition,
    FormStudioProgress,
    entitySchemas,
};
