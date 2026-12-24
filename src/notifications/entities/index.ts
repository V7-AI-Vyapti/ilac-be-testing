import { buildEntitySchema } from '@vyapti/core';
import { Notification } from './notification.entity';

const entitySchemas = [buildEntitySchema(Notification)];

export { Notification, entitySchemas };
