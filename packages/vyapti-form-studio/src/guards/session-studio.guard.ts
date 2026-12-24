import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { StudioRequest } from '../types/studio.types.js';
import { readSessionUser } from '../utils/read-session-user.util.js';

@Injectable()
class SessionStudioGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
        const request = context.switchToHttp().getRequest<StudioRequest>();
        readSessionUser(request);
        return true;
    }
}

export { SessionStudioGuard };
