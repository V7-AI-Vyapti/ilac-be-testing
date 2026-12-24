import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const SendOtpRequestSchema = z.object({
    mobile: z.string(),
});

class SendOtpRequestDto extends createZodDto(SendOtpRequestSchema) {}

type SendOtpRequestInput = z.infer<typeof SendOtpRequestSchema>;

export { SendOtpRequestDto, SendOtpRequestSchema };
export type { SendOtpRequestInput };
