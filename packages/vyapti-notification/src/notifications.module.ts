
import {
    type DynamicModule,
    Module,
    type Provider,
} from '@nestjs/common';
import {
    NOTIFICATIONS_MODULE_OPTIONS,
    NOTIFICATIONS_PERSISTENCE_ADAPTER,
} from './notifications.tokens.js';
import type {
    NotificationsModuleAsyncOptions,
    NotificationsModuleRootOptions,
} from './types/notifications.types.js';
import { CreateNotificationService } from './services/create-notification.service.js';
import { ListNotificationsService } from './services/list-notifications.service.js';
import { MarkNotificationReadService } from './services/mark-notification-read.service.js';
import { MarkAllNotificationsReadService } from './services/mark-all-notifications-read.service.js';
import { NotificationsController } from './controller/notifications.controller.js';
import { applyControllerPath } from './utils/apply-controller-path.util.js';

const NOTIFICATIONS_ROOT_OPTIONS = Symbol(
    'NOTIFICATIONS_ROOT_OPTIONS',
);

@Module({})
export class NotificationsModule {
    static forRoot(
        options: NotificationsModuleRootOptions,
    ): DynamicModule {
        return this.buildModule({
            routePrefix: options.routePrefix,
            optionsProvider: {
                provide: NOTIFICATIONS_MODULE_OPTIONS,
                useValue: options,
            },
            persistenceProvider: {
                provide: NOTIFICATIONS_PERSISTENCE_ADAPTER,
                useValue: options.persistence,
            },
        });
    }

    static forRootAsync(
        options: NotificationsModuleAsyncOptions,
    ): DynamicModule {
        return this.buildModule({
            routePrefix: options.routePrefix,
            extraImports: options.imports,
            extraProviders: [
                {
                    provide: NOTIFICATIONS_ROOT_OPTIONS,
                    inject: options.inject ?? [],
                    useFactory: options.useFactory,
                },
            ],
            optionsProvider: {
                provide: NOTIFICATIONS_MODULE_OPTIONS,
                inject: [NOTIFICATIONS_ROOT_OPTIONS],
                useFactory: (
                    rootOptions: NotificationsModuleRootOptions,
                ) => ({
                    ...rootOptions,
                    routePrefix: options.routePrefix,
                }),
            },
            persistenceProvider: {
                provide: NOTIFICATIONS_PERSISTENCE_ADAPTER,
                inject: [NOTIFICATIONS_ROOT_OPTIONS],
                useFactory: (
                    rootOptions: NotificationsModuleRootOptions,
                ) => rootOptions.persistence,
            },
        });
    }

    private static buildModule(args: {
        routePrefix: string;
        optionsProvider: Provider;
        persistenceProvider: Provider;
        extraProviders?: Provider[];
        extraImports?: DynamicModule['imports'];
    }): DynamicModule {

        applyControllerPath({
            controllers: [NotificationsController],
            path: args.routePrefix,
        });
        return {
            module: NotificationsModule,
            imports: [...(args.extraImports ?? [])],
            controllers: [NotificationsController],
            providers: [
                ...(args.extraProviders ?? []),
                args.optionsProvider,
                args.persistenceProvider,
                CreateNotificationService,
                ListNotificationsService,
                MarkNotificationReadService,
                MarkAllNotificationsReadService,
            ],
            exports: [
                CreateNotificationService,
                ListNotificationsService,
                MarkNotificationReadService,
                MarkAllNotificationsReadService,
                NOTIFICATIONS_PERSISTENCE_ADAPTER,
            ],
        };
    }
}
