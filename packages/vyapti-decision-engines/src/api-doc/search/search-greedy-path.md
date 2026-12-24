# Search greedy path

`POST /api/v1/decision-engines/search/greedy-path`

Any signed-in user.

Greedy best-first search. Each open node is ranked by `h` alone. The first time a node is reached is the visit that stays.

## Request

Same graph body as A* search. `heuristicMode` is required. Optional `configurationCode` must be a `search` engine configuration. When the body omits `compare`, that value comes from the engine configuration.

```json
{
  "nodes": [
    { "id": "S", "level": 2 },
    { "id": "G", "level": 5 }
  ],
  "edges": [{ "from": "S", "to": "G", "cost": 14 }],
  "start": "S",
  "goal": "G",
  "heuristicMode": "levelClimb"
}
```

## Response 200

`found`, `path`, `totalCost`, `expansionOrder`, `skippedNodes`, `reason`, `explanationTrace`, `runId`, and `runStatus` (`proposed`).

On the reference catalogue, greedy returns path `S → A → D → G`, cost `16`, and 4 expansions.

## Errors

- `400` `Heuristic overestimates remaining cost`
- `400` `Engine configuration kind does not match this engine`
- `400` `Engine configuration is disabled`
- `400` `Validation failed`
- `404` `Engine configuration not found`
- `401` `Authentication required`
