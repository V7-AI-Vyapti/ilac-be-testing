import { Module } from '@nestjs/common';
import { NotificationsModule } from '@vyapti/notifications';
import { GENERATED_NOTIFICATIONS_CONFIG } from './notifications.config';
import { createGeneratedNotificationsPersistenceAdapter } from './persistence/generated-notifications-persistence.adapter';

@Module({
    imports: [
        NotificationsModule.forRoot({
            routePrefix: GENERATED_NOTIFICATIONS_CONFIG.ROUTE_PREFIX,
            persistence: createGeneratedNotificationsPersistenceAdapter(),
            liveStream: false,
        }),
    ],
})
class GeneratedNotificationsModule {}

export { GeneratedNotificationsModule };
