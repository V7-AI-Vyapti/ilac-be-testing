
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { NOTIFICATIONS_FIELD_LIMITS } from '../notifications.constants.js';

const CreateNotificationSchema = z.object({
    userId: z.string().trim().min(1),

    projectId: z.string().trim().min(1).nullable().optional(),

    kind: z
        .string()
        .trim()
        .min(1)
        .max(NOTIFICATIONS_FIELD_LIMITS.KIND),

    title: z
        .string()
        .trim()
        .min(1)
        .max(NOTIFICATIONS_FIELD_LIMITS.TITLE),

    body: z.string().trim().min(1),

    resourceType: z
        .string()
        .trim()
        .min(1)
        .max(NOTIFICATIONS_FIELD_LIMITS.RESOURCE_TYPE)
        .optional()
        .nullable(),

    resourceId: z
        .string()
        .trim()
        .min(1)
        .max(NOTIFICATIONS_FIELD_LIMITS.RESOURCE_ID)
        .optional()
        .nullable(),
});

class CreateNotificationRequestDto extends createZodDto(
    CreateNotificationSchema,
) {}

type CreateNotificationSchemaType = z.infer<
    typeof CreateNotificationSchema
>;

export {
    CreateNotificationSchema,
    CreateNotificationRequestDto,
    type CreateNotificationSchemaType,
};
