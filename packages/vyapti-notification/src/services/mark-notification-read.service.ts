
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { NOTIFICATIONS_PERSISTENCE_ADAPTER } from '../notifications.tokens.js';
import type {
    MarkNotificationReadArgs,
    NotificationsPersistenceAdapter,
} from '../types/notifications.types.js';

@Injectable()
export class MarkNotificationReadService {
    constructor(
        @Inject(NOTIFICATIONS_PERSISTENCE_ADAPTER)
        private readonly persistence: NotificationsPersistenceAdapter,
    ) {}

    async execute(args: MarkNotificationReadArgs): Promise<void> {
        const updated = await this.persistence.markRead(args);

        if (!updated) {
            throw new NotFoundException('Notification not found');
        }
    }
}
