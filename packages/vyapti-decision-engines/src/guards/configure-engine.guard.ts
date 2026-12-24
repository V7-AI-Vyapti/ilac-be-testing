import {
    CanActivate,
    ExecutionContext,
    Inject,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { DECISION_ENGINE_MESSAGES } from '../decision-engines.constants.js';
import { DECISION_ENGINE_MODULE_OPTIONS } from '../decision-engines.tokens.js';
import type { ResolvedDecisionEngineModuleOptions } from '../types/module.types.js';
import type { EngineRequest } from '../types/engine.types.js';
import { readSessionUser } from '../utils/read-session-user.util.js';

@Injectable()
class ConfigureEngineGuard implements CanActivate {
    constructor(
        @Inject(DECISION_ENGINE_MODULE_OPTIONS)
        private readonly options: ResolvedDecisionEngineModuleOptions,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest<EngineRequest>();
        const user = readSessionUser(request);
        const allowed = await this.options.canConfigureEngine(user);
        if (!allowed) {
            throw new NotFoundException(DECISION_ENGINE_MESSAGES.ACCESS_DENIED);
        }
        return true;
    }
}

export { ConfigureEngineGuard };
