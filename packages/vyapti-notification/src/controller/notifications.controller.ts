// import { Body, Controller } from '@nestjs/common';
// import { buildEndpoint } from '@vyapti/core/custom_api';
// import {
//     apiSuccess,
//     type ApiSuccessResponse,
// } from '@vyapti/core/custom_api_response';
// import {
//     API_METHOD_TYPES,
//     HTTP_STATUS_CODES,
//     NOTIFICATIONS_MESSAGES,
//     NOTIFICATIONS_TAGS,
// } from '../notifications.constants.js';
// import { CreateNotificationRequestDto } from '../schema/create-notification.schema.js';
// import { CreateNotificationService } from '../services/create-notification.service.js';
// import type { NotificationRecord } from '../types/notifications.types.js';

// @Controller()
// class NotificationsController {
//     constructor(
//         private readonly createNotificationService: CreateNotificationService,
//     ) {}

//     @buildEndpoint({
//         method: API_METHOD_TYPES.POST,
//         path: '/',
//         tags: NOTIFICATIONS_TAGS,
//         responses: {
//             [HTTP_STATUS_CODES.CREATED]:
//                 NOTIFICATIONS_MESSAGES.NOTIFICATION_CREATED,
//             [HTTP_STATUS_CODES.BAD_REQUEST]:
//                 NOTIFICATIONS_MESSAGES.UNAUTHORIZED,
//         },
//     })
//     async create(
//         @Body() payload: CreateNotificationRequestDto,
//     ): Promise<ApiSuccessResponse<NotificationRecord>> {
//         const notification =
//             await this.createNotificationService.create({
//                 userId: payload.userId,
//                 projectId: payload.projectId ?? null,
//                 kind: payload.kind,
//                 title: payload.title,
//                 body: payload.body,
//                 resourceType: payload.resourceType ?? null,
//                 resourceId: payload.resourceId ?? null,
//             });

//         return apiSuccess(notification, {
//             message: NOTIFICATIONS_MESSAGES.NOTIFICATION_CREATED,
//         });
//     }
// }

// export { NotificationsController };

import {
    Controller,
    Get,
    Post,
    Param,
    Query,
    Req,
    UnauthorizedException,
} from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    buildPaginationMeta,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import {
    API_METHOD_TYPES,
    HTTP_STATUS_CODES,
    NOTIFICATIONS_MESSAGES,
    NOTIFICATIONS_TAGS,
} from '../notifications.constants.js';
import { ListNotificationsQueryDto } from '../schema/list-notifications-query.schema.js';
import { NotificationIdParamsDto } from '../schema/notification-id-params.schema.js';
import { ListNotificationsService } from '../services/list-notifications.service.js';
import { MarkNotificationReadService } from '../services/mark-notification-read.service.js';
import { MarkAllNotificationsReadService } from '../services/mark-all-notifications-read.service.js';
import type {
    ListNotificationsResult,
    NotificationRecord,
} from '../types/notifications.types.js';

type NotificationsRequest = {
    user?: {
        id: string;
    };
};

@Controller()
class NotificationsController {
    constructor(
        private readonly listNotificationsService: ListNotificationsService,
        private readonly markNotificationReadService: MarkNotificationReadService,
        private readonly markAllNotificationsReadService: MarkAllNotificationsReadService,
    ) {}

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/',
        tags: NOTIFICATIONS_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]:
                NOTIFICATIONS_MESSAGES.NOTIFICATIONS_FETCHED,
            [HTTP_STATUS_CODES.UNAUTHORIZED]:
                NOTIFICATIONS_MESSAGES.UNAUTHORIZED,
        },
    })
    async list(
        @Req() request: NotificationsRequest,
        @Query() query: ListNotificationsQueryDto,
    ): Promise<ApiSuccessResponse<NotificationRecord[]>> {
        const userId = request.user?.id;

        if (!userId) {
            throw new UnauthorizedException(
                NOTIFICATIONS_MESSAGES.UNAUTHORIZED,
            );
        }

        const result: ListNotificationsResult =
            await this.listNotificationsService.list({
                userId,
                page: query.page,
                limit: query.limit,
                unreadOnly: query.unread ?? false,
            });

        return apiSuccess(result.rows, {
            message: NOTIFICATIONS_MESSAGES.NOTIFICATIONS_FETCHED,
            meta: buildPaginationMeta(query.page, query.limit, result.total),
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/:notificationId/read',
        tags: NOTIFICATIONS_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]:
                NOTIFICATIONS_MESSAGES.NOTIFICATION_MARKED_READ,
            [HTTP_STATUS_CODES.UNAUTHORIZED]:
                NOTIFICATIONS_MESSAGES.UNAUTHORIZED,
            [HTTP_STATUS_CODES.NOT_FOUND]:
                NOTIFICATIONS_MESSAGES.NOTIFICATION_NOT_FOUND,
        },
    })
    async markRead(
        @Req() request: NotificationsRequest,
        @Param() params: NotificationIdParamsDto,
    ): Promise<ApiSuccessResponse<null>> {
        const userId = request.user?.id;

        if (!userId) {
            throw new UnauthorizedException(
                NOTIFICATIONS_MESSAGES.UNAUTHORIZED,
            );
        }

        await this.markNotificationReadService.execute({
            userId,
            notificationId: String(params.notificationId),
        });

        return apiSuccess(null, {
            message: NOTIFICATIONS_MESSAGES.NOTIFICATION_MARKED_READ,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/read-all',
        tags: NOTIFICATIONS_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]:
                NOTIFICATIONS_MESSAGES.NOTIFICATIONS_MARKED_READ,
            [HTTP_STATUS_CODES.UNAUTHORIZED]:
                NOTIFICATIONS_MESSAGES.UNAUTHORIZED,
        },
    })
    async markAllRead(
        @Req() request: NotificationsRequest,
    ): Promise<ApiSuccessResponse<null>> {
        const userId = request.user?.id;

        if (!userId) {
            throw new UnauthorizedException(
                NOTIFICATIONS_MESSAGES.UNAUTHORIZED,
            );
        }

        await this.markAllNotificationsReadService.execute(userId);

        return apiSuccess(null, {
            message: NOTIFICATIONS_MESSAGES.NOTIFICATIONS_MARKED_READ,
        });
    }
}

export { NotificationsController };
