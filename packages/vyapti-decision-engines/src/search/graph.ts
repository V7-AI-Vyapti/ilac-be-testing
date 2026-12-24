import type { SearchEdge, SearchInput, SearchNode } from '../types.js';

type Adjacency = Record<string, SearchEdge[]>;

function nodeById(nodes: SearchNode[], id: string): SearchNode | null {
    for (const node of nodes) {
        if (node.id === id) {
            return node;
        }
    }
    return null;
}

function buildAdjacency(input: SearchInput): Adjacency {
    const adjacency: Adjacency = {};
    for (const node of input.nodes) {
        adjacency[node.id] = [];
    }
    for (const edge of input.edges) {
        if (!adjacency[edge.from]) {
            adjacency[edge.from] = [];
        }
        adjacency[edge.from].push(edge);
    }
    return adjacency;
}

function buildReverseAdjacency(input: SearchInput): Adjacency {
    const adjacency: Adjacency = {};
    for (const node of input.nodes) {
        adjacency[node.id] = [];
    }
    for (const edge of input.edges) {
        if (!adjacency[edge.to]) {
            adjacency[edge.to] = [];
        }
        adjacency[edge.to].push({
            from: edge.to,
            to: edge.from,
            cost: edge.cost,
        });
    }
    return adjacency;
}

function remainingCosts(input: SearchInput): Record<string, number> {
    const reverse = buildReverseAdjacency(input);
    const costs: Record<string, number> = {};
    for (const node of input.nodes) {
        costs[node.id] = Number.POSITIVE_INFINITY;
    }
    costs[input.goal] = 0;
    const open = [input.goal];
    while (open.length > 0) {
        const current = takeLowestCost(open, costs);
        const edges = reverse[current] ?? [];
        for (const edge of edges) {
            const nextCost = costs[current] + edge.cost;
            if (nextCost < costs[edge.to]) {
                costs[edge.to] = nextCost;
                if (!open.includes(edge.to)) {
                    open.push(edge.to);
                }
            }
        }
    }
    return costs;
}

function takeLowestCost(open: string[], costs: Record<string, number>): string {
    let bestIndex = 0;
    for (let i = 1; i < open.length; i += 1) {
        if (costs[open[i]] < costs[open[bestIndex]]) {
            bestIndex = i;
        }
    }
    const chosen = open[bestIndex];
    open.splice(bestIndex, 1);
    return chosen;
}

function pathCost(path: string[], edges: SearchEdge[]): number {
    let total = 0;
    for (let i = 0; i < path.length - 1; i += 1) {
        total += edgeCost(edges, path[i], path[i + 1]);
    }
    return total;
}

function edgeCost(edges: SearchEdge[], from: string, to: string): number {
    for (const edge of edges) {
        if (edge.from === from && edge.to === to) {
            return edge.cost;
        }
    }
    return 0;
}

function reconstructPath(
    cameFrom: Record<string, string>,
    start: string,
    goal: string,
): string[] {
    const path = [goal];
    let current = goal;
    while (current !== start) {
        const previous = cameFrom[current];
        if (!previous) {
            return [];
        }
        path.unshift(previous);
        current = previous;
    }
    return path;
}

export {
    buildAdjacency,
    edgeCost,
    nodeById,
    pathCost,
    reconstructPath,
    remainingCosts,
};
export type { Adjacency };
