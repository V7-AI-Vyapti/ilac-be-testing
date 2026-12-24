import { DECISION_ENGINE_ERRORS } from '../constants.js';
import type { SearchInput, SearchNode } from '../types.js';
import { nodeById } from './graph.js';

type HeuristicBuild =
    | { ok: true; values: Record<string, number> }
    | { ok: false; errorCode: string; reason: string };

function buildHeuristic(input: SearchInput): HeuristicBuild {
    if (input.heuristicMode === 'explicit') {
        return buildExplicitHeuristic(input);
    }
    if (input.heuristicMode === 'levelClimb') {
        return buildLevelClimbHeuristic(input);
    }
    if (input.heuristicMode === 'straightLine') {
        return buildStraightLineHeuristic(input);
    }
    return {
        ok: false,
        errorCode: DECISION_ENGINE_ERRORS.BAD_REQUEST,
        reason: `Unknown heuristic mode ${String(input.heuristicMode)}`,
    };
}

function buildExplicitHeuristic(input: SearchInput): HeuristicBuild {
    if (!input.heuristic) {
        return {
            ok: false,
            errorCode: DECISION_ENGINE_ERRORS.BAD_REQUEST,
            reason: 'explicit heuristic mode requires a heuristic map',
        };
    }
    const values: Record<string, number> = {};
    for (const node of input.nodes) {
        const listed = input.heuristic[node.id];
        values[node.id] = listed ?? 0;
    }
    values[input.goal] = input.heuristic[input.goal] ?? 0;
    return { ok: true, values };
}

function buildLevelClimbHeuristic(input: SearchInput): HeuristicBuild {
    const goal = nodeById(input.nodes, input.goal);
    if (!goal || goal.level === undefined) {
        return {
            ok: false,
            errorCode: DECISION_ENGINE_ERRORS.BAD_REQUEST,
            reason: 'levelClimb requires a level on the goal node',
        };
    }
    const cheapest = cheapestClimbByLevel(input);
    const values: Record<string, number> = {};
    for (const node of input.nodes) {
        values[node.id] = levelClimbValue(node, goal.level, cheapest);
    }
    values[input.goal] = 0;
    return { ok: true, values };
}

function cheapestClimbByLevel(input: SearchInput): Record<number, number> {
    const cheapest: Record<number, number> = {};
    for (const edge of input.edges) {
        const from = nodeById(input.nodes, edge.from);
        const to = nodeById(input.nodes, edge.to);
        if (!from || !to || from.level === undefined || to.level === undefined) {
            continue;
        }
        if (to.level !== from.level + 1) {
            continue;
        }
        const current = cheapest[from.level];
        if (current === undefined || edge.cost < current) {
            cheapest[from.level] = edge.cost;
        }
    }
    return cheapest;
}

function levelClimbValue(
    node: SearchNode,
    goalLevel: number,
    cheapest: Record<number, number>,
): number {
    if (node.level === undefined) {
        return 0;
    }
    let total = 0;
    for (let level = node.level; level < goalLevel; level += 1) {
        total += cheapest[level] ?? 0;
    }
    return total;
}

function buildStraightLineHeuristic(input: SearchInput): HeuristicBuild {
    const goal = nodeById(input.nodes, input.goal);
    if (!goal?.coordinates) {
        return {
            ok: false,
            errorCode: DECISION_ENGINE_ERRORS.BAD_REQUEST,
            reason: 'straightLine requires coordinates on the goal node',
        };
    }
    const values: Record<string, number> = {};
    for (const node of input.nodes) {
        if (!node.coordinates) {
            return {
                ok: false,
                errorCode: DECISION_ENGINE_ERRORS.BAD_REQUEST,
                reason: `straightLine requires coordinates on node ${node.id}`,
            };
        }
        values[node.id] = euclidean(node, goal);
    }
    values[input.goal] = 0;
    return { ok: true, values };
}

function euclidean(from: SearchNode, to: SearchNode): number {
    const fromPoint = from.coordinates;
    const toPoint = to.coordinates;
    if (!fromPoint || !toPoint) {
        return 0;
    }
    const dx = fromPoint.x - toPoint.x;
    const dy = fromPoint.y - toPoint.y;
    return Math.sqrt(dx * dx + dy * dy);
}

export { buildHeuristic };
export type { HeuristicBuild };
