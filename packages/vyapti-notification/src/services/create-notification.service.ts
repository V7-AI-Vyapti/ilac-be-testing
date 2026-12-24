import { Inject, Injectable } from '@nestjs/common';
import {
    NOTIFICATIONS_PERSISTENCE_ADAPTER,
} from '../notifications.tokens.js';
import { CreateNotificationSchema } from '../schema/create-notification.schema.js';
import type {
    CreateNotificationInput,
    NotificationRecord,
    NotificationsPersistenceAdapter,
} from '../types/notifications.types.js';

@Injectable()
class CreateNotificationService {
    constructor(
        @Inject(NOTIFICATIONS_PERSISTENCE_ADAPTER)
        private readonly persistence: NotificationsPersistenceAdapter,
    ) {}

    /**
     * Validates the input and creates a notification.
     */
    async create(
        input: CreateNotificationInput,
    ): Promise<NotificationRecord> {
        const payload = CreateNotificationSchema.parse(input);

        return this.persistence.insertNotification(payload);
    }
}

export { CreateNotificationService };