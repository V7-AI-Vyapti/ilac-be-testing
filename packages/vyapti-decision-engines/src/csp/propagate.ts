import { CSP_TRACE_EVENTS } from '../constants.js';
import type {
    CspInput,
    CspPrunedValue,
    CspVariable,
    EngineTraceEvent,
} from '../types.js';
import {
    type DomainMap,
    removeValue,
    valueIndex,
    variableById,
} from './domains.js';
import { maximumMatching } from './matching.js';

type PropagateResult = {
    ok: boolean;
    prunedValues: CspPrunedValue[];
    conflicts: Array<{ rule: string; detail: string }>;
};

function propagate(args: {
    input: CspInput;
    domains: DomainMap;
    capacities: Record<string, number>;
    ownerLimitPerValue: number;
    trace: EngineTraceEvent[];
}): PropagateResult {
    const prunedValues: CspPrunedValue[] = [];
    const conflicts: Array<{ rule: string; detail: string }> = [];
    let changed = true;
    while (changed) {
        changed = false;
        const prunedBefore = prunedValues.length;
        if (!runAc3(args, prunedValues)) {
            conflicts.push({
                rule: 'ac3',
                detail: 'Arc consistency emptied a domain',
            });
            return { ok: false, prunedValues, conflicts };
        }
        if (prunedValues.length > prunedBefore) {
            changed = true;
        }
        const matching = enforceOwnerMatching(args);
        if (!matching.ok) {
            conflicts.push(matching.conflict);
            return { ok: false, prunedValues, conflicts };
        }
        const cardinality = enforceCardinality(args, prunedValues);
        if (!cardinality.ok) {
            conflicts.push(cardinality.conflict);
            return { ok: false, prunedValues, conflicts };
        }
        if (cardinality.pruned) {
            changed = true;
        }
    }
    return { ok: true, prunedValues, conflicts };
}

function runAc3(
    args: {
        input: CspInput;
        domains: DomainMap;
        trace: EngineTraceEvent[];
    },
    prunedValues: CspPrunedValue[],
): boolean {
    const queue = binaryArcs(args.input.variables);
    while (queue.length > 0) {
        const arc = queue.shift();
        if (!arc) {
            break;
        }
        const pruned = revise(args, arc.from, arc.to, arc.kind);
        if (pruned.length === 0) {
            continue;
        }
        for (const value of pruned) {
            prunedValues.push({
                variableId: arc.from,
                value,
                rule: 'ac3',
            });
            args.trace.push({
                event: CSP_TRACE_EVENTS.AC3_PRUNE,
                detail: { variableId: arc.from, value, against: arc.to },
            });
        }
        if (args.domains[arc.from].length === 0) {
            return false;
        }
        const neighbors = binaryArcs(args.input.variables);
        for (const neighbor of neighbors) {
            if (neighbor.to === arc.from && neighbor.from !== arc.to) {
                queue.push(neighbor);
            }
        }
    }
    return true;
}

function revise(
    args: {
        input: CspInput;
        domains: DomainMap;
    },
    fromId: string,
    toId: string,
    kind: 'owner' | 'precedence',
): string[] {
    const pruned: string[] = [];
    const fromDomain = args.domains[fromId].slice();
    for (const value of fromDomain) {
        if (hasSupport(args, fromId, toId, value, kind)) {
            continue;
        }
        removeValue(args.domains, fromId, value);
        pruned.push(value);
    }
    return pruned;
}

function hasSupport(
    args: {
        input: CspInput;
        domains: DomainMap;
    },
    fromId: string,
    toId: string,
    value: string,
    kind: 'owner' | 'precedence',
): boolean {
    const otherDomain = args.domains[toId];
    for (const other of otherDomain) {
        if (kind === 'owner' && other !== value) {
            return true;
        }
        if (kind === 'precedence') {
            const fromIndex = valueIndex(args.input.valueOrder, value);
            const toIndex = valueIndex(args.input.valueOrder, other);
            const fromVar = variableById(args.input.variables, fromId);
            if (fromVar?.predecessor === toId && fromIndex > toIndex) {
                return true;
            }
            const toVar = variableById(args.input.variables, toId);
            if (toVar?.predecessor === fromId && toIndex > fromIndex) {
                return true;
            }
        }
    }
    return false;
}

function binaryArcs(
    variables: CspVariable[],
): Array<{ from: string; to: string; kind: 'owner' | 'precedence' }> {
    const arcs: Array<{ from: string; to: string; kind: 'owner' | 'precedence' }> =
        [];
    for (const left of variables) {
        for (const right of variables) {
            if (left.id === right.id) {
                continue;
            }
            if (left.owner === right.owner) {
                arcs.push({ from: left.id, to: right.id, kind: 'owner' });
            }
            if (left.predecessor === right.id || right.predecessor === left.id) {
                arcs.push({ from: left.id, to: right.id, kind: 'precedence' });
            }
        }
    }
    return arcs;
}

function enforceOwnerMatching(args: {
    input: CspInput;
    domains: DomainMap;
    ownerLimitPerValue: number;
    trace: EngineTraceEvent[];
}):
    | { ok: true }
    | { ok: false; conflict: { rule: string; detail: string } } {
    const owners = uniqueOwners(args.input.variables);
    for (const owner of owners) {
        const owned = variablesForOwner(args.input.variables, owner);
        const values = unionDomains(owned, args.domains);
        const slots: string[] = [];
        for (const value of values) {
            for (let i = 0; i < args.ownerLimitPerValue; i += 1) {
                slots.push(`${value}#${i}`);
            }
        }
        const matched = maximumMatching({
            left: ownedIds(owned),
            right: slots,
            canMatch: function canOwnerTake(variableId, slot) {
                const value = slot.split('#')[0];
                return args.domains[variableId].includes(value);
            },
        });
        args.trace.push({
            event: CSP_TRACE_EVENTS.ALL_DIFFERENT,
            detail: { owner, matched, needed: owned.length },
        });
        if (matched < owned.length) {
            return {
                ok: false,
                conflict: {
                    rule: 'matching',
                    detail: `${owner} has ${owned.length} sessions and only ${values.length} available values`,
                },
            };
        }
    }
    return { ok: true };
}

function enforceCardinality(
    args: {
        input: CspInput;
        domains: DomainMap;
        capacities: Record<string, number>;
        trace: EngineTraceEvent[];
    },
    prunedValues: CspPrunedValue[],
):
    | { ok: true; pruned: boolean }
    | { ok: false; pruned: boolean; conflict: { rule: string; detail: string } } {
    let pruned = false;
    for (const value of args.input.valueOrder) {
        const capacity = args.capacities[value] ?? 0;
        const mustTake = variablesThatMustTake(args.domains, value);
        args.trace.push({
            event: CSP_TRACE_EVENTS.CARDINALITY,
            detail: { value, capacity, mustTake: mustTake.length },
        });
        if (mustTake.length > capacity) {
            return {
                ok: false,
                pruned,
                conflict: {
                    rule: 'capacity',
                    detail: `${value} capacity is ${capacity}`,
                },
            };
        }
        if (mustTake.length < capacity) {
            continue;
        }
        for (const variable of args.input.variables) {
            if (mustTake.includes(variable.id)) {
                continue;
            }
            if (!args.domains[variable.id].includes(value)) {
                continue;
            }
            removeValue(args.domains, variable.id, value);
            prunedValues.push({
                variableId: variable.id,
                value,
                rule: 'cardinality',
            });
            pruned = true;
            if (args.domains[variable.id].length === 0) {
                return {
                    ok: false,
                    pruned,
                    conflict: {
                        rule: 'capacity',
                        detail: `${value} capacity is ${capacity}`,
                    },
                };
            }
        }
    }
    return { ok: true, pruned };
}

function uniqueOwners(variables: CspVariable[]): string[] {
    const owners: string[] = [];
    for (const variable of variables) {
        if (!owners.includes(variable.owner)) {
            owners.push(variable.owner);
        }
    }
    return owners;
}

function variablesForOwner(
    variables: CspVariable[],
    owner: string,
): CspVariable[] {
    const owned: CspVariable[] = [];
    for (const variable of variables) {
        if (variable.owner === owner) {
            owned.push(variable);
        }
    }
    return owned;
}

function ownedIds(variables: CspVariable[]): string[] {
    const ids: string[] = [];
    for (const variable of variables) {
        ids.push(variable.id);
    }
    return ids;
}

function unionDomains(variables: CspVariable[], domains: DomainMap): string[] {
    const values: string[] = [];
    for (const variable of variables) {
        for (const value of domains[variable.id]) {
            if (!values.includes(value)) {
                values.push(value);
            }
        }
    }
    return values;
}

function variablesThatMustTake(domains: DomainMap, value: string): string[] {
    const ids: string[] = [];
    for (const id of Object.keys(domains)) {
        if (domains[id].length === 1 && domains[id][0] === value) {
            ids.push(id);
        }
    }
    return ids;
}

export { propagate };
