
import { IsNull } from 'typeorm';

import type {
    CreateNotificationInput,
    NotificationRecord,
    NotificationsPersistenceAdapter,
    ListNotificationsArgs,
    ListNotificationsResult,
} from '@vyapti/notifications';

import { Notification } from '../entities/notification.entity';
import { parsePositiveId } from '../utils/parse-positive-id.util';
import { readNullableString } from '../utils/read-nullable-string.util';
import {
    readForeignKeyId,
    readNumber,
    readString,
} from '../utils/read-notification-record.util';

/**
 * Reads an optional foreign-key ID from a database record.
 */
function readNullableForeignKeyId(
    row: unknown,
    fieldName: string,
    relatedPrimaryKeyFieldName: string,
): number | null {
    if (!row || typeof row !== 'object') {
        throw new Error(`Invalid notification record: ${fieldName}`);
    }

    const value = (row as Record<string, unknown>)[fieldName];

    if (value == null) {
        return null;
    }

    return readForeignKeyId(
        row,
        fieldName,
        relatedPrimaryKeyFieldName,
    );
}

/**
 * Reads and validates a timestamp from a database record.
 */
function readDate(row: unknown, fieldName: string): Date {
    if (!row || typeof row !== 'object') {
        throw new Error(`Invalid notification record: ${fieldName}`);
    }

    const value = (row as Record<string, unknown>)[fieldName];

    const date = value instanceof Date
        ? value
        : typeof value === 'string' || typeof value === 'number'
            ? new Date(value)
            : null;

    if (!date || Number.isNaN(date.getTime())) {
        throw new Error(`Invalid notification timestamp: ${fieldName}`);
    }

    return date;
}

/**
 * Reads an optional timestamp from a database record.
 */
function readNullableDate(
    row: unknown,
    fieldName: string,
): Date | null {
    if (!row || typeof row !== 'object') {
        throw new Error(`Invalid notification record: ${fieldName}`);
    }

    const value = (row as Record<string, unknown>)[fieldName];

    if (value == null) {
        return null;
    }

    return readDate(row, fieldName);
}

/**
 * Maps a database notification row to the package notification record.
 */
function mapNotificationRecord(row: unknown): NotificationRecord {
    const projectId = readNullableForeignKeyId(
        row,
        'project_id',
        'project_id',
    );

    return {
        id: String(readNumber(row, 'id')),
        userId: String(readForeignKeyId(row, 'user_id', 'user_id')),
        projectId: projectId == null ? null : String(projectId),
        kind: readString(row, 'kind'),
        title: readString(row, 'title'),
        body: readString(row, 'body'),
        resourceType: readNullableString(row, 'resource_type'),
        resourceId: readNullableString(row, 'resource_id'),
        createdAt: readDate(row, 'created_at'),
        readAt: readNullableDate(row, 'read_at'),
    };
}

/**
 * Implements notification persistence using the generated Notification entity.
 */
class GeneratedNotificationsPersistenceAdapter
    implements NotificationsPersistenceAdapter
{
    /**
     * Inserts a notification and returns the mapped database record.
     */
    async insertNotification(
        notification: CreateNotificationInput,
    ): Promise<NotificationRecord> {
        const userId = parsePositiveId(notification.userId);

        if (userId == null) {
            throw new Error(
                `Invalid user id '${notification.userId}'`,
            );
        }

        const projectId =
            notification.projectId == null
                ? null
                : parsePositiveId(notification.projectId);

        if (
            notification.projectId != null &&
            projectId == null
        ) {
            throw new Error(
                `Invalid project id '${notification.projectId}'`,
            );
        }

        const created = await Notification.createOne({
            user_id: userId,
            project_id: projectId,
            kind: notification.kind,
            title: notification.title,
            body: notification.body,
            resource_type: notification.resourceType ?? null,
            resource_id: notification.resourceId ?? null,
            read_at: null,
        });

        return mapNotificationRecord(created);
    }

    /**
     * Lists a user's notifications with database-side filtering
     * and pagination.
     */
    async listForUser(
        args: ListNotificationsArgs,
    ): Promise<ListNotificationsResult> {
        const userId = parsePositiveId(args.userId);

        if (userId == null) {
            return { rows: [], total: 0 };
        }

        const where = args.unreadOnly
            ? {
                  user_id: userId,
                  read_at: IsNull(),
              }
            : {
                  user_id: userId,
              };

        const [rows, total] = await Promise.all([
            Notification.filter(where, {
                order: { created_at: 'DESC' },
                skip: args.skip,
                take: args.take,
                relations: { user_id: true },
            }),
            Notification.countOf(where),
        ]);

        return {
            rows: rows.map(mapNotificationRecord),
            total,
        };
    }

    /**
     * Marks a notification as read only when it belongs to the user.
     */
    async markRead(
        args: {
            userId: string;
            notificationId: string;
        },
    ): Promise<boolean> {
        const userId = parsePositiveId(args.userId);
        const notificationId = parsePositiveId(args.notificationId);

        if (userId == null || notificationId == null) {
            return false;
        }

        const notification = await Notification.one({
            id: notificationId,
            user_id: userId,
        });

        if (!notification) {
            return false;
        }

        await Notification.updateWhere(
            {
                id: notificationId,
                user_id: userId,
                read_at: IsNull(),
            },
            {
                read_at: new Date(),
            },
        );

        return true;
    }

    /**
     * Marks all unread notifications belonging to a user as read.
     */
    async markAllRead(
        args: { userId: string },
    ): Promise<void> {
        const userId = parsePositiveId(args.userId);

        if (userId == null) {
            return;
        }

        await Notification.updateWhere(
            {
                user_id: userId,
                read_at: IsNull(),
            },
            {
                read_at: new Date(),
            },
        );
    }
}

/**
 * Creates the persistence adapter for the generated notifications entity.
 */
function createGeneratedNotificationsPersistenceAdapter():
    NotificationsPersistenceAdapter {
    return new GeneratedNotificationsPersistenceAdapter();
}

export {
    GeneratedNotificationsPersistenceAdapter,
    createGeneratedNotificationsPersistenceAdapter,
};
