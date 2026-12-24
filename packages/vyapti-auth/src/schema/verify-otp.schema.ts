import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const VerifyOtpRequestSchema = z.object({
    mobile: z.string(),
    otp: z.string(),
});

class VerifyOtpRequestDto extends createZodDto(VerifyOtpRequestSchema) {}

type VerifyOtpRequestInput = z.infer<typeof VerifyOtpRequestSchema>;

export { VerifyOtpRequestDto, VerifyOtpRequestSchema };
export type { VerifyOtpRequestInput };
