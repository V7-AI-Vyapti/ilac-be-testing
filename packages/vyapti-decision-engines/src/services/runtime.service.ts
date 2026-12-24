import { Inject, Injectable } from '@nestjs/common';
import {
    CONFIGURATION_KINDS,
    DECISION_ENGINE_ERROR_CODES,
    DECISION_ENGINE_MESSAGES,
    RUN_SOURCES,
    RUN_STATUS,
} from '../decision-engines.constants.js';
import {
    DECISION_ENGINE_MODULE_OPTIONS,
    DECISION_ENGINE_PERSISTENCE_ADAPTER,
} from '../decision-engines.tokens.js';
import { solveCsp } from '../csp/solve-csp.js';
import {
    applyEngineConfigurationToCsp,
    applyEngineConfigurationToSearch,
} from '../engine/apply-engine-configuration.js';
import { searchShortestPath } from '../search/search-shortest-path.js';
import { solveSearchPath } from '../search/solve-search-path.js';
import type {
    CspSolveRequestDto,
    ProposeRequestDto,
    SearchSolveRequestDto,
} from '../schema/engine.schema.js';
import type { ResolvedDecisionEngineModuleOptions } from '../types/module.types.js';
import type { DecisionEnginePersistenceAdapter } from '../types/persistence.types.js';
import type {
    EngineConfiguration,
    EngineRun,
    RunSource,
} from '../types/engine.types.js';
import type { CspInput, SearchInput } from '../types.js';
import { assertKey, newId, nowIso } from '../utils/assert-key.util.js';
import { mapSolverResultForApi } from '../utils/map-solver-result.util.js';
import { throwEngineError } from '../utils/throw-engine-error.util.js';
import { EngineStore } from './engine-store.service.js';

@Injectable()
class RuntimeService {
    constructor(
        @Inject(DECISION_ENGINE_PERSISTENCE_ADAPTER)
        private readonly persistence: DecisionEnginePersistenceAdapter,
        @Inject(DECISION_ENGINE_MODULE_OPTIONS)
        private readonly options: ResolvedDecisionEngineModuleOptions,
        private readonly store: EngineStore,
    ) {}

    async solveConstraintSchedule(args: {
        userId: string;
        payload: CspSolveRequestDto;
    }) {
        const engineConfiguration = await this.optionalEngineConfiguration(
            args.payload.configurationCode,
            CONFIGURATION_KINDS.CSP,
        );
        const input = await this.cspInput(engineConfiguration, args.payload);
        const result = solveCsp(input);
        const run = await this.persistRun({
            userId: args.userId,
            engineConfiguration,
            datasetId: null,
            source: RUN_SOURCES.POSTED,
            kind: CONFIGURATION_KINDS.CSP,
            inputSnapshot: input as unknown as Record<string, unknown>,
            result: result as unknown as Record<string, unknown>,
            explanationTrace: result.trace,
        });
        return {
            ...mapSolverResultForApi(
                result as unknown as Record<string, unknown>,
            ),
            runId: run.id,
            runStatus: run.runStatus,
        };
    }

    async searchShortestPath(args: {
        userId: string;
        payload: SearchSolveRequestDto;
    }) {
        const engineConfiguration = await this.optionalEngineConfiguration(
            args.payload.configurationCode,
            CONFIGURATION_KINDS.SEARCH,
        );
        const input = engineConfiguration
            ? applyEngineConfigurationToSearch({
                  engineConfiguration,
                  payload: args.payload as unknown as Record<string, unknown>,
              })
            : searchInputFromPayload(args.payload);
        const result = searchShortestPath(input);
        if (result.errorCode === 'HEURISTIC_NOT_ADMISSIBLE') {
            throwEngineError({
                status: 'bad_request',
                code: DECISION_ENGINE_ERROR_CODES.HEURISTIC_NOT_ADMISSIBLE,
                message: DECISION_ENGINE_MESSAGES.HEURISTIC_NOT_ADMISSIBLE,
            });
        }
        const run = await this.persistRun({
            userId: args.userId,
            engineConfiguration,
            datasetId: null,
            source: RUN_SOURCES.POSTED,
            kind: CONFIGURATION_KINDS.SEARCH,
            inputSnapshot: input as unknown as Record<string, unknown>,
            result: result as unknown as Record<string, unknown>,
            explanationTrace: result.trace,
        });
        return {
            ...mapSolverResultForApi(
                result as unknown as Record<string, unknown>,
            ),
            runId: run.id,
            runStatus: run.runStatus,
        };
    }

    async proposeEngineRun(args: {
        userId: string;
        configurationCode: string;
        payload: ProposeRequestDto;
    }) {
        const engineConfiguration =
            await this.store.fetchEnabledEngineConfigurationOrThrow(
                assertKey(args.configurationCode),
            );
        const resolved = await this.resolveProposeInput({
            userId: args.userId,
            engineConfiguration,
            payload: args.payload,
        });
        if (engineConfiguration.kind === CONFIGURATION_KINDS.CSP) {
            return this.proposeCsp({
                userId: args.userId,
                engineConfiguration,
                datasetId: resolved.datasetId,
                source: resolved.source,
                payload: resolved.payload,
            });
        }
        return this.proposeSearch({
            userId: args.userId,
            engineConfiguration,
            datasetId: resolved.datasetId,
            source: resolved.source,
            payload: resolved.payload,
        });
    }

    private async proposeCsp(args: {
        userId: string;
        engineConfiguration: EngineConfiguration;
        datasetId: string | null;
        source: RunSource;
        payload: Record<string, unknown>;
    }) {
        const constraints = await this.persistence.listConstraints({
            configurationId: args.engineConfiguration.id,
        });
        const capacities = await this.persistence.listCapacities({
            configurationId: args.engineConfiguration.id,
        });
        const input = applyEngineConfigurationToCsp({
            engineConfiguration: args.engineConfiguration,
            constraints,
            capacities,
            payload: args.payload,
        });
        const result = solveCsp(input);
        const run = await this.persistRun({
            userId: args.userId,
            engineConfiguration: args.engineConfiguration,
            datasetId: args.datasetId,
            source: args.source,
            kind: CONFIGURATION_KINDS.CSP,
            inputSnapshot: input as unknown as Record<string, unknown>,
            result: result as unknown as Record<string, unknown>,
            explanationTrace: result.trace,
        });
        return {
            runId: run.id,
            configurationCode: args.engineConfiguration.code,
            runStatus: run.runStatus,
            ...mapSolverResultForApi(
                result as unknown as Record<string, unknown>,
            ),
        };
    }

    private async proposeSearch(args: {
        userId: string;
        engineConfiguration: EngineConfiguration;
        datasetId: string | null;
        source: RunSource;
        payload: Record<string, unknown>;
    }) {
        const input = applyEngineConfigurationToSearch({
            engineConfiguration: args.engineConfiguration,
            payload: args.payload,
        });
        const result = solveSearchPath({
            algorithm: args.engineConfiguration.solverSettings.algorithm,
            input,
        });
        if (result.errorCode === 'HEURISTIC_NOT_ADMISSIBLE') {
            throwEngineError({
                status: 'bad_request',
                code: DECISION_ENGINE_ERROR_CODES.HEURISTIC_NOT_ADMISSIBLE,
                message: DECISION_ENGINE_MESSAGES.HEURISTIC_NOT_ADMISSIBLE,
            });
        }
        const run = await this.persistRun({
            userId: args.userId,
            engineConfiguration: args.engineConfiguration,
            datasetId: args.datasetId,
            source: args.source,
            kind: CONFIGURATION_KINDS.SEARCH,
            inputSnapshot: input as unknown as Record<string, unknown>,
            result: result as unknown as Record<string, unknown>,
            explanationTrace: result.trace,
        });
        return {
            runId: run.id,
            configurationCode: args.engineConfiguration.code,
            runStatus: run.runStatus,
            ...mapSolverResultForApi(
                result as unknown as Record<string, unknown>,
            ),
        };
    }

    private async resolveProposeInput(args: {
        userId: string;
        engineConfiguration: EngineConfiguration;
        payload: ProposeRequestDto;
    }): Promise<{
        payload: Record<string, unknown>;
        datasetId: string | null;
        source: RunSource;
    }> {
        if (args.payload.datasetCode) {
            const dataset = await this.store.fetchDatasetOrThrow({
                configurationId: args.engineConfiguration.id,
                datasetCode: assertKey(args.payload.datasetCode),
            });
            return {
                payload: dataset.payload,
                datasetId: dataset.id,
                source: RUN_SOURCES.DATASET,
            };
        }
        if (args.payload.payload) {
            return {
                payload: args.payload.payload,
                datasetId: null,
                source: RUN_SOURCES.POSTED,
            };
        }
        if (!this.options.loadLiveInput) {
            throwEngineError({
                status: 'bad_request',
                code: DECISION_ENGINE_ERROR_CODES.LIVE_INPUT_REQUIRED,
                message: DECISION_ENGINE_MESSAGES.LIVE_INPUT_REQUIRED,
            });
        }
        const live = await this.options.loadLiveInput({
            userId: args.userId,
            configurationCode: args.engineConfiguration.code,
            kind: args.engineConfiguration.kind,
            payload: null,
        });
        return {
            payload: live as unknown as Record<string, unknown>,
            datasetId: null,
            source: RUN_SOURCES.LIVE,
        };
    }

    private async optionalEngineConfiguration(
        configurationCode: string | undefined,
        kind: EngineConfiguration['kind'],
    ): Promise<EngineConfiguration | null> {
        if (!configurationCode) {
            return null;
        }
        const engineConfiguration =
            await this.store.fetchEnabledEngineConfigurationOrThrow(
                assertKey(configurationCode),
            );
        if (engineConfiguration.kind !== kind) {
            throwEngineError({
                status: 'bad_request',
                code: DECISION_ENGINE_ERROR_CODES.KIND_MISMATCH,
                message: DECISION_ENGINE_MESSAGES.KIND_MISMATCH,
            });
        }
        return engineConfiguration;
    }

    private async cspInput(
        engineConfiguration: EngineConfiguration | null,
        payload: CspSolveRequestDto,
    ): Promise<CspInput> {
        if (!engineConfiguration) {
            return {
                variables: payload.variables,
                valueOrder: payload.valueOrder,
                resources: payload.resources,
                hardRules: payload.hardRules,
            };
        }
        const constraints = await this.persistence.listConstraints({
            configurationId: engineConfiguration.id,
        });
        const capacities = await this.persistence.listCapacities({
            configurationId: engineConfiguration.id,
        });
        return applyEngineConfigurationToCsp({
            engineConfiguration,
            constraints,
            capacities,
            payload: payload as unknown as Record<string, unknown>,
        });
    }

    private async persistRun(args: {
        userId: string;
        engineConfiguration: EngineConfiguration | null;
        datasetId: string | null;
        source: RunSource;
        kind: EngineConfiguration['kind'];
        inputSnapshot: Record<string, unknown>;
        result: Record<string, unknown>;
        explanationTrace: unknown;
    }): Promise<EngineRun> {
        const timestamp = nowIso();
        return this.persistence.createRun({
            run: {
                id: newId(),
                configurationId: args.engineConfiguration?.id ?? 'posted',
                configurationCode: args.engineConfiguration?.code ?? 'posted',
                datasetId: args.datasetId,
                source: args.source,
                userId: args.userId,
                kind: args.kind,
                inputSnapshot: args.inputSnapshot,
                result: args.result,
                explanationTrace: args.explanationTrace,
                runStatus: RUN_STATUS.PROPOSED,
                confirmedBy: null,
                confirmedAt: null,
                rejectedBy: null,
                rejectedAt: null,
                rejectReason: null,
                createdAt: timestamp,
                updatedAt: timestamp,
            },
        });
    }
}

function searchInputFromPayload(payload: SearchSolveRequestDto): SearchInput {
    return {
        nodes: payload.nodes,
        edges: payload.edges,
        start: payload.start,
        goal: payload.goal,
        heuristicMode: payload.heuristicMode,
        heuristic: payload.heuristic,
        compare: payload.compare,
    };
}

export { RuntimeService };
