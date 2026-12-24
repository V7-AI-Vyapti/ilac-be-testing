import type { CspInput, CspVariable } from '../types.js';

type DomainMap = Record<string, string[]>;

function cloneDomains(domains: DomainMap): DomainMap {
    const copy: DomainMap = {};
    for (const id of Object.keys(domains)) {
        copy[id] = domains[id].slice();
    }
    return copy;
}

function initialDomains(input: CspInput): DomainMap {
    const domains: DomainMap = {};
    for (const variable of input.variables) {
        domains[variable.id] = uniqueValues(
            intersect(variable.allowedValues, input.valueOrder),
        );
    }
    return domains;
}

function uniqueValues(values: string[]): string[] {
    const seen = new Set<string>();
    const unique: string[] = [];
    for (const value of values) {
        if (seen.has(value)) {
            continue;
        }
        seen.add(value);
        unique.push(value);
    }
    return unique;
}

function intersect(left: string[], right: string[]): string[] {
    const allowed = new Set(right);
    const kept: string[] = [];
    for (const value of left) {
        if (allowed.has(value)) {
            kept.push(value);
        }
    }
    return kept;
}

function removeValue(domains: DomainMap, variableId: string, value: string): boolean {
    const current = domains[variableId];
    if (!current) {
        return false;
    }
    const next: string[] = [];
    let removed = false;
    for (const item of current) {
        if (item === value) {
            removed = true;
            continue;
        }
        next.push(item);
    }
    domains[variableId] = next;
    return removed;
}

function variableById(
    variables: CspVariable[],
    id: string,
): CspVariable | null {
    for (const variable of variables) {
        if (variable.id === id) {
            return variable;
        }
    }
    return null;
}

function valueIndex(valueOrder: string[], value: string): number {
    for (let i = 0; i < valueOrder.length; i += 1) {
        if (valueOrder[i] === value) {
            return i;
        }
    }
    return -1;
}

function allAssigned(domains: DomainMap): boolean {
    for (const id of Object.keys(domains)) {
        if (domains[id].length !== 1) {
            return false;
        }
    }
    return true;
}

function hasEmptyDomain(domains: DomainMap): boolean {
    for (const id of Object.keys(domains)) {
        if (domains[id].length === 0) {
            return true;
        }
    }
    return false;
}

function assignmentFromDomains(domains: DomainMap): Record<string, string> {
    const assignment: Record<string, string> = {};
    for (const id of Object.keys(domains)) {
        assignment[id] = domains[id][0];
    }
    return assignment;
}

export {
    allAssigned,
    assignmentFromDomains,
    cloneDomains,
    hasEmptyDomain,
    initialDomains,
    removeValue,
    valueIndex,
    variableById,
};
export type { DomainMap };
