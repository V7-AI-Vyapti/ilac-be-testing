import {
    BadRequestException,
    ConflictException,
    InternalServerErrorException,
    NotFoundException,
} from '@nestjs/common';

type EngineErrorStatus =
    | 'bad_request'
    | 'not_found'
    | 'conflict'
    | 'internal';

function throwEngineError(args: {
    status: EngineErrorStatus;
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
    if (args.status === 'internal') {
        throw new InternalServerErrorException(body);
    }
    throw new BadRequestException(body);
}

export { throwEngineError };
