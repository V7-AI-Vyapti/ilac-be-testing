import { SEARCH_TRACE_EVENTS } from '../constants.js';
import type {
    EngineTraceEvent,
    SearchCompareResult,
    SearchInput,
} from '../types.js';
import {
    buildAdjacency,
    pathCost,
    reconstructPath,
    type Adjacency,
} from './graph.js';

type OpenNode = {
    id: string;
    g: number;
    h: number;
    f: number;
    order: number;
};

type WalkResult = {
    found: boolean;
    path: string[];
    cost: number | null;
    expanded: string[];
};

function walkGraph(args: {
    input: SearchInput;
    score: (node: OpenNode) => number;
    heuristic: Record<string, number>;
    useHeuristic: boolean;
    visit: 'first' | 'best';
    trace: EngineTraceEvent[];
    recordExpand: boolean;
}): WalkResult {
    const adjacency = buildAdjacency(args.input);
    const startHeuristic = heuristicValue(args, args.input.start);
    const open: OpenNode[] = [
        {
            id: args.input.start,
            g: 0,
            h: startHeuristic,
            f: startHeuristic,
            order: 0,
        },
    ];
    const bestG: Record<string, number> = {};
    bestG[args.input.start] = 0;
    const cameFrom: Record<string, string> = {};
    const closed = new Set<string>();
    const expanded: string[] = [];
    let nextOrder = 1;

    while (open.length > 0) {
        const current = takeBest(open, args.score);
        if (closed.has(current.id)) {
            continue;
        }
        closed.add(current.id);
        expanded.push(current.id);
        if (args.recordExpand) {
            args.trace.push({
                event: SEARCH_TRACE_EVENTS.EXPAND,
                detail: {
                    nodeId: current.id,
                    g: current.g,
                    h: current.h,
                    f: current.f,
                },
            });
        }
        if (current.id === args.input.goal) {
            const path = reconstructPath(
                cameFrom,
                args.input.start,
                args.input.goal,
            );
            return {
                found: true,
                path,
                cost: pathCost(path, args.input.edges),
                expanded,
            };
        }
        nextOrder = relaxNeighbors({
            adjacency,
            current,
            input: args.input,
            heuristic: args.heuristic,
            useHeuristic: args.useHeuristic,
            visit: args.visit,
            open,
            bestG,
            cameFrom,
            closed,
            nextOrder,
        });
    }

    return { found: false, path: [], cost: null, expanded };
}

function heuristicValue(
    args: { heuristic: Record<string, number>; useHeuristic: boolean },
    nodeId: string,
): number {
    if (!args.useHeuristic) {
        return 0;
    }
    return args.heuristic[nodeId] ?? 0;
}

function relaxNeighbors(args: {
    adjacency: Adjacency;
    current: OpenNode;
    input: SearchInput;
    heuristic: Record<string, number>;
    useHeuristic: boolean;
    visit: 'first' | 'best';
    open: OpenNode[];
    bestG: Record<string, number>;
    cameFrom: Record<string, string>;
    closed: Set<string>;
    nextOrder: number;
}): number {
    const edges = args.adjacency[args.current.id] ?? [];
    let nextOrder = args.nextOrder;

    for (const edge of edges) {
        if (args.closed.has(edge.to)) {
            continue;
        }

        const tentative = args.current.g + edge.cost;
        const known = args.bestG[edge.to];
        if (args.visit === 'first' && known !== undefined) {
            continue;
        }
        if (known !== undefined && tentative >= known) {
            continue;
        }

        args.bestG[edge.to] = tentative;
        args.cameFrom[edge.to] = args.current.id;
        const remainingEstimate = heuristicValue(args, edge.to);
        args.open.push({
            id: edge.to,
            g: tentative,
            h: remainingEstimate,
            f: tentative + remainingEstimate,
            order: nextOrder,
        });
        nextOrder += 1;
    }

    return nextOrder;
}

function takeBest(
    open: OpenNode[],
    score: (node: OpenNode) => number,
): OpenNode {
    let bestIndex = 0;
    for (let index = 1; index < open.length; index += 1) {
        const challenger = open[index];
        const incumbent = open[bestIndex];
        const challengerScore = score(challenger);
        const incumbentScore = score(incumbent);
        if (challengerScore < incumbentScore) {
            bestIndex = index;
            continue;
        }
        if (challengerScore > incumbentScore) {
            continue;
        }
        if (challenger.h < incumbent.h) {
            bestIndex = index;
            continue;
        }
        if (challenger.h === incumbent.h && challenger.order < incumbent.order) {
            bestIndex = index;
        }
    }
    const chosen = open[bestIndex];
    open.splice(bestIndex, 1);
    return chosen;
}

function skippedFrom(input: SearchInput, expanded: string[]): string[] {
    const skipped: string[] = [];
    for (const node of input.nodes) {
        if (!expanded.includes(node.id)) {
            skipped.push(node.id);
        }
    }
    return skipped;
}

function toCompare(walk: WalkResult): SearchCompareResult {
    return {
        path: walk.path,
        cost: walk.cost ?? 0,
        expanded: walk.expanded.length,
    };
}

export { skippedFrom, toCompare, walkGraph };
export type { OpenNode, WalkResult };
