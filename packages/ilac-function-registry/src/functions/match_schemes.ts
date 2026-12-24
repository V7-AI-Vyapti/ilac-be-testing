import type { FunctionDefinition } from '@vyapti/core/function-library';
import type { EngineRecommendation } from '@vyapti/rule-engine';
import type { DataSource } from 'typeorm';
import { buildHouseholdFacts } from './household_facts.js';
import {
    RECORDS_RETURN,
    loadRows,
    readId,
    readText,
    requireDataSource,
    toRow,
    workerOrThrow,
    type Row,
} from './rows.js';
import { runRulePack } from './rule_engine_pack.js';

const SCHEME_ENTITY = 'scheme';
const SCHEME_PACK_SCOPE_KEY = 'ilac_scheme_eligibility';
const SCHEME_PACK_SCOPE_STEP = 'household_baseline';

const matchSchemesDefinition: FunctionDefinition = {
    function_name: 'match_schemes',
    function_description:
        'Return the schemes the household rule engine recommends for this worker.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'worker_id', attribute_data_type: 'number', order: 2 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function match_schemes(args: {
    dataSource: unknown;
    worker_id: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const workerId = readId({ worker_id: args.worker_id }, 'worker_id');

    return matchSchemes({ dataSource, workerId });
}

async function matchSchemes(args: {
    dataSource: DataSource;
    workerId: number;
}): Promise<Row[]> {
    const worker = await workerOrThrow(args.dataSource, args.workerId);

    return schemeRowsForWorker(args.dataSource, args.workerId, worker);
}

async function schemeRowsForWorker(
    dataSource: DataSource,
    workerId: number,
    worker: Row,
): Promise<Row[]> {
    const schemes = await loadRows(dataSource, SCHEME_ENTITY);

    const matched = await matchSchemesFromRules(dataSource, workerId, worker, schemes);

    if (matched !== null) {
        return matched;
    }

    return schemes;
}

async function matchSchemesFromRules(
    dataSource: DataSource,
    workerId: number,
    worker: Row,
    schemes: Row[],
): Promise<Row[] | null> {
    try {
        const dependents = await loadDependents(dataSource, workerId);
        const facts = buildHouseholdFacts(worker, dependents);

        const result = await runRulePack(dataSource, {
            scopeKey: SCHEME_PACK_SCOPE_KEY,
            scopeStep: SCHEME_PACK_SCOPE_STEP,
            facts,
        });

        if (!result) {
            console.warn(
                `[match_schemes] worker_id=${workerId}: rule engine pack '${SCHEME_PACK_SCOPE_KEY}' missing or has no rules — returning full scheme catalog`,
            );
            return null;
        }

        return schemeRowsForRecommendations(schemes, result.recommendations);
    } catch (error) {
        console.warn(
            `[match_schemes] worker_id=${workerId}: rule engine evaluation failed (${error instanceof Error ? error.message : String(error)}) — returning full scheme catalog`,
        );
        return null;
    }
}

async function loadDependents(
    dataSource: DataSource,
    workerId: number,
): Promise<Row[]> {
    const { getEntityWithName } = await import('@vyapti/core');
    const model = getEntityWithName('dependent', dataSource);
    const rows = await model.filter({ worker_id: workerId });
    return rows.map(function toDependent(row: unknown): Row {
        return toRow(row);
    });
}

function schemeRowsForRecommendations(
    schemes: Row[],
    recommendations: EngineRecommendation[],
): Row[] {
    const byCode = new Map<string, Row>();

    for (const scheme of schemes) {
        const code = readText(scheme, 'scheme_code');
        if (code) {
            byCode.set(code, scheme);
        }
    }

    if (byCode.size === 0) {
        console.warn(
            `[match_schemes] scheme catalog has no scheme_code values — returning full scheme catalog`,
        );
        return schemes;
    }

    const matched: Row[] = [];
    const seen = new Set<string>();

    for (const recommendation of recommendations) {
        if (recommendation.status !== 'active') {
            continue;
        }

        const schemeId = recommendation.payload?.schemeId;
        const code = typeof schemeId === 'string' ? schemeId : null;

        if (!code || seen.has(code)) {
            continue;
        }

        const scheme = byCode.get(code);

        if (!scheme) {
            continue;
        }

        seen.add(code);
        matched.push({
            ...scheme,
            member: recommendation.payload?.member ?? null,
            reason: recommendation.reason ?? null,
        });
    }

    matched.sort(function byRank(left: Row, right: Row): number {
        const leftRank = typeof left.rank === 'number' ? left.rank : 9999;
        const rightRank = typeof right.rank === 'number' ? right.rank : 9999;
        return leftRank - rightRank;
    });

    return matched;
}

export { match_schemes, matchSchemesDefinition };
