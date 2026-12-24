
import { Inject, Injectable } from '@nestjs/common';
import { NOTIFICATIONS_PERSISTENCE_ADAPTER } from '../notifications.tokens.js';
import type { NotificationsPersistenceAdapter } from '../types/notifications.types.js';

@Injectable()
export class MarkAllNotificationsReadService {
    constructor(
        @Inject(NOTIFICATIONS_PERSISTENCE_ADAPTER)
        private readonly persistence: NotificationsPersistenceAdapter,
    ) {}

    async execute(userId: string): Promise<void> {
        await this.persistence.markAllRead({ userId });
    }
}
