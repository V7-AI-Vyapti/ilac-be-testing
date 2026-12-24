import {
    CONFIGURATION_KINDS,
    DECISION_ENGINE_ERROR_CODES,
    DECISION_ENGINE_MESSAGES,
} from '../decision-engines.constants.js';
import type { EngineStore } from '../services/engine-store.service.js';
import type { EngineConfiguration } from '../types/engine.types.js';
import { assertKey } from './assert-key.util.js';
import { throwEngineError } from './throw-engine-error.util.js';

async function optionalSearchConfiguration(args: {
    store: EngineStore;
    configurationCode: string | undefined;
}): Promise<EngineConfiguration | null> {
    if (!args.configurationCode) {
        return null;
    }

    const engineConfiguration =
        await args.store.fetchEnabledEngineConfigurationOrThrow(
            assertKey(args.configurationCode),
        );

    if (engineConfiguration.kind !== CONFIGURATION_KINDS.SEARCH) {
        throwEngineError({
            status: 'bad_request',
            code: DECISION_ENGINE_ERROR_CODES.KIND_MISMATCH,
            message: DECISION_ENGINE_MESSAGES.KIND_MISMATCH,
        });
    }

    return engineConfiguration;
}

export { optionalSearchConfiguration };
