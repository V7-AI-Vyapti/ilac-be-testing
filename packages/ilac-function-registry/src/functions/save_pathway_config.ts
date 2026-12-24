import { getEntityWithName } from '@vyapti/core';
import type { FunctionDefinition } from '@vyapti/core/function-library';
import { assemblePathwayConfig } from './read_pathway_config.js';
import {
    PATHWAY_CODE,
    upsertEngineConfiguration,
} from './counselling_engine.js';
import { asObjectList } from './counselling_slots.js';
import {
    RECORDS_RETURN,
    createRow,
    loadRows,
    readId,
    readText,
    requireDataSource,
    type Row,
} from './rows.js';

const savePathwayConfigDefinition: FunctionDefinition = {
    function_name: 'save_pathway_config',
    function_description:
        'Replace the skill catalogue, mapping rules, and search settings.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'qualifications',
            attribute_data_type: 'object[]',
            order: 2,
        },
        {
            attribute_name: 'skill_links',
            attribute_data_type: 'object[]',
            order: 3,
        },
        {
            attribute_name: 'start_rules',
            attribute_data_type: 'object[]',
            order: 4,
        },
        {
            attribute_name: 'goal_rules',
            attribute_data_type: 'object[]',
            order: 5,
        },
        { attribute_name: 'algorithm', attribute_data_type: 'string', order: 6 },
        {
            attribute_name: 'heuristic_mode',
            attribute_data_type: 'string',
            order: 7,
        },
        { attribute_name: 'compare', attribute_data_type: 'boolean', order: 8 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function replaceEntityRows(args: {
    dataSource: ReturnType<typeof requireDataSource>;
    entityName: string;
    idField: string;
    rows: Row[];
}): Promise<void> {
    const model = getEntityWithName(args.entityName, args.dataSource);
    const existing = await loadRows(args.dataSource, args.entityName);

    for (const row of existing) {
        await model.deleteByPk(readId(row, args.idField));
    }

    for (const row of args.rows) {
        await createRow(args.dataSource, args.entityName, row);
    }
}

async function save_pathway_config(args: {
    dataSource: unknown;
    qualifications: unknown;
    skill_links: unknown;
    start_rules: unknown;
    goal_rules: unknown;
    algorithm: unknown;
    heuristic_mode: unknown;
    compare: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const qualifications: Row[] = [];
    const links: Row[] = [];
    const startRules: Row[] = [];
    const goalRules: Row[] = [];

    for (const row of asObjectList(args.qualifications)) {
        qualifications.push({
            qualification_code: readText(row, 'qualification_code'),
            name: readText(row, 'name'),
            nsqf_level: readId(row, 'nsqf_level'),
        });
    }

    for (const row of asObjectList(args.skill_links)) {
        links.push({
            from_code: readText(row, 'from_code'),
            to_code: readText(row, 'to_code'),
            weeks: readId(row, 'weeks'),
            method: readText(row, 'method'),
        });
    }

    for (const row of asObjectList(args.start_rules)) {
        startRules.push({
            candidate_kind: readText(row, 'candidate_kind'),
            education: readText(row, 'education'),
            trade: readText(row, 'trade'),
            from_code: readText(row, 'from_code'),
        });
    }

    for (const row of asObjectList(args.goal_rules)) {
        goalRules.push({
            interest: readText(row, 'interest'),
            to_code: readText(row, 'to_code'),
        });
    }

    await replaceEntityRows({
        dataSource,
        entityName: 'qualification',
        idField: 'qualification_id',
        rows: qualifications,
    });
    await replaceEntityRows({
        dataSource,
        entityName: 'skill_link',
        idField: 'skill_link_id',
        rows: links,
    });
    await replaceEntityRows({
        dataSource,
        entityName: 'pathway_start_rule',
        idField: 'pathway_start_rule_id',
        rows: startRules,
    });
    await replaceEntityRows({
        dataSource,
        entityName: 'pathway_goal_rule',
        idField: 'pathway_goal_rule_id',
        rows: goalRules,
    });
    await upsertEngineConfiguration({
        dataSource,
        code: PATHWAY_CODE,
        kind: 'search',
        title: 'Skill pathway',
        solverSettings: {
            valueOrder: [],
            ownerLimitPerValue: 1,
            heuristicMode:
                readText(
                    { heuristic_mode: args.heuristic_mode },
                    'heuristic_mode',
                ) || 'levelClimb',
            compare: args.compare !== false,
            algorithm:
                readText({ algorithm: args.algorithm }, 'algorithm') || 'astar',
        },
    });

    return [await assemblePathwayConfig(dataSource)];
}

export { save_pathway_config, savePathwayConfigDefinition };
