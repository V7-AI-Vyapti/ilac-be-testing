import { RECOMMENDATION_STATUS } from '../rule-engine.constants.js';
import type { EngineRecommendation } from '../types/engine.types.js';

function rankRecommendations(args: {
    recommendations: EngineRecommendation[];
    maxRecommendations: number;
}): EngineRecommendation[] {
    const deduped = dedupeByCode(args.recommendations);
    const grouped = suppressLostGroups(deduped);
    const active = collectActive(grouped);
    active.sort(compareRecommendations);
    return capRecommendations({
        ranked: grouped,
        active,
        maxRecommendations: args.maxRecommendations,
    });
}

function dedupeByCode(
    recommendations: EngineRecommendation[],
): EngineRecommendation[] {
    const winners = new Map<string, EngineRecommendation>();
    const extras: EngineRecommendation[] = [];
    for (const item of recommendations) {
        const current = winners.get(item.code);
        if (!current) {
            winners.set(item.code, item);
            continue;
        }
        if (isBetterRecommendation(item, current)) {
            extras.push(markSuppressed(current));
            winners.set(item.code, item);
        } else {
            extras.push(markSuppressed(item));
        }
    }
    const result: EngineRecommendation[] = [];
    for (const item of winners.values()) {
        result.push(item);
    }
    for (const item of extras) {
        result.push(item);
    }
    return result;
}

function suppressLostGroups(
    recommendations: EngineRecommendation[],
): EngineRecommendation[] {
    const winners = new Map<string, EngineRecommendation>();
    for (const item of recommendations) {
        if (item.status !== RECOMMENDATION_STATUS.ACTIVE) {
            continue;
        }
        if (!item.contradictionGroup) {
            continue;
        }
        const current = winners.get(item.contradictionGroup);
        if (!current || isBetterRecommendation(item, current)) {
            winners.set(item.contradictionGroup, item);
        }
    }
    const result: EngineRecommendation[] = [];
    for (const item of recommendations) {
        if (
            item.status === RECOMMENDATION_STATUS.ACTIVE &&
            item.contradictionGroup
        ) {
            const winner = winners.get(item.contradictionGroup);
            if (winner && winner !== item) {
                result.push(markSuppressed(item));
                continue;
            }
        }
        result.push(item);
    }
    return result;
}

function collectActive(
    recommendations: EngineRecommendation[],
): EngineRecommendation[] {
    const active: EngineRecommendation[] = [];
    for (const item of recommendations) {
        if (item.status === RECOMMENDATION_STATUS.ACTIVE) {
            active.push(item);
        }
    }
    return active;
}

function capRecommendations(args: {
    ranked: EngineRecommendation[];
    active: EngineRecommendation[];
    maxRecommendations: number;
}): EngineRecommendation[] {
    const kept = new Set<EngineRecommendation>();
    let rank = 1;
    for (const item of args.active) {
        if (rank <= args.maxRecommendations) {
            item.rank = rank;
            kept.add(item);
            rank += 1;
        }
    }
    const result: EngineRecommendation[] = [];
    for (const item of args.ranked) {
        if (item.status !== RECOMMENDATION_STATUS.ACTIVE) {
            result.push(item);
            continue;
        }
        if (kept.has(item)) {
            result.push(item);
            continue;
        }
        result.push({
            ...item,
            status: RECOMMENDATION_STATUS.CAPPED,
            rank: null,
        });
    }
    result.sort(compareOutputOrder);
    return result;
}

function isBetterRecommendation(
    left: EngineRecommendation,
    right: EngineRecommendation,
): boolean {
    if (left.priority !== right.priority) {
        return left.priority < right.priority;
    }
    if (left.salience !== right.salience) {
        return left.salience > right.salience;
    }
    return left.code < right.code;
}

function compareRecommendations(
    left: EngineRecommendation,
    right: EngineRecommendation,
): number {
    if (left.priority !== right.priority) {
        return left.priority - right.priority;
    }
    if (left.salience !== right.salience) {
        return right.salience - left.salience;
    }
    if (left.code < right.code) {
        return -1;
    }
    if (left.code > right.code) {
        return 1;
    }
    return 0;
}

function compareOutputOrder(
    left: EngineRecommendation,
    right: EngineRecommendation,
): number {
    if (left.rank != null && right.rank != null) {
        return left.rank - right.rank;
    }
    if (left.rank != null) {
        return -1;
    }
    if (right.rank != null) {
        return 1;
    }
    return compareRecommendations(left, right);
}

function markSuppressed(item: EngineRecommendation): EngineRecommendation {
    return {
        ...item,
        status: RECOMMENDATION_STATUS.SUPPRESSED,
        rank: null,
    };
}

export { rankRecommendations };
