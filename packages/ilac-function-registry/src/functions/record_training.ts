import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    RECORDS_RETURN,
    readId,
    readText,
    requireDataSource,
    rowOrThrow,
    updateRow,
    type Row,
} from './rows.js';

const recordTrainingDefinition: FunctionDefinition = {
    function_name: 'record_training',
    function_description:
        'Record voluntary training on a placement. The placement does not depend on it.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'placement_id', attribute_data_type: 'number', order: 2 },
        { attribute_name: 'training', attribute_data_type: 'string', order: 3 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function record_training(args: {
    dataSource: unknown;
    placement_id: unknown;
    training: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const placementId = readId(
        { placement_id: args.placement_id },
        'placement_id',
    );
    const training = readText({ training: args.training }, 'training');
    const placement = await rowOrThrow(dataSource, 'placement', placementId);

    if (!training) {
        throw new Error('training is required');
    }

    await updateRow(dataSource, 'placement', placementId, { training });
    placement.training = training;
    return [placement];
}

export { record_training, recordTrainingDefinition };
