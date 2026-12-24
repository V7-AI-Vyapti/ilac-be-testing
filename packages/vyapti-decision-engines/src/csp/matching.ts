function maximumMatching(args: {
    left: string[];
    right: string[];
    canMatch: (leftId: string, rightId: string) => boolean;
}): number {
    const matchRight = new Map<string, string>();
    let matched = 0;
    for (const leftId of args.left) {
        const seen = new Set<string>();
        if (assignMatch(leftId, args, matchRight, seen)) {
            matched += 1;
        }
    }
    return matched;
}

function assignMatch(
    leftId: string,
    args: {
        right: string[];
        canMatch: (leftId: string, rightId: string) => boolean;
    },
    matchRight: Map<string, string>,
    seen: Set<string>,
): boolean {
    for (const rightId of args.right) {
        if (!args.canMatch(leftId, rightId) || seen.has(rightId)) {
            continue;
        }
        seen.add(rightId);
        const current = matchRight.get(rightId);
        if (!current || assignMatch(current, args, matchRight, seen)) {
            matchRight.set(rightId, leftId);
            return true;
        }
    }
    return false;
}

export { maximumMatching };
