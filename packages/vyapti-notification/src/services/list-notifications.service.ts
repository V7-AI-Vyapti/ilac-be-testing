
import { Inject, Injectable } from '@nestjs/common';
import { NOTIFICATIONS_PERSISTENCE_ADAPTER } from '../notifications.tokens.js';
import { NOTIFICATIONS_LIST_DEFAULTS } from '../notifications.constants.js';
import type {
  ListNotificationsArgs,
  ListNotificationsResult,
  NotificationsPersistenceAdapter,
} from '../types/notifications.types.js';

@Injectable()
class ListNotificationsService {
  constructor(
    @Inject(NOTIFICATIONS_PERSISTENCE_ADAPTER)
    private readonly persistence: NotificationsPersistenceAdapter,
  ) {}

  /** Lists a user's notifications with pagination and an optional unread filter. */
  async list(args: {
    userId: string;
    page?: number;
    limit?: number;
    unreadOnly?: boolean;
  }): Promise<ListNotificationsResult> {
    const page = Math.max(
      1,
      Math.floor(args.page ?? NOTIFICATIONS_LIST_DEFAULTS.PAGE),
    );

    const limit = Math.min(
      NOTIFICATIONS_LIST_DEFAULTS.MAX_LIMIT,
      Math.max(
        1,
        Math.floor(args.limit ?? NOTIFICATIONS_LIST_DEFAULTS.LIMIT),
      ),
    );

    const persistenceArgs: ListNotificationsArgs = {
      userId: args.userId,
      unreadOnly: args.unreadOnly ?? false,
      skip: (page - 1) * limit,
      take: limit,
    };

    return this.persistence.listForUser(persistenceArgs);
  }
}

export { ListNotificationsService };
