import { getEntityWithName } from '@vyapti/core';
import { caseView, rowFromEntity } from './counselling_case.js';
import { readId, requireDataSource, type Row } from './rows.js';

const COUNSELLING_RELATIONS = {
    worker_id: true,
    dependent_id: true,
} as const;

async function read_counselling_case(args: {
    dataSource: unknown;
    counselling_id: unknown;
}): Promise<Row | null> {
    const dataSource = requireDataSource(args.dataSource);
    const counsellingId = readId(
        { counselling_id: args.counselling_id },
        'counselling_id',
    );
    const model = getEntityWithName('counselling', dataSource);
    const row = await model.getByPk(counsellingId, {
        relations: COUNSELLING_RELATIONS,
    });

    if (!row) {
        return null;
    }

    return caseView({
        dataSource,
        counselling: rowFromEntity(row),
    });
}

export { read_counselling_case };
