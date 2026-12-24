import type { FunctionDefinition } from '@vyapti/core/function-library';
import { loadPathwayContext } from './pathway_context.js';
import {
    RECORDS_RETURN,
    readId,
    requireDataSource,
    type Row,
} from './rows.js';

const readPathwayContextDefinition: FunctionDefinition = {
    function_name: 'read_pathway_context',
    function_description:
        'Read the candidate facts and mapped skill codes for one counselling case.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'counselling_id',
            attribute_data_type: 'number',
            order: 2,
        },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function read_pathway_context(args: {
    dataSource: unknown;
    counselling_id: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const counsellingId = readId(
        { counselling_id: args.counselling_id },
        'counselling_id',
    );

    return [
        await loadPathwayContext({
            dataSource,
            counsellingId,
        }),
    ];
}

export { read_pathway_context, readPathwayContextDefinition };
