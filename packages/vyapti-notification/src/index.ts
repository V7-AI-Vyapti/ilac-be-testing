export { CreateNotificationService } from './services/create-notification.service.js';
export { ListNotificationsService } from './services/list-notifications.service.js';
export { MarkNotificationReadService } from './services/mark-notification-read.service.js';
export { MarkAllNotificationsReadService } from './services/mark-all-notifications-read.service.js';

export {
    CreateNotificationSchema,
    type CreateNotificationSchemaType,
} from './schema/create-notification.schema.js';

export {
    ListNotificationsQuerySchema,
    ListNotificationsQueryDto,
} from './schema/list-notifications-query.schema.js';

export {
    NotificationIdParamsSchema,
    NotificationIdParamsDto,
} from './schema/notification-id-params.schema.js';

export type {
    NotificationRecord,
    CreateNotificationInput,
    ListNotificationsArgs,
    ListNotificationsResult,
    MarkNotificationReadArgs,
    NotificationsPersistenceAdapter,
    NotificationsModuleRootOptions,
    NotificationsModuleAsyncOptions,
} from './types/notifications.types.js';

export { NotificationsModule } from './notifications.module.js';
