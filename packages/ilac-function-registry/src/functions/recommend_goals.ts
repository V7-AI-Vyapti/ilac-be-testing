import type { FunctionDefinition } from '@vyapti/core/function-library';
import type { EngineRecommendation } from '@vyapti/rule-engine';
import { getEntityWithName } from '@vyapti/core';
import type { DataSource } from 'typeorm';
import { buildHouseholdFacts } from './household_facts.js';
import {
    RECORDS_RETURN,
    readId,
    requireDataSource,
    toRow,
    workerOrThrow,
    type Row,
} from './rows.js';
import { runRulePack } from './rule_engine_pack.js';

const GOALS_PACK_SCOPE_KEY = 'ilac_household_goals';
const GOALS_PACK_SCOPE_STEP = 'development_plan';

const recommendGoalsDefinition: FunctionDefinition = {
    function_name: 'recommend_goals',
    function_description:
        'Return the household development-plan goals the rule engine recommends for this worker.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'worker_id', attribute_data_type: 'number', order: 2 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function recommend_goals(args: {
    dataSource: unknown;
    worker_id: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const workerId = readId({ worker_id: args.worker_id }, 'worker_id');
    const worker = await workerOrThrow(dataSource, workerId);

    return recommendGoals({ dataSource, workerId, worker });
}

async function recommendGoals(args: {
    dataSource: DataSource;
    workerId: number;
    worker: Row;
}): Promise<Row[]> {
    try {
        const dependents = await loadDependents(args.dataSource, args.workerId);
        const facts = buildHouseholdFacts(args.worker, dependents);

        const result = await runRulePack(args.dataSource, {
            scopeKey: GOALS_PACK_SCOPE_KEY,
            scopeStep: GOALS_PACK_SCOPE_STEP,
            facts,
        });

        if (!result) {
            console.warn(
                `[recommend_goals] worker_id=${args.workerId}: rule engine pack '${GOALS_PACK_SCOPE_KEY}' missing or has no rules — returning no goals`,
            );
            return [];
        }

        return goalRowsForRecommendations(result.recommendations);
    } catch (error) {
        console.warn(
            `[recommend_goals] worker_id=${args.workerId}: rule engine evaluation failed (${error instanceof Error ? error.message : String(error)}) — returning no goals`,
        );
        return [];
    }
}

async function loadDependents(
    dataSource: DataSource,
    workerId: number,
): Promise<Row[]> {
    const model = getEntityWithName('dependent', dataSource);
    const rows = await model.filter({ worker_id: workerId });
    return rows.map(function toDependent(row: unknown): Row {
        return toRow(row);
    });
}

function goalRowsForRecommendations(
    recommendations: EngineRecommendation[],
): Row[] {
    const goals: Row[] = [];
    const seen = new Set<string>();

    for (const recommendation of recommendations) {
        if (recommendation.status !== 'active') {
            continue;
        }

        const code = recommendation.code;

        if (!code || seen.has(code)) {
            continue;
        }

        seen.add(code);
        goals.push({
            code,
            title: recommendation.title,
            category: recommendation.category,
            member:
                typeof recommendation.payload?.member === 'string'
                    ? recommendation.payload.member
                    : null,
            reason: recommendation.reason,
            priority: recommendation.priority,
        });
    }

    goals.sort(function byRank(left: Row, right: Row): number {
        const leftRank =
            typeof left.priority === 'number' ? left.priority : 9999;
        const rightRank =
            typeof right.priority === 'number' ? right.priority : 9999;
        return leftRank - rightRank;
    });

    return goals;
}

export { recommend_goals, recommendGoalsDefinition };
