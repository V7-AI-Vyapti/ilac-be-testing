import type { SearchInput } from '../types.js';
import { remainingCosts } from './graph.js';

type HeuristicViolation = {
    nodeId: string;
    heuristic: number;
    remainingCost: number;
};

type AdmissibleCheck = {
    admissible: boolean;
    violations: HeuristicViolation[];
};

function assertAdmissibleHeuristic(args: {
    nodes: SearchInput['nodes'];
    edges: SearchInput['edges'];
    goal: string;
    heuristic: Record<string, number>;
}): AdmissibleCheck {
    const remaining = remainingCosts({
        nodes: args.nodes,
        edges: args.edges,
        start: args.goal,
        goal: args.goal,
        heuristicMode: 'explicit',
    });
    const violations: HeuristicViolation[] = [];
    for (const node of args.nodes) {
        const heuristic = args.heuristic[node.id] ?? 0;
        const remainingCost = remaining[node.id];
        if (!Number.isFinite(remainingCost)) {
            continue;
        }
        if (heuristic > remainingCost) {
            violations.push({
                nodeId: node.id,
                heuristic,
                remainingCost,
            });
        }
    }
    return {
        admissible: violations.length === 0,
        violations,
    };
}

export { assertAdmissibleHeuristic };
export type { AdmissibleCheck, HeuristicViolation };
