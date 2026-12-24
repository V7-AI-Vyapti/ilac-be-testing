import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ListNotificationsQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    unread: z
        .enum(['true', 'false'])
        .optional()
        .transform((value) => value === 'true'),
});

export class ListNotificationsQueryDto extends createZodDto(
    ListNotificationsQuerySchema,
) {}
