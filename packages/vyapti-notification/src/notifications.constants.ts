const API_METHOD_TYPES = {
    POST: 'post',
    GET: 'get',
    PUT: 'put',
    PATCH: 'patch',
    DELETE: 'delete',
} as const;

const HTTP_STATUS_CODES = {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    NOT_FOUND: 404,
    CONFLICT: 409,
} as const;

const NOTIFICATIONS_FIELD_LIMITS = {
    KIND: 100,
    TITLE: 200,
    RESOURCE_TYPE: 100,
    RESOURCE_ID: 255,
} as const;

const NOTIFICATIONS_LIST_DEFAULTS = {
    PAGE: 1,
    LIMIT: 20,
    MAX_LIMIT: 100,
} as const;

const NOTIFICATIONS_MESSAGES = {
    NOTIFICATION_CREATED: 'Notification created',
    NOTIFICATIONS_FETCHED: 'Notifications fetched',
    NOTIFICATION_MARKED_READ: 'Notification marked as read',
    NOTIFICATIONS_MARKED_READ: 'Notifications marked as read',
    NOTIFICATION_NOT_FOUND: 'Notification not found',
    UNAUTHORIZED: 'Authentication required',
    PERSISTENCE_REQUIRED:
        'NotificationsModule.forRoot requires a persistence adapter',
} as const;

const NOTIFICATIONS_TAGS: string[] = ['Notifications'];

export {
    API_METHOD_TYPES,
    HTTP_STATUS_CODES,
    NOTIFICATIONS_FIELD_LIMITS,
    NOTIFICATIONS_LIST_DEFAULTS,
    NOTIFICATIONS_MESSAGES,
    NOTIFICATIONS_TAGS,
};