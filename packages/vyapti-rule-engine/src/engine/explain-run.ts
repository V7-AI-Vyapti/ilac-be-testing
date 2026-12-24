import { FACT_SOURCE_TYPES, RECOMMENDATION_STATUS } from '../rule-engine.constants.js';
import type {
    EngineRun,
    Justification,
    ScenarioExpect,
    TraceEvent,
    WorkingFact,
} from '../types/engine.types.js';
import { valuesEqual } from './values.js';

function explainFact(args: {
    run: EngineRun;
    factKey: string;
}): {
    factKey: string;
    value: unknown;
    state: string | null;
    sourceType: string | null;
    chain: Justification[];
    events: TraceEvent[];
} | null {
    const fact = findWorkingFact(args.run.workingFacts, args.factKey);
    if (!fact) {
        return null;
    }
    return {
        factKey: fact.factKey,
        value: fact.value,
        state: fact.state,
        sourceType: fact.sourceType,
        chain: buildFactChain(args.run, fact.factKey),
        events: filterFactEvents(args.run.traces, fact.factKey),
    };
}

function explainRecommendation(args: {
    run: EngineRun;
    code: string;
}): {
    code: string;
    rank: number | null;
    status: string;
    ruleName: string | null;
    priority: number;
    supportingFacts: string[];
    factChain: Justification[];
    events: TraceEvent[];
} | null {
    const recommendation = findRecommendation(args.run, args.code);
    if (!recommendation) {
        return null;
    }
    const factChain: Justification[] = [];
    for (const factKey of recommendation.supportingFacts) {
        const chain = buildFactChain(args.run, factKey);
        for (const item of chain) {
            factChain.push(item);
        }
    }
    return {
        code: recommendation.code,
        rank: recommendation.rank,
        status: recommendation.status,
        ruleName: recommendation.ruleName,
        priority: recommendation.priority,
        supportingFacts: recommendation.supportingFacts,
        factChain,
        events: filterRecommendationEvents(args.run.traces, args.code),
    };
}

function verifyRunOutput(args: {
    run: EngineRun;
    expect: ScenarioExpect;
}): { verified: boolean; mismatches: Array<{ path: string; expected: unknown; actual: unknown }> } {
    const mismatches: Array<{
        path: string;
        expected: unknown;
        actual: unknown;
    }> = [];
    const derived = args.run.derivedFacts ?? {};
    if (args.expect.facts) {
        for (const key of Object.keys(args.expect.facts)) {
            if (!valuesEqual(derived[key], args.expect.facts[key])) {
                mismatches.push({
                    path: `derivedFacts.${key}`,
                    expected: args.expect.facts[key],
                    actual: derived[key] ?? null,
                });
            }
        }
    }
    if (args.expect.absentFacts) {
        for (const key of args.expect.absentFacts) {
            if (Object.prototype.hasOwnProperty.call(derived, key)) {
                mismatches.push({
                    path: `absentFacts.${key}`,
                    expected: null,
                    actual: derived[key],
                });
            }
        }
    }
    if (args.expect.flagCodes) {
        const actual = flagCodes(args.run);
        if (!sameStringList(actual, args.expect.flagCodes)) {
            mismatches.push({
                path: 'flagCodes',
                expected: args.expect.flagCodes,
                actual,
            });
        }
    }
    const activeCodes = activeRecommendationCodes(args.run);
    if (args.expect.recommendationCodes) {
        if (!sameStringList(activeCodes, args.expect.recommendationCodes)) {
            mismatches.push({
                path: 'recommendationCodes',
                expected: args.expect.recommendationCodes,
                actual: activeCodes,
            });
        }
    }
    if (args.expect.topRecommendation) {
        const top = activeCodes[0] ?? null;
        if (top !== args.expect.topRecommendation) {
            mismatches.push({
                path: 'topRecommendation',
                expected: args.expect.topRecommendation,
                actual: top,
            });
        }
    }
    return {
        verified: mismatches.length === 0,
        mismatches,
    };
}

function buildFactChain(run: EngineRun, factKey: string): Justification[] {
    const chain: Justification[] = [];
    walkFact(run, factKey, chain, new Set<string>());
    return chain;
}

function walkFact(
    run: EngineRun,
    factKey: string,
    chain: Justification[],
    seen: Set<string>,
): void {
    if (seen.has(factKey)) {
        return;
    }
    seen.add(factKey);
    const fact = findWorkingFact(run.workingFacts, factKey);
    if (!fact) {
        return;
    }
    chain.push({
        fact: fact.factKey,
        value: fact.value,
        ruleId: fact.ruleId,
        ruleName: fact.ruleName,
        supportingFacts: fact.supportingFacts,
    });
    if (fact.sourceType === FACT_SOURCE_TYPES.INPUT) {
        return;
    }
    for (const supporting of fact.supportingFacts) {
        walkFact(run, supporting, chain, seen);
    }
}

function findWorkingFact(
    facts: WorkingFact[],
    factKey: string,
): WorkingFact | null {
    let fallback: WorkingFact | null = null;
    for (const fact of facts) {
        if (fact.factKey !== factKey) {
            continue;
        }
        if (fact.state === 'ACTIVE' || fact.state === 'REVIVED') {
            return fact;
        }
        fallback = fact;
    }
    return fallback;
}

function findRecommendation(run: EngineRun, code: string) {
    for (const item of run.recommendations) {
        if (item.code === code && item.status === RECOMMENDATION_STATUS.ACTIVE) {
            return item;
        }
    }
    for (const item of run.recommendations) {
        if (item.code === code) {
            return item;
        }
    }
    return null;
}

function filterFactEvents(events: TraceEvent[], factKey: string): TraceEvent[] {
    const kept: TraceEvent[] = [];
    for (const event of events) {
        if (event.factKey === factKey) {
            kept.push(event);
        }
    }
    return kept;
}

function filterRecommendationEvents(
    events: TraceEvent[],
    code: string,
): TraceEvent[] {
    const kept: TraceEvent[] = [];
    for (const event of events) {
        if (event.recommendationCode === code) {
            kept.push(event);
        }
    }
    return kept;
}

function flagCodes(run: EngineRun): string[] {
    const codes: string[] = [];
    for (const flag of run.flags) {
        codes.push(flag.code);
    }
    return codes;
}

function activeRecommendationCodes(run: EngineRun): string[] {
    const codes: string[] = [];
    for (const item of run.recommendations) {
        if (item.status === RECOMMENDATION_STATUS.ACTIVE) {
            codes.push(item.code);
        }
    }
    return codes;
}

function sameStringList(left: string[], right: string[]): boolean {
    if (left.length !== right.length) {
        return false;
    }
    for (let i = 0; i < left.length; i += 1) {
        if (left[i] !== right[i]) {
            return false;
        }
    }
    return true;
}

export { explainFact, explainRecommendation, verifyRunOutput };
