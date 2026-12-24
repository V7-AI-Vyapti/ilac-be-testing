import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { EngineRequest } from '../types/engine.types.js';
import { readSessionUser } from '../utils/read-session-user.util.js';

@Injectable()
class SessionEngineGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
        const request = context.switchToHttp().getRequest<EngineRequest>();
        readSessionUser(request);
        return true;
    }
}

export { SessionEngineGuard };
