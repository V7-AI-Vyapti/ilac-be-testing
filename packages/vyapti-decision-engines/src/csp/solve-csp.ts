import {
    CSP_TRACE_EVENTS,
    DEFAULT_OWNER_LIMIT_PER_VALUE,
} from '../constants.js';
import type {
    CspConflict,
    CspInput,
    CspReason,
    CspRelaxation,
    CspResult,
    EngineTraceEvent,
} from '../types.js';
import {
    allAssigned,
    assignmentFromDomains,
    cloneDomains,
    hasEmptyDomain,
    initialDomains,
    type DomainMap,
} from './domains.js';
import { propagate } from './propagate.js';

function solveCsp(input: CspInput): CspResult {
    const trace: EngineTraceEvent[] = [];
    const ownerLimitPerValue =
        input.resources.ownerLimitPerValue ?? DEFAULT_OWNER_LIMIT_PER_VALUE;
    const capacities = copyCapacities(input);
    const domains = initialDomains(input);
    recordInitialDomains(input, domains, trace);
    applyHardRules({ input, domains, capacities, trace });

    const propagated = propagate({
        input,
        domains,
        capacities,
        ownerLimitPerValue,
        trace,
    });
    if (!propagated.ok || hasEmptyDomain(domains)) {
        return infeasibleResult({
            input,
            capacities,
            prunedValues: propagated.prunedValues,
            conflicts: collectConflicts(input, propagated.conflicts),
            triedCount: 0,
            trace,
        });
    }
    return finishCsp({
        input,
        domains,
        capacities,
        ownerLimitPerValue,
        prunedValues: propagated.prunedValues,
        conflicts: propagated.conflicts,
        trace,
    });
}

function finishCsp(args: {
    input: CspInput;
    domains: DomainMap;
    capacities: Record<string, number>;
    ownerLimitPerValue: number;
    prunedValues: CspResult['prunedValues'];
    conflicts: CspConflict[];
    trace: EngineTraceEvent[];
}): CspResult {
    if (allAssigned(args.domains)) {
        return propagationSuccess(args);
    }
    const search = backtrack({
        input: args.input,
        domains: args.domains,
        capacities: args.capacities,
        ownerLimitPerValue: args.ownerLimitPerValue,
        trace: args.trace,
        triedCount: 0,
    });
    if (search.assignment) {
        return feasibleResult({
            input: args.input,
            assignment: search.assignment,
            prunedValues: args.prunedValues,
            triedCount: search.triedCount,
            trace: args.trace,
        });
    }
    return infeasibleResult({
        input: args.input,
        capacities: args.capacities,
        prunedValues: args.prunedValues,
        conflicts: collectConflicts(args.input, args.conflicts),
        triedCount: search.triedCount,
        trace: args.trace,
    });
}

function propagationSuccess(args: {
    input: CspInput;
    domains: DomainMap;
    prunedValues: CspResult['prunedValues'];
    trace: EngineTraceEvent[];
}): CspResult {
    const assignment = assignmentFromDomains(args.domains);
    args.trace.push({
        event: CSP_TRACE_EVENTS.MRV_ORDER,
        detail: { solvedByPropagation: true },
    });
    args.trace.push({
        event: CSP_TRACE_EVENTS.ASSIGN,
        detail: { assignment, triedCount: 0 },
    });
    return feasibleResult({
        input: args.input,
        assignment,
        prunedValues: args.prunedValues,
        triedCount: 0,
        trace: args.trace,
    });
}

function feasibleResult(args: {
    input: CspInput;
    assignment: Record<string, string>;
    prunedValues: CspResult['prunedValues'];
    triedCount: number;
    trace: EngineTraceEvent[];
}): CspResult {
    return {
        feasible: true,
        assignment: args.assignment,
        reasons: buildReasons(args.input, args.assignment, args.prunedValues),
        triedCount: args.triedCount,
        prunedValues: args.prunedValues,
        conflicts: [],
        relaxation: null,
        trace: args.trace,
    };
}

function copyCapacities(input: CspInput): Record<string, number> {
    const capacities: Record<string, number> = {};
    for (const value of input.valueOrder) {
        const listed = input.resources.capacityByValue[value];
        capacities[value] = listed ?? Number.POSITIVE_INFINITY;
    }
    return capacities;
}

function recordInitialDomains(
    input: CspInput,
    domains: DomainMap,
    trace: EngineTraceEvent[],
): void {
    for (const variable of input.variables) {
        trace.push({
            event: CSP_TRACE_EVENTS.DOMAIN_CUT,
            detail: {
                variableId: variable.id,
                domain: domains[variable.id],
            },
        });
    }
}

function applyHardRules(args: {
    input: CspInput;
    domains: DomainMap;
    capacities: Record<string, number>;
    trace: EngineTraceEvent[];
}): void {
    const rules = args.input.hardRules ?? [];
    for (const rule of rules) {
        if (rule.kind === 'capacity') {
            args.capacities[rule.value] = rule.capacity;
            args.trace.push({
                event: CSP_TRACE_EVENTS.DOMAIN_CUT,
                detail: { kind: rule.kind, value: rule.value, capacity: rule.capacity },
            });
            continue;
        }
        for (const variable of args.input.variables) {
            if (variable.owner !== rule.owner) {
                continue;
            }
            const next: string[] = [];
            for (const value of args.domains[variable.id]) {
                if (value !== rule.value) {
                    next.push(value);
                }
            }
            if (next.length !== args.domains[variable.id].length) {
                args.trace.push({
                    event: CSP_TRACE_EVENTS.DOMAIN_CUT,
                    detail: {
                        variableId: variable.id,
                        removed: rule.value,
                        rule: rule.kind,
                    },
                });
            }
            args.domains[variable.id] = next;
        }
    }
}

function backtrack(args: {
    input: CspInput;
    domains: DomainMap;
    capacities: Record<string, number>;
    ownerLimitPerValue: number;
    trace: EngineTraceEvent[];
    triedCount: number;
}): { assignment: Record<string, string> | null; triedCount: number } {
    if (allAssigned(args.domains)) {
        return {
            assignment: assignmentFromDomains(args.domains),
            triedCount: args.triedCount,
        };
    }
    const variableId = pickMrv(args.input, args.domains);
    args.trace.push({
        event: CSP_TRACE_EVENTS.MRV_ORDER,
        detail: { variableId, domain: args.domains[variableId] },
    });
    const values = orderValues(args.domains[variableId], args.input.valueOrder);
    let triedCount = args.triedCount;
    for (const value of values) {
        triedCount += 1;
        args.trace.push({
            event: CSP_TRACE_EVENTS.BACKTRACK,
            detail: { variableId, value, triedCount },
        });
        const nextDomains = cloneDomains(args.domains);
        nextDomains[variableId] = [value];
        const propagated = propagate({
            input: args.input,
            domains: nextDomains,
            capacities: args.capacities,
            ownerLimitPerValue: args.ownerLimitPerValue,
            trace: args.trace,
        });
        if (!propagated.ok || hasEmptyDomain(nextDomains)) {
            continue;
        }
        const nested = backtrack({
            input: args.input,
            domains: nextDomains,
            capacities: args.capacities,
            ownerLimitPerValue: args.ownerLimitPerValue,
            trace: args.trace,
            triedCount,
        });
        triedCount = nested.triedCount;
        if (nested.assignment) {
            return nested;
        }
    }
    return { assignment: null, triedCount };
}

function pickMrv(input: CspInput, domains: DomainMap): string {
    let chosen = input.variables[0].id;
    let best = Number.POSITIVE_INFINITY;
    for (const variable of input.variables) {
        const size = domains[variable.id].length;
        if (size > 1 && size < best) {
            best = size;
            chosen = variable.id;
        }
    }
    return chosen;
}

function orderValues(domain: string[], valueOrder: string[]): string[] {
    const ordered: string[] = [];
    for (const value of valueOrder) {
        if (domain.includes(value)) {
            ordered.push(value);
        }
    }
    return ordered;
}

function buildReasons(
    input: CspInput,
    assignment: Record<string, string>,
    prunedValues: Array<{ variableId: string; value: string; rule: string }>,
): CspReason[] {
    const reasons: CspReason[] = [];
    for (const variable of input.variables) {
        const value = assignment[variable.id];
        reasons.push({
            variableId: variable.id,
            value,
            reason: reasonFor(variable.id, value, variable.allowedValues, prunedValues),
        });
    }
    return reasons;
}

function reasonFor(
    variableId: string,
    value: string,
    allowedValues: string[],
    prunedValues: Array<{ variableId: string; value: string; rule: string }>,
): string {
    if (allowedValues.length === 1) {
        return `Domain is ${value} only.`;
    }
    const pruned: string[] = [];
    for (const item of prunedValues) {
        if (item.variableId === variableId) {
            pruned.push(`${item.value} removed by ${item.rule}`);
        }
    }
    if (pruned.length === 0) {
        return `Assigned ${value}.`;
    }
    return `${pruned.join('. ')}. Assigned ${value}.`;
}

function collectConflicts(
    input: CspInput,
    found: CspConflict[],
): CspConflict[] {
    const conflicts = found.slice();
    if (hasConflictRule(conflicts, 'matching')) {
        return uniqueConflicts(conflicts);
    }
    const rules = input.hardRules ?? [];
    for (const rule of rules) {
        if (rule.kind === 'unavailable_owner') {
            conflicts.push({
                rule: 'unavailable_owner',
                detail: `${rule.owner} unavailable ${rule.value}`,
            });
        }
    }
    if (!hasConflictRule(conflicts, 'capacity')) {
        const tight = tightestListedCapacity(input);
        if (tight) {
            conflicts.push({
                rule: 'capacity',
                detail: `${tight.value} capacity is ${tight.capacity}`,
            });
        }
    }
    for (const variable of input.variables) {
        if (!variable.predecessor) {
            continue;
        }
        conflicts.push({
            rule: 'precedence',
            detail: `${variable.id} after ${variable.predecessor}`,
        });
    }
    if (conflicts.length === 0) {
        conflicts.push({
            rule: 'infeasible',
            detail: 'No assignment satisfies the hard constraints',
        });
    }
    return uniqueConflicts(conflicts);
}

function hasConflictRule(conflicts: CspConflict[], rule: string): boolean {
    for (const conflict of conflicts) {
        if (conflict.rule === rule) {
            return true;
        }
    }
    return false;
}

function tightestListedCapacity(
    input: CspInput,
): { value: string; capacity: number } | null {
    let chosen: { value: string; capacity: number } | null = null;
    for (const value of input.valueOrder) {
        const capacity = input.resources.capacityByValue[value];
        if (capacity === undefined) {
            continue;
        }
        if (!chosen || capacity < chosen.capacity) {
            chosen = { value, capacity };
        }
    }
    return chosen;
}

function uniqueConflicts(conflicts: CspConflict[]): CspConflict[] {
    const seen = new Set<string>();
    const unique: CspConflict[] = [];
    for (const conflict of conflicts) {
        const key = `${conflict.rule}:${conflict.detail}`;
        if (seen.has(key)) {
            continue;
        }
        seen.add(key);
        unique.push(conflict);
    }
    return unique;
}

function infeasibleResult(args: {
    input: CspInput;
    capacities: Record<string, number>;
    prunedValues: CspResult['prunedValues'];
    conflicts: CspConflict[];
    triedCount: number;
    trace: EngineTraceEvent[];
}): CspResult {
    const relaxation = suggestRelaxation(args.input, args.capacities, args.conflicts);
    args.trace.push({
        event: CSP_TRACE_EVENTS.INFEASIBLE,
        detail: { conflicts: args.conflicts },
    });
    if (relaxation) {
        args.trace.push({
            event: CSP_TRACE_EVENTS.RELAXATION,
            detail: relaxation,
        });
    }
    return {
        feasible: false,
        assignment: null,
        reasons: [],
        triedCount: args.triedCount,
        prunedValues: args.prunedValues,
        conflicts: args.conflicts,
        relaxation,
        trace: args.trace,
    };
}

function suggestRelaxation(
    input: CspInput,
    capacities: Record<string, number>,
    conflicts: CspConflict[],
): CspRelaxation | null {
    if (hasConflictRule(conflicts, 'matching')) {
        return null;
    }
    for (const conflict of conflicts) {
        if (conflict.rule !== 'capacity') {
            continue;
        }
        for (const value of input.valueOrder) {
            if (!conflict.detail.includes(value)) {
                continue;
            }
            const from = capacities[value] ?? 0;
            return {
                kind: 'capacity',
                value,
                from,
                to: from + 1,
                authorisedBy: 'officer',
            };
        }
    }
    const tight = tightestCapacity(input, capacities);
    if (!tight) {
        return null;
    }
    return {
        kind: 'capacity',
        value: tight.value,
        from: tight.capacity,
        to: tight.capacity + 1,
        authorisedBy: 'officer',
    };
}

function tightestCapacity(
    input: CspInput,
    capacities: Record<string, number>,
): { value: string; capacity: number } | null {
    let chosen: { value: string; capacity: number } | null = null;
    for (const value of input.valueOrder) {
        const capacity = capacities[value];
        if (!Number.isFinite(capacity)) {
            continue;
        }
        if (!chosen || capacity < chosen.capacity) {
            chosen = { value, capacity };
        }
    }
    return chosen;
}

export { solveCsp };
