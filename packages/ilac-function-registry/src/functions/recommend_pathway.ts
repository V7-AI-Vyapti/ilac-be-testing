import type { FunctionDefinition } from '@vyapti/core/function-library';
import { loadPathwayContext } from './pathway_context.js';
import {
    RECORDS_RETURN,
    loadRows,
    readId,
    readText,
    requireDataSource,
    type Row,
} from './rows.js';

type Edge = {
    to: string;
    weeks: number;
};

type SearchNode = {
    code: string;
    weeks: number;
    score: number;
    path: string[];
};

const recommendPathwayDefinition: FunctionDefinition = {
    function_name: 'recommend_pathway',
    function_description:
        'Recommend the quickest skill route. The search does not change a record.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'from_code', attribute_data_type: 'string', order: 2 },
        { attribute_name: 'to_code', attribute_data_type: 'string', order: 3 },
        {
            attribute_name: 'counselling_id',
            attribute_data_type: 'number',
            order: 4,
        },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

function levelByCode(rows: Row[]): Map<string, number> {
    const levels = new Map<string, number>();

    for (const row of rows) {
        levels.set(
            readText(row, 'qualification_code'),
            readId(row, 'nsqf_level'),
        );
    }

    return levels;
}

function edgesByCode(rows: Row[]): Map<string, Edge[]> {
    const edges = new Map<string, Edge[]>();

    for (const row of rows) {
        const from = readText(row, 'from_code');
        const list = edges.get(from) ?? [];
        list.push({
            to: readText(row, 'to_code'),
            weeks: readId(row, 'weeks'),
        });
        edges.set(from, list);
    }

    return edges;
}

function minWeeksByLevel(links: Row[], levels: Map<string, number>): Map<string, number> {
    const mins = new Map<string, number>();

    for (const link of links) {
        const fromLevel = levels.get(readText(link, 'from_code')) ?? 0;
        const toLevel = levels.get(readText(link, 'to_code')) ?? 0;

        if (toLevel !== fromLevel + 1) {
            continue;
        }

        const key = `${fromLevel}-${toLevel}`;
        const weeks = readId(link, 'weeks');
        const current = mins.get(key);

        if (current === undefined || weeks < current) {
            mins.set(key, weeks);
        }
    }

    return mins;
}

function heuristic(
    code: string,
    goalLevel: number,
    levels: Map<string, number>,
    mins: Map<string, number>,
): number {
    let level = levels.get(code) ?? 0;
    let weeks = 0;

    while (level < goalLevel) {
        const step = mins.get(`${level}-${level + 1}`);

        if (step === undefined) {
            return weeks;
        }

        weeks += step;
        level += 1;
    }

    return weeks;
}

function takeBest(open: SearchNode[]): SearchNode {
    let bestIndex = 0;

    for (let index = 1; index < open.length; index += 1) {
        if (open[index].score < open[bestIndex].score) {
            bestIndex = index;
        }
    }

    const best = open[bestIndex];
    open.splice(bestIndex, 1);
    return best;
}

function stepsForPath(path: string[], links: Row[]): Row[] {
    const steps: Row[] = [];

    for (let index = 0; index < path.length - 1; index += 1) {
        const fromCode = path[index];
        const toCode = path[index + 1];
        let weeks = 0;
        let method = '';

        for (const link of links) {
            if (
                readText(link, 'from_code') === fromCode &&
                readText(link, 'to_code') === toCode
            ) {
                weeks = readId(link, 'weeks');
                method = readText(link, 'method');
                break;
            }
        }

        steps.push({
            from_code: fromCode,
            to_code: toCode,
            weeks,
            method,
        });
    }

    return steps;
}

async function recommend_pathway(args: {
    dataSource: unknown;
    from_code: unknown;
    to_code: unknown;
    counselling_id: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const counsellingId = readId(
        { counselling_id: args.counselling_id },
        'counselling_id',
    );
    let fromCode = readText({ from_code: args.from_code }, 'from_code');
    let toCode = readText({ to_code: args.to_code }, 'to_code');

    if (counsellingId > 0 && (!fromCode || !toCode)) {
        const context = await loadPathwayContext({
            dataSource,
            counsellingId,
        });
        fromCode = fromCode || readText(context, 'from_code');
        toCode = toCode || readText(context, 'to_code');
    }

    const qualifications = await loadRows(dataSource, 'qualification');
    const links = await loadRows(dataSource, 'skill_link');
    const levels = levelByCode(qualifications);
    const edges = edgesByCode(links);
    const goalLevel = levels.get(toCode);

    if (!levels.has(fromCode) || goalLevel === undefined) {
        throw new Error('from_code and to_code must be qualifications');
    }

    const mins = minWeeksByLevel(links, levels);
    const open: SearchNode[] = [
        {
            code: fromCode,
            weeks: 0,
            score: heuristic(fromCode, goalLevel, levels, mins),
            path: [fromCode],
        },
    ];
    const seen = new Set<string>();

    while (open.length > 0) {
        const current = takeBest(open);

        if (seen.has(current.code)) {
            continue;
        }

        seen.add(current.code);

        if (current.code === toCode) {
            return [
                {
                    counselling_id: counsellingId > 0 ? counsellingId : null,
                    from_code: fromCode,
                    to_code: toCode,
                    path: current.path.join(' → '),
                    weeks: current.weeks,
                    confirmed: 'no',
                    steps: stepsForPath(current.path, links),
                },
            ];
        }

        const nextEdges = edges.get(current.code) ?? [];

        for (const edge of nextEdges) {
            if (seen.has(edge.to)) {
                continue;
            }

            const weeks = current.weeks + edge.weeks;
            open.push({
                code: edge.to,
                weeks,
                score: weeks + heuristic(edge.to, goalLevel, levels, mins),
                path: [...current.path, edge.to],
            });
        }
    }

    throw new Error('no pathway reaches the goal');
}

export { recommend_pathway, recommendPathwayDefinition };
