import {
    CanActivate,
    ExecutionContext,
    Inject,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { ENGINE_MESSAGES } from '../rule-engine.constants.js';
import { ENGINE_MODULE_OPTIONS } from '../rule-engine.tokens.js';
import type { ResolvedRuleEngineModuleOptions } from '../types/module.types.js';
import type { EngineRequest } from '../types/engine.types.js';
import { readSessionUser } from '../utils/read-session-user.util.js';

@Injectable()
class ConfigureEngineGuard implements CanActivate {
    constructor(
        @Inject(ENGINE_MODULE_OPTIONS)
        private readonly options: ResolvedRuleEngineModuleOptions,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest<EngineRequest>();
        const user = readSessionUser(request);
        const allowed = await this.options.canConfigureEngine(user);
        if (!allowed) {
            throw new NotFoundException(ENGINE_MESSAGES.ACCESS_DENIED);
        }
        return true;
    }
}

export { ConfigureEngineGuard };
