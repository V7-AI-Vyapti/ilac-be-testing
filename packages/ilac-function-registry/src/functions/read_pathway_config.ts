import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    PATHWAY_CODE,
    ensurePathwayEngine,
    solverSettingsOf,
} from './counselling_engine.js';
import {
    RECORDS_RETURN,
    createRow,
    loadRows,
    readId,
    readText,
    requireDataSource,
    type Row,
} from './rows.js';

const readPathwayConfigDefinition: FunctionDefinition = {
    function_name: 'read_pathway_config',
    function_description:
        'Read the skill catalogue, mapping rules, and search settings.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function seedDefaultRules(
    dataSource: ReturnType<typeof requireDataSource>,
): Promise<void> {
    const startRules = await loadRows(dataSource, 'pathway_start_rule');
    const goalRules = await loadRows(dataSource, 'pathway_goal_rule');

    if (startRules.length === 0) {
        await createRow(dataSource, 'pathway_start_rule', {
            candidate_kind: 'dependent',
            education: 'Class 10',
            trade: '',
            from_code: 'S',
        });
        await createRow(dataSource, 'pathway_start_rule', {
            candidate_kind: 'worker',
            education: '',
            trade: 'Mason',
            from_code: 'S',
        });
    }

    if (goalRules.length === 0) {
        await createRow(dataSource, 'pathway_goal_rule', {
            interest: 'Bar bending',
            to_code: 'G',
        });
        await createRow(dataSource, 'pathway_goal_rule', {
            interest: 'Electronics',
            to_code: 'G',
        });
    }
}

async function assemblePathwayConfig(
    dataSource: ReturnType<typeof requireDataSource>,
): Promise<Row> {
    await seedDefaultRules(dataSource);
    const engine = await ensurePathwayEngine(dataSource);
    const settings = solverSettingsOf(engine);
    const qualifications = await loadRows(dataSource, 'qualification');
    const links = await loadRows(dataSource, 'skill_link');
    const startRules = await loadRows(dataSource, 'pathway_start_rule');
    const goalRules = await loadRows(dataSource, 'pathway_goal_rule');
    const qualificationRows: Row[] = [];
    const linkRows: Row[] = [];
    const startRows: Row[] = [];
    const goalRows: Row[] = [];

    for (const row of qualifications) {
        qualificationRows.push({
            qualification_code: readText(row, 'qualification_code'),
            name: readText(row, 'name'),
            nsqf_level: readId(row, 'nsqf_level'),
        });
    }

    for (const row of links) {
        linkRows.push({
            from_code: readText(row, 'from_code'),
            to_code: readText(row, 'to_code'),
            weeks: readId(row, 'weeks'),
            method: readText(row, 'method'),
        });
    }

    for (const row of startRules) {
        startRows.push({
            candidate_kind: readText(row, 'candidate_kind'),
            education: readText(row, 'education'),
            trade: readText(row, 'trade'),
            from_code: readText(row, 'from_code'),
        });
    }

    for (const row of goalRules) {
        goalRows.push({
            interest: readText(row, 'interest'),
            to_code: readText(row, 'to_code'),
        });
    }

    return {
        configuration_code: PATHWAY_CODE,
        kind: 'search',
        algorithm: readText(settings, 'algorithm') || 'astar',
        heuristic_mode: readText(settings, 'heuristicMode') || 'levelClimb',
        compare: settings.compare !== false,
        qualifications: qualificationRows,
        skill_links: linkRows,
        start_rules: startRows,
        goal_rules: goalRows,
    };
}

async function read_pathway_config(args: {
    dataSource: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    return [await assemblePathwayConfig(dataSource)];
}

export {
    assemblePathwayConfig,
    read_pathway_config,
    readPathwayConfigDefinition,
};
