import type { CspHardRule, CspInput, SearchInput } from '../types.js';
import type {
    EngineCapacity,
    EngineConfiguration,
    EngineConstraint,
} from '../types/engine.types.js';

function applyEngineConfigurationToCsp(args: {
    engineConfiguration: EngineConfiguration;
    constraints: EngineConstraint[];
    capacities: EngineCapacity[];
    payload: Record<string, unknown>;
}): CspInput {
    const input = args.payload as unknown as CspInput;
    const capacityByValue = copyCapacities(input.resources?.capacityByValue);
    for (const capacity of args.capacities) {
        capacityByValue[capacity.capacitySlot] = capacity.capacity;
    }
    const hardRules = copyHardRules(input.hardRules);
    for (const constraint of args.constraints) {
        if (!constraint.enabled || constraint.hardness !== 'hard') {
            continue;
        }
        const rule = hardRuleFromConstraint(constraint);
        if (rule) {
            hardRules.push(rule);
        }
    }
    return {
        variables: input.variables,
        valueOrder:
            args.engineConfiguration.solverSettings.valueOrder.length > 0
                ? args.engineConfiguration.solverSettings.valueOrder
                : input.valueOrder,
        resources: {
            ownerLimitPerValue:
                args.engineConfiguration.solverSettings.ownerLimitPerValue ??
                input.resources?.ownerLimitPerValue,
            capacityByValue,
        },
        hardRules,
    };
}

function applyEngineConfigurationToSearch(args: {
    engineConfiguration: EngineConfiguration;
    payload: Record<string, unknown>;
}): SearchInput {
    const input = args.payload as unknown as SearchInput;
    return {
        nodes: input.nodes,
        edges: input.edges,
        start: input.start,
        goal: input.goal,
        heuristicMode:
            input.heuristicMode ??
            args.engineConfiguration.solverSettings.heuristicMode,
        heuristic: input.heuristic,
        compare: input.compare ?? args.engineConfiguration.solverSettings.compare,
    };
}

function copyCapacities(
    source: Record<string, number> | undefined,
): Record<string, number> {
    const copy: Record<string, number> = {};
    if (!source) {
        return copy;
    }
    for (const slot of Object.keys(source)) {
        copy[slot] = source[slot];
    }
    return copy;
}

function copyHardRules(source: CspHardRule[] | undefined): CspHardRule[] {
    if (!source) {
        return [];
    }
    return source.slice();
}

function hardRuleFromConstraint(
    constraint: EngineConstraint,
): CspHardRule | null {
    if (constraint.kind === 'unavailable_owner') {
        const owner = readStringParam(constraint.parameters, 'owner');
        const value = readStringParam(constraint.parameters, 'value');
        if (!owner || !value) {
            return null;
        }
        return { kind: 'unavailable_owner', owner, value };
    }
    if (constraint.kind === 'capacity') {
        const value = readStringParam(constraint.parameters, 'value');
        const capacity = readNumberParam(constraint.parameters, 'capacity');
        if (!value || capacity === null) {
            return null;
        }
        return { kind: 'capacity', value, capacity };
    }
    return null;
}

function readStringParam(
    parameters: Record<string, unknown>,
    key: string,
): string | null {
    const value = parameters[key];
    if (typeof value !== 'string' || value.trim().length === 0) {
        return null;
    }
    return value.trim();
}

function readNumberParam(
    parameters: Record<string, unknown>,
    key: string,
): number | null {
    const value = parameters[key];
    if (typeof value !== 'number' || !Number.isFinite(value)) {
        return null;
    }
    return value;
}

function datasetPassed(args: {
    kind: EngineConfiguration['kind'];
    expected: Record<string, unknown>;
    actual: Record<string, unknown>;
}): boolean {
    if (args.kind === 'csp') {
        return cspMatches(args.expected, args.actual);
    }
    return searchMatches(args.expected, args.actual);
}

function cspMatches(
    expected: Record<string, unknown>,
    actual: Record<string, unknown>,
): boolean {
    if (
        expected.feasible !== undefined &&
        expected.feasible !== actual.feasible
    ) {
        return false;
    }
    const expectedAssignment = expected.assignment;
    if (!expectedAssignment || typeof expectedAssignment !== 'object') {
        return true;
    }
    const actualAssignment = actual.assignment;
    if (!actualAssignment || typeof actualAssignment !== 'object') {
        return false;
    }
    const wanted = expectedAssignment as Record<string, unknown>;
    const got = actualAssignment as Record<string, unknown>;
    for (const key of Object.keys(wanted)) {
        if (wanted[key] !== got[key]) {
            return false;
        }
    }
    return true;
}

function searchMatches(
    expected: Record<string, unknown>,
    actual: Record<string, unknown>,
): boolean {
    if (expected.found !== undefined && expected.found !== actual.found) {
        return false;
    }
    if (Array.isArray(expected.path)) {
        if (!Array.isArray(actual.path)) {
            return false;
        }
        if (expected.path.length !== actual.path.length) {
            return false;
        }
        for (let i = 0; i < expected.path.length; i += 1) {
            if (expected.path[i] !== actual.path[i]) {
                return false;
            }
        }
    }
    if (
        expected.totalCost !== undefined &&
        expected.totalCost !== actual.totalCost
    ) {
        return false;
    }
    return true;
}

export {
    applyEngineConfigurationToCsp,
    applyEngineConfigurationToSearch,
    datasetPassed,
};
