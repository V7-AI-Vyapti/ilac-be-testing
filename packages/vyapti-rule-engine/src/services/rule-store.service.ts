import { Inject, Injectable } from '@nestjs/common';
import {
    ENGINE_ERROR_CODES,
    ENGINE_MESSAGES,
    PACK_STATUS,
} from '../rule-engine.constants.js';
import { ENGINE_PERSISTENCE_ADAPTER } from '../rule-engine.tokens.js';
import type { RuleEnginePersistenceAdapter } from '../types/persistence.types.js';
import type { EnginePack, EngineRule, EngineRun } from '../types/engine.types.js';
import { throwEngineError } from '../utils/throw-engine-error.util.js';

@Injectable()
class RuleStore {
    constructor(
        @Inject(ENGINE_PERSISTENCE_ADAPTER)
        private readonly persistence: RuleEnginePersistenceAdapter,
    ) {}

    async fetchPackOrThrow(packCode: string): Promise<EnginePack> {
        const pack = await this.persistence.findPack({ packCode });
        if (!pack) {
            throwEngineError({
                status: 'not_found',
                code: ENGINE_ERROR_CODES.PACK_NOT_FOUND,
                message: ENGINE_MESSAGES.PACK_NOT_FOUND,
            });
        }
        return pack;
    }

    async fetchWritablePackOrThrow(packCode: string): Promise<EnginePack> {
        const pack = await this.fetchPackOrThrow(packCode);
        if (pack.status === PACK_STATUS.ARCHIVED) {
            throwEngineError({
                status: 'bad_request',
                code: ENGINE_ERROR_CODES.PACK_ARCHIVED,
                message: ENGINE_MESSAGES.PACK_ARCHIVED_LOCKED,
            });
        }
        return pack;
    }

    async fetchRuleOrThrow(ruleId: string): Promise<EngineRule> {
        const rule = await this.persistence.findRule({ ruleId });
        if (!rule) {
            throwEngineError({
                status: 'not_found',
                code: ENGINE_ERROR_CODES.RULE_NOT_FOUND,
                message: ENGINE_MESSAGES.RULE_NOT_FOUND,
            });
        }
        return rule;
    }

    async fetchRunOrThrow(runId: string): Promise<EngineRun> {
        const run = await this.persistence.findRun({ runId });
        if (!run) {
            throwEngineError({
                status: 'not_found',
                code: ENGINE_ERROR_CODES.RUN_NOT_FOUND,
                message: ENGINE_MESSAGES.RUN_NOT_FOUND,
            });
        }
        return run;
    }
}

export { RuleStore };
