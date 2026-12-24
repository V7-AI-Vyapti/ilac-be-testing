import { Inject, Injectable } from '@nestjs/common';
import {
    DECISION_ENGINE_ERROR_CODES,
    DECISION_ENGINE_MESSAGES,
} from '../decision-engines.constants.js';
import { DECISION_ENGINE_PERSISTENCE_ADAPTER } from '../decision-engines.tokens.js';
import type { DecisionEnginePersistenceAdapter } from '../types/persistence.types.js';
import type {
    EngineConfiguration,
    EngineConstraint,
    EngineDataset,
    EngineRun,
} from '../types/engine.types.js';
import { throwEngineError } from '../utils/throw-engine-error.util.js';

@Injectable()
class EngineStore {
    constructor(
        @Inject(DECISION_ENGINE_PERSISTENCE_ADAPTER)
        private readonly persistence: DecisionEnginePersistenceAdapter,
    ) {}

    async fetchEngineConfigurationOrThrow(
        configurationCode: string,
    ): Promise<EngineConfiguration> {
        const engineConfiguration =
            await this.persistence.findEngineConfiguration({
                configurationCode,
            });
        if (!engineConfiguration) {
            throwEngineError({
                status: 'not_found',
                code: DECISION_ENGINE_ERROR_CODES.CONFIGURATION_NOT_FOUND,
                message: DECISION_ENGINE_MESSAGES.CONFIGURATION_NOT_FOUND,
            });
        }
        return engineConfiguration;
    }

    async fetchEnabledEngineConfigurationOrThrow(
        configurationCode: string,
    ): Promise<EngineConfiguration> {
        const engineConfiguration =
            await this.fetchEngineConfigurationOrThrow(configurationCode);
        if (!engineConfiguration.enabled) {
            throwEngineError({
                status: 'bad_request',
                code: DECISION_ENGINE_ERROR_CODES.CONFIGURATION_DISABLED,
                message: DECISION_ENGINE_MESSAGES.CONFIGURATION_DISABLED,
            });
        }
        return engineConfiguration;
    }

    async fetchConstraintOrThrow(args: {
        configurationId: string;
        constraintId: string;
    }): Promise<EngineConstraint> {
        const constraint = await this.persistence.findConstraint({
            constraintId: args.constraintId,
        });
        if (
            !constraint ||
            constraint.configurationId !== args.configurationId
        ) {
            throwEngineError({
                status: 'not_found',
                code: DECISION_ENGINE_ERROR_CODES.CONSTRAINT_NOT_FOUND,
                message: DECISION_ENGINE_MESSAGES.CONSTRAINT_NOT_FOUND,
            });
        }
        return constraint;
    }

    async fetchDatasetOrThrow(args: {
        configurationId: string;
        datasetCode: string;
    }): Promise<EngineDataset> {
        const dataset = await this.persistence.findDataset({
            configurationId: args.configurationId,
            datasetCode: args.datasetCode,
        });
        if (!dataset) {
            throwEngineError({
                status: 'not_found',
                code: DECISION_ENGINE_ERROR_CODES.DATASET_NOT_FOUND,
                message: DECISION_ENGINE_MESSAGES.DATASET_NOT_FOUND,
            });
        }
        return dataset;
    }

    async fetchRunOrThrow(runId: string): Promise<EngineRun> {
        const run = await this.persistence.findRun({ runId });
        if (!run) {
            throwEngineError({
                status: 'not_found',
                code: DECISION_ENGINE_ERROR_CODES.RUN_NOT_FOUND,
                message: DECISION_ENGINE_MESSAGES.RUN_NOT_FOUND,
            });
        }
        return run;
    }
}

export { EngineStore };
