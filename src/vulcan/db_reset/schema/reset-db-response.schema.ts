import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const ResetDbResponseSchema = z.object({
    fixture_file_count: z.number().int().min(0),
});

class ResetDbResponseDto extends createZodDto(ResetDbResponseSchema) {}

type ResetDbResponse = z.infer<typeof ResetDbResponseSchema>;

export { ResetDbResponseDto, ResetDbResponseSchema, type ResetDbResponse };
