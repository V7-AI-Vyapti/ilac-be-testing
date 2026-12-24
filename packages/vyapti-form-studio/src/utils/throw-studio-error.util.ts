import {
    BadRequestException,
    ConflictException,
    NotFoundException,
} from '@nestjs/common';

type StudioErrorStatus = 'bad_request' | 'not_found' | 'conflict';

function throwStudioError(args: {
    status: StudioErrorStatus;
    code: string;
    message: string;
    details?: unknown;
}): never {
    const body = {
        message: args.message,
        code: args.code,
        details: args.details ?? null,
    };
    if (args.status === 'not_found') {
        throw new NotFoundException(body);
    }
    if (args.status === 'conflict') {
        throw new ConflictException(body);
    }
    throw new BadRequestException(body);
}

export { throwStudioError };
