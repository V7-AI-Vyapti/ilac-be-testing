
import type { CreateNotificationSchemaType } from '../schema/create-notification.schema.js';
import type { ModuleMetadata } from '@nestjs/common';


export interface NotificationRecord {
    id: string;
    userId: string;
    projectId: string | null;
    kind: string;
    title: string;
    body: string;
    resourceType: string | null;
    resourceId: string | null;
    createdAt: Date;
    readAt: Date | null;
}

export type CreateNotificationInput = CreateNotificationSchemaType;

export interface ListNotificationsArgs {
    userId: string;
    unreadOnly: boolean;
    skip: number;
    take: number;
}

export interface ListNotificationsResult {
    rows: NotificationRecord[];
    total: number;
}

export interface MarkNotificationReadArgs {
    userId: string;
    notificationId: string;
}

export interface NotificationsPersistenceAdapter {
    insertNotification(
        notification: CreateNotificationInput,
    ): Promise<NotificationRecord>;

    listForUser(
        args: ListNotificationsArgs,
    ): Promise<ListNotificationsResult>;

    markRead(
        args: MarkNotificationReadArgs,
    ): Promise<boolean>;

    markAllRead(args: { userId: string }): Promise<void>;
}

export interface NotificationsModuleRootOptions {
    routePrefix: string;
    persistence: NotificationsPersistenceAdapter;
    liveStream?: boolean;
}

export interface NotificationsModuleAsyncOptions
    extends Pick<ModuleMetadata, 'imports'> {
    routePrefix: string;
    inject?: Array<import('@nestjs/common').InjectionToken>;
    useFactory: (
        ...dependencies: any[]
    ) => Promise<NotificationsModuleRootOptions> | NotificationsModuleRootOptions;
}
