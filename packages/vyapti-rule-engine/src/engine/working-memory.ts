import {
    FACT_SOURCE_TYPES,
    FACT_STATES,
} from '../rule-engine.constants.js';
import type { FactMap, WorkingFact } from '../types/engine.types.js';
import { valuesEqual } from './values.js';

function isMatchable(fact: WorkingFact): boolean {
    return (
        fact.state === FACT_STATES.ACTIVE || fact.state === FACT_STATES.REVIVED
    );
}

function snapshotFacts(facts: WorkingFact[]): FactMap {
    const snapshot: FactMap = {};
    for (const fact of facts) {
        if (isMatchable(fact)) {
            snapshot[fact.factKey] = fact.value;
        }
    }
    return snapshot;
}

function findMatchable(
    facts: WorkingFact[],
    factKey: string,
): WorkingFact | null {
    for (const fact of facts) {
        if (fact.factKey === factKey && isMatchable(fact)) {
            return fact;
        }
    }
    return null;
}

function findActiveByGroup(
    facts: WorkingFact[],
    groupKey: 'contradictionGroup' | 'mutuallyExclusiveGroup',
    group: string,
): WorkingFact[] {
    const matches: WorkingFact[] = [];
    for (const fact of facts) {
        if (isMatchable(fact) && fact[groupKey] === group) {
            matches.push(fact);
        }
    }
    return matches;
}

function closedFactMap(facts: WorkingFact[]): FactMap {
    return snapshotFacts(facts);
}

function derivedFactMap(facts: WorkingFact[]): FactMap {
    const derived: FactMap = {};
    for (const fact of facts) {
        if (
            isMatchable(fact) &&
            fact.sourceType === FACT_SOURCE_TYPES.DERIVED
        ) {
            derived[fact.factKey] = fact.value;
        }
    }
    return derived;
}

function sameFactValue(fact: WorkingFact, value: unknown): boolean {
    return valuesEqual(fact.value, value);
}

function supportIsActive(args: {
    facts: WorkingFact[];
    supportingFacts: string[];
}): boolean {
    for (const key of args.supportingFacts) {
        if (!findMatchable(args.facts, key)) {
            return false;
        }
    }
    return true;
}

export {
    closedFactMap,
    derivedFactMap,
    findActiveByGroup,
    findMatchable,
    isMatchable,
    sameFactValue,
    snapshotFacts,
    supportIsActive,
};
