import {
    ResetDbResponseSchema,
    type ResetDbResponse,
} from '../schema/reset-db-response.schema';

function serializeResetDb(fixtureFileCount: number): ResetDbResponse {
    return ResetDbResponseSchema.parse({
        fixture_file_count: fixtureFileCount,
    });
}

export { serializeResetDb };
