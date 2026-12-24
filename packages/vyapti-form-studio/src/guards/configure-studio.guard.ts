import {
    CanActivate,
    ExecutionContext,
    Inject,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { STUDIO_MESSAGES } from '../form-studio.constants.js';
import { STUDIO_MODULE_OPTIONS } from '../form-studio.tokens.js';
import type { ResolvedFormStudioModuleOptions } from '../types/module.types.js';
import type { StudioRequest } from '../types/studio.types.js';
import { readSessionUser } from '../utils/read-session-user.util.js';

@Injectable()
class ConfigureStudioGuard implements CanActivate {
    constructor(
        @Inject(STUDIO_MODULE_OPTIONS)
        private readonly options: ResolvedFormStudioModuleOptions,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest<StudioRequest>();
        const user = readSessionUser(request);
        const allowed = await this.options.canConfigureStudio(user);
        if (!allowed) {
            throw new NotFoundException(STUDIO_MESSAGES.ACCESS_DENIED);
        }
        return true;
    }
}

export { ConfigureStudioGuard };
