
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { NotFoundException } from '@nestjs/common';
import { ZodError } from 'zod';

import { CreateNotificationService } from '../services/create-notification.service.js';
import { ListNotificationsService } from '../services/list-notifications.service.js';
import { MarkNotificationReadService } from '../services/mark-notification-read.service.js';
import { MarkAllNotificationsReadService } from '../services/mark-all-notifications-read.service.js';

import type {
    NotificationRecord,
    NotificationsPersistenceAdapter,
} from '../types/notifications.types.js';

function createRecord(
    overrides: Partial<NotificationRecord> = {},
): NotificationRecord {
    return {
        id: 'notification-1',
        userId: 'user-1',
        projectId: 'project-1',
        kind: 'project.generated',
        title: 'Project generated',
        body: 'Your project has been generated.',
        resourceType: 'project',
        resourceId: 'project-1',
        createdAt: new Date('2026-10-21T08:00:00Z'),
        readAt: null,
        ...overrides,
    };
}

function createAdapter(): NotificationsPersistenceAdapter {
    const adapter: NotificationsPersistenceAdapter = {
        insertNotification: async () => createRecord(),

        listForUser: async () => ({
            rows: [],
            total: 0,
        }),

        markRead: async () => true,

        markAllRead: async () => undefined,
    };

    return adapter;
}

// -----------------------------------------------------------------------------
// CreateNotificationService
// -----------------------------------------------------------------------------

describe('CreateNotificationService', () => {
    it('validates the input and inserts a notification', async () => {
        const adapter = createAdapter();
        let receivedInput: unknown;

        adapter.insertNotification = async (input) => {
            receivedInput = input;

            return createRecord({
                userId: input.userId,
                title: input.title,
                body: input.body,
            });
        };

        const service = new CreateNotificationService(adapter);

        const result = await service.create({
            userId: 'user-1',
            projectId: 'project-1',
            kind: 'project.generated',
            title: '  Project generated  ',
            body: 'Your project has been generated.',
        });

        assert.equal(result.userId, 'user-1');
        assert.equal(result.title, 'Project generated');

        assert.deepEqual(receivedInput, {
            userId: 'user-1',
            projectId: 'project-1',
            kind: 'project.generated',
            title: 'Project generated',
            body: 'Your project has been generated.',
        });
    });

    it('rejects invalid input without inserting', async () => {
        const adapter = createAdapter();
        let insertCalled = false;

        adapter.insertNotification = async () => {
            insertCalled = true;
            return createRecord();
        };

        const service = new CreateNotificationService(adapter);

        await assert.rejects(
            service.create({
                userId: 'user-1',
                projectId: 'project-1',
                kind: 'project.generated',
                title: '   ',
                body: 'Some details',
            }),
            ZodError,
        );

        assert.equal(insertCalled, false);
    });
});

// -----------------------------------------------------------------------------
// ListNotificationsService
// -----------------------------------------------------------------------------

describe('ListNotificationsService', () => {
    it('passes the user scope and pagination to the adapter', async () => {
        const adapter = createAdapter();

        let receivedArgs:
            | {
                  userId: string;
                  unreadOnly: boolean;
                  skip: number;
                  take: number;
              }
            | undefined;

        adapter.listForUser = async (args) => {
            receivedArgs = args;

            return {
                rows: [createRecord()],
                total: 21,
            };
        };

        const service = new ListNotificationsService(adapter);

        const result = await service.list({
            userId: 'user-2',
            page: 2,
            limit: 10,
            unreadOnly: true,
        });

        assert.deepEqual(receivedArgs, {
            userId: 'user-2',
            unreadOnly: true,
            skip: 10,
            take: 10,
        });

        assert.equal(result.total, 21);
        assert.equal(result.rows.length, 1);
    });

    it('uses default pagination values when none are provided', async () => {
        const adapter = createAdapter();

        let receivedArgs:
            | {
                  userId: string;
                  unreadOnly: boolean;
                  skip: number;
                  take: number;
              }
            | undefined;

        adapter.listForUser = async (args) => {
            receivedArgs = args;

            return {
                rows: [],
                total: 0,
            };
        };

        const service = new ListNotificationsService(adapter);

        await service.list({
            userId: 'user-1',
        });

        assert.deepEqual(receivedArgs, {
            userId: 'user-1',
            unreadOnly: false,
            skip: 0,
            take: 20,
        });
    });

    it('caps the pagination limit at 100', async () => {
        const adapter = createAdapter();

        let receivedArgs:
            | {
                  userId: string;
                  unreadOnly: boolean;
                  skip: number;
                  take: number;
              }
            | undefined;

        adapter.listForUser = async (args) => {
            receivedArgs = args;

            return {
                rows: [],
                total: 0,
            };
        };

        const service = new ListNotificationsService(adapter);

        await service.list({
            userId: 'user-1',
            page: 1,
            limit: 500,
        });

        assert.deepEqual(receivedArgs, {
            userId: 'user-1',
            unreadOnly: false,
            skip: 0,
            take: 100,
        });
    });
});

// -----------------------------------------------------------------------------
// MarkNotificationReadService
// -----------------------------------------------------------------------------

describe('MarkNotificationReadService', () => {
    it('passes the user ID and notification ID to the adapter', async () => {
        const adapter = createAdapter();

        let receivedArgs:
            | { userId: string; notificationId: string }
            | undefined;

        adapter.markRead = async (args) => {
            receivedArgs = args;
            return true;
        };

        const service = new MarkNotificationReadService(adapter);

        await service.execute({
            userId: 'user-1',
            notificationId: 'notification-1',
        });

        assert.deepEqual(receivedArgs, {
            userId: 'user-1',
            notificationId: 'notification-1',
        });
    });

    it('throws 404 when the notification is missing or belongs to another user', async () => {
        const adapter = createAdapter();

        // The adapter returns false when the notification
        // does not belong to the requesting user or does not exist.
        adapter.markRead = async () => false;

        const service = new MarkNotificationReadService(adapter);

        await assert.rejects(
            service.execute({
                userId: 'user-2',
                notificationId: 'notification-1',
            }),
            (error: unknown) =>
                error instanceof NotFoundException &&
                error.getStatus() === 404,
        );
    });
});

// -----------------------------------------------------------------------------
// MarkAllNotificationsReadService
// -----------------------------------------------------------------------------

describe('MarkAllNotificationsReadService', () => {
    it('passes only the specified user ID to the adapter', async () => {
        const adapter = createAdapter();

        let receivedArgs: { userId: string } | undefined;

        adapter.markAllRead = async (args) => {
            receivedArgs = args;
        };

        const service = new MarkAllNotificationsReadService(adapter);

        await service.execute('user-2');

        assert.deepEqual(receivedArgs, {
            userId: 'user-2',
        });
    });
});
