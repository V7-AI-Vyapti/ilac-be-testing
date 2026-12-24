import type { FunctionDefinition } from '@vyapti/core/function-library';
import { counsellingOrThrow } from './counselling_case.js';
import { loadPathwayContext } from './pathway_context.js';
import {
    RECORDS_RETURN,
    readId,
    readText,
    requireDataSource,
    updateRow,
    type Row,
} from './rows.js';

const savePathwayFactsDefinition: FunctionDefinition = {
    function_name: 'save_pathway_facts',
    function_description:
        'Save interests, constraints, and optional skill codes on a counselling case.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'counselling_id',
            attribute_data_type: 'number',
            order: 2,
        },
        { attribute_name: 'interests', attribute_data_type: 'string', order: 3 },
        {
            attribute_name: 'constraints',
            attribute_data_type: 'string',
            order: 4,
        },
        { attribute_name: 'from_code', attribute_data_type: 'string', order: 5 },
        { attribute_name: 'to_code', attribute_data_type: 'string', order: 6 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function save_pathway_facts(args: {
    dataSource: unknown;
    counselling_id: unknown;
    interests: unknown;
    constraints: unknown;
    from_code: unknown;
    to_code: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const counsellingId = readId(
        { counselling_id: args.counselling_id },
        'counselling_id',
    );
    await counsellingOrThrow({ dataSource, counsellingId });
    await updateRow(dataSource, 'counselling', counsellingId, {
        interests: readText({ interests: args.interests }, 'interests'),
        constraints: readText({ constraints: args.constraints }, 'constraints'),
        from_code: readText({ from_code: args.from_code }, 'from_code'),
        to_code: readText({ to_code: args.to_code }, 'to_code'),
    });

    return [await loadPathwayContext({ dataSource, counsellingId })];
}

export { save_pathway_facts, savePathwayFactsDefinition };
