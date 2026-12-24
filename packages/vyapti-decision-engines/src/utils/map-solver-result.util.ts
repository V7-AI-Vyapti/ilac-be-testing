function mapSolverResultForApi(
    result: Record<string, unknown>,
): Record<string, unknown> {
    const mapped: Record<string, unknown> = {};
    for (const key of Object.keys(result)) {
        if (key === 'trace') {
            continue;
        }
        mapped[key] = result[key];
    }
    mapped.explanationTrace = result.trace ?? [];
    return mapped;
}

export { mapSolverResultForApi };
