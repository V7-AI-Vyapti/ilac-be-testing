# Compare search paths

`POST /api/v1/decision-engines/search/compare-paths`

Any signed-in user.

Runs A* and greedy best-first on the same graph and returns both full results plus a comparison of path, cost, and expansions.

## Request

Same graph body as A* search. `heuristicMode` is required. Optional `configurationCode` must be a `search` engine configuration.

## Response 200

`found` is true when both engines found a path. `astar` and `greedy` each hold a full search result with `explanationTrace`. `comparison` holds:

- `samePath`
- `cheaperAlgorithm`: `astar`, `greedy`, `tie`, or `null`
- `astarCost`, `greedyCost`
- `astarExpanded`, `greedyExpanded`
- `summary`

`runId` and `runStatus` (`proposed`) are also set. Confirm requires both engines to have found a path.

On the reference catalogue, A* returns `S → B → F → G` at cost `14` after 7 expansions. Greedy returns `S → A → D → G` at cost `16` after 4 expansions. `cheaperAlgorithm` is `astar`.

## Errors

- `400` `Heuristic overestimates remaining cost`
- `400` `Engine configuration kind does not match this engine`
- `400` `Engine configuration is disabled`
- `400` `Validation failed`
- `404` `Engine configuration not found`
- `401` `Authentication required`
