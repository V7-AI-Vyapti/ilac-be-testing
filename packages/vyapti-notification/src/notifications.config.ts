export const NOTIFICATIONS_ROUTE_PATHS = {
    LIST: 'notifications',
    MARK_READ: 'notifications/:notificationId/read',
    MARK_ALL_READ: 'notifications/read-all',
} as const;

export const NOTIFICATIONS_TAGS: string[] = ['Notifications'];
