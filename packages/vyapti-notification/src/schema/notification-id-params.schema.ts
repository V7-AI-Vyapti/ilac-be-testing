import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const NotificationIdParamsSchema = z.object({
    notificationId: z.coerce.number().int().min(1),
});

export class NotificationIdParamsDto extends createZodDto(
    NotificationIdParamsSchema,
) {}
