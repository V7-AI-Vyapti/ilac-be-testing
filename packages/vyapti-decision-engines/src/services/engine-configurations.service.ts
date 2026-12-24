import { Inject, Injectable } from '@nestjs/common';
import {
    CONFIGURATION_KINDS,
    DECISION_ENGINE_ERROR_CODES,
    DECISION_ENGINE_MESSAGES,
} from '../decision-engines.constants.js';
import { DECISION_ENGINE_PERSISTENCE_ADAPTER } from '../decision-engines.tokens.js';
import { solveCsp } from '../csp/solve-csp.js';
import {
    applyEngineConfigurationToCsp,
    applyEngineConfigurationToSearch,
    datasetPassed,
} from '../engine/apply-engine-configuration.js';
import { solveSearchPath } from '../search/solve-search-path.js';
import type {
    CreateConstraintRequestDto,
    CreateEngineConfigurationRequestDto,
    ListEngineConfigurationsQueryDto,
    SaveCapacityRequestDto,
    SaveDatasetRequestDto,
    UpdateConstraintRequestDto,
    UpdateDatasetRequestDto,
    UpdateEngineConfigurationRequestDto,
} from '../schema/engine.schema.js';
import type { DecisionEnginePersistenceAdapter } from '../types/persistence.types.js';
import type {
    EngineCapacity,
    EngineConfiguration,
    EngineConstraint,
    EngineDataset,
} from '../types/engine.types.js';
import { assertKey, newId, nowIso } from '../utils/assert-key.util.js';
import { defaultEngineConfigurationSettings } from '../utils/default-settings.util.js';
import { mapSolverResultForApi } from '../utils/map-solver-result.util.js';
import { throwEngineError } from '../utils/throw-engine-error.util.js';
import { EngineStore } from './engine-store.service.js';

@Injectable()
class EngineConfigurationsService {
    constructor(
        @Inject(DECISION_ENGINE_PERSISTENCE_ADAPTER)
        private readonly persistence: DecisionEnginePersistenceAdapter,
        private readonly store: EngineStore,
    ) {}

    async listEngineConfigurations(query: ListEngineConfigurationsQueryDto) {
        return this.persistence.listEngineConfigurations({
            search: query.search?.trim() ? query.search.trim() : null,
            kind: query.kind ?? null,
            skip: (query.page - 1) * query.limit,
            take: query.limit,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
        });
    }

    async createEngineConfiguration(
        payload: CreateEngineConfigurationRequestDto,
    ): Promise<EngineConfiguration> {
        const code = assertKey(payload.code);
        const existing = await this.persistence.findEngineConfiguration({
            configurationCode: code,
        });
        if (existing) {
            throwEngineError({
                status: 'conflict',
                code: DECISION_ENGINE_ERROR_CODES.CONFIGURATION_CODE_EXISTS,
                message: DECISION_ENGINE_MESSAGES.CONFIGURATION_CODE_EXISTS,
            });
        }
        const timestamp = nowIso();
        return this.persistence.createEngineConfiguration({
            engineConfiguration: {
                id: newId(),
                code,
                kind: payload.kind,
                title: payload.title.trim(),
                enabled: payload.enabled ?? true,
                solverSettings: defaultEngineConfigurationSettings(
                    payload.kind,
                    payload.solverSettings,
                ),
                createdAt: timestamp,
                updatedAt: timestamp,
            },
        });
    }

    async getEngineConfiguration(configurationCode: string) {
        const engineConfiguration =
            await this.store.fetchEngineConfigurationOrThrow(
                assertKey(configurationCode),
            );
        const constraints = await this.persistence.listConstraints({
            configurationId: engineConfiguration.id,
        });
        const capacities = await this.persistence.listCapacities({
            configurationId: engineConfiguration.id,
        });
        return { ...engineConfiguration, constraints, capacities };
    }

    async updateEngineConfiguration(args: {
        configurationCode: string;
        payload: UpdateEngineConfigurationRequestDto;
    }): Promise<EngineConfiguration> {
        const engineConfiguration =
            await this.store.fetchEngineConfigurationOrThrow(
                assertKey(args.configurationCode),
            );
        engineConfiguration.title = args.payload.title.trim();
        engineConfiguration.enabled =
            args.payload.enabled ?? engineConfiguration.enabled;
        engineConfiguration.solverSettings = defaultEngineConfigurationSettings(
            engineConfiguration.kind,
            args.payload.solverSettings ?? engineConfiguration.solverSettings,
        );
        engineConfiguration.updatedAt = nowIso();
        return this.persistence.saveEngineConfiguration({
            engineConfiguration,
        });
    }

    async listEngineConstraints(
        configurationCode: string,
    ): Promise<EngineConstraint[]> {
        const engineConfiguration =
            await this.store.fetchEngineConfigurationOrThrow(
                assertKey(configurationCode),
            );
        return this.persistence.listConstraints({
            configurationId: engineConfiguration.id,
        });
    }

    async addEngineConstraint(args: {
        configurationCode: string;
        payload: CreateConstraintRequestDto;
    }): Promise<EngineConstraint> {
        const engineConfiguration =
            await this.store.fetchEngineConfigurationOrThrow(
                assertKey(args.configurationCode),
            );
        const timestamp = nowIso();
        return this.persistence.createConstraint({
            constraint: {
                id: newId(),
                configurationId: engineConfiguration.id,
                kind: args.payload.kind,
                parameters: args.payload.parameters,
                hardness: args.payload.hardness ?? 'hard',
                enabled: args.payload.enabled ?? true,
                createdAt: timestamp,
                updatedAt: timestamp,
            },
        });
    }

    async updateEngineConstraint(args: {
        configurationCode: string;
        constraintId: string;
        payload: UpdateConstraintRequestDto;
    }): Promise<EngineConstraint> {
        const engineConfiguration =
            await this.store.fetchEngineConfigurationOrThrow(
                assertKey(args.configurationCode),
            );
        const constraint = await this.store.fetchConstraintOrThrow({
            configurationId: engineConfiguration.id,
            constraintId: args.constraintId,
        });
        constraint.kind = args.payload.kind;
        constraint.parameters = args.payload.parameters;
        constraint.hardness = args.payload.hardness ?? constraint.hardness;
        constraint.enabled = args.payload.enabled ?? constraint.enabled;
        constraint.updatedAt = nowIso();
        return this.persistence.saveConstraint({ constraint });
    }

    async listEngineCapacities(
        configurationCode: string,
    ): Promise<EngineCapacity[]> {
        const engineConfiguration =
            await this.store.fetchEngineConfigurationOrThrow(
                assertKey(configurationCode),
            );
        return this.persistence.listCapacities({
            configurationId: engineConfiguration.id,
        });
    }

    async setEngineCapacity(args: {
        configurationCode: string;
        payload: SaveCapacityRequestDto;
    }): Promise<EngineCapacity> {
        const engineConfiguration =
            await this.store.fetchEngineConfigurationOrThrow(
                assertKey(args.configurationCode),
            );
        const existing = await this.persistence.findCapacity({
            configurationId: engineConfiguration.id,
            capacitySlot: args.payload.capacitySlot,
        });
        const timestamp = nowIso();
        if (!existing) {
            return this.persistence.createCapacity({
                capacity: {
                    id: newId(),
                    configurationId: engineConfiguration.id,
                    capacitySlot: args.payload.capacitySlot,
                    capacity: args.payload.capacity,
                    createdAt: timestamp,
                    updatedAt: timestamp,
                },
            });
        }
        existing.capacity = args.payload.capacity;
        existing.updatedAt = timestamp;
        return this.persistence.saveCapacity({ capacity: existing });
    }

    async listEngineDatasets(
        configurationCode: string,
    ): Promise<EngineDataset[]> {
        const engineConfiguration =
            await this.store.fetchEngineConfigurationOrThrow(
                assertKey(configurationCode),
            );
        return this.persistence.listDatasets({
            configurationId: engineConfiguration.id,
        });
    }

    async saveEngineDataset(args: {
        configurationCode: string;
        payload: SaveDatasetRequestDto;
    }): Promise<EngineDataset> {
        const engineConfiguration =
            await this.store.fetchEngineConfigurationOrThrow(
                assertKey(args.configurationCode),
            );
        const code = assertKey(args.payload.code);
        const existing = await this.persistence.findDataset({
            configurationId: engineConfiguration.id,
            datasetCode: code,
        });
        if (existing) {
            throwEngineError({
                status: 'conflict',
                code: DECISION_ENGINE_ERROR_CODES.DATASET_CODE_EXISTS,
                message: DECISION_ENGINE_MESSAGES.DATASET_CODE_EXISTS,
            });
        }
        const timestamp = nowIso();
        return this.persistence.createDataset({
            dataset: {
                id: newId(),
                configurationId: engineConfiguration.id,
                code,
                title: args.payload.title.trim(),
                payload: args.payload.payload,
                expectedResult: args.payload.expectedResult,
                createdAt: timestamp,
                updatedAt: timestamp,
            },
        });
    }

    async updateEngineDataset(args: {
        configurationCode: string;
        datasetCode: string;
        payload: UpdateDatasetRequestDto;
    }): Promise<EngineDataset> {
        const engineConfiguration =
            await this.store.fetchEngineConfigurationOrThrow(
                assertKey(args.configurationCode),
            );
        const dataset = await this.store.fetchDatasetOrThrow({
            configurationId: engineConfiguration.id,
            datasetCode: assertKey(args.datasetCode),
        });
        dataset.title = args.payload.title.trim();
        dataset.payload = args.payload.payload;
        dataset.expectedResult = args.payload.expectedResult;
        dataset.updatedAt = nowIso();
        return this.persistence.saveDataset({ dataset });
    }

    async runEngineDataset(args: {
        configurationCode: string;
        datasetCode: string;
    }) {
        const engineConfiguration =
            await this.store.fetchEnabledEngineConfigurationOrThrow(
                assertKey(args.configurationCode),
            );
        const dataset = await this.store.fetchDatasetOrThrow({
            configurationId: engineConfiguration.id,
            datasetCode: assertKey(args.datasetCode),
        });
        return this.evaluateDataset(engineConfiguration, dataset);
    }

    async testEngineConfiguration(configurationCode: string) {
        const engineConfiguration =
            await this.store.fetchEnabledEngineConfigurationOrThrow(
                assertKey(configurationCode),
            );
        const datasets = await this.persistence.listDatasets({
            configurationId: engineConfiguration.id,
        });
        const cases = [];
        let passed = true;
        for (const dataset of datasets) {
            const result = await this.evaluateDataset(
                engineConfiguration,
                dataset,
            );
            cases.push({
                datasetCode: dataset.code,
                passed: result.passed,
            });
            if (!result.passed) {
                passed = false;
            }
        }
        return {
            configurationCode: engineConfiguration.code,
            passed,
            cases,
        };
    }

    private async evaluateDataset(
        engineConfiguration: EngineConfiguration,
        dataset: EngineDataset,
    ) {
        const actual = await this.solveDataset(
            engineConfiguration,
            dataset.payload,
        );
        const passed = datasetPassed({
            kind: engineConfiguration.kind,
            expected: dataset.expectedResult,
            actual,
        });
        return {
            datasetCode: dataset.code,
            passed,
            expected: dataset.expectedResult,
            actual: mapSolverResultForApi(actual),
            explanationTrace: actual.trace ?? [],
        };
    }

    private async solveDataset(
        engineConfiguration: EngineConfiguration,
        payload: Record<string, unknown>,
    ): Promise<Record<string, unknown>> {
        const constraints = await this.persistence.listConstraints({
            configurationId: engineConfiguration.id,
        });
        const capacities = await this.persistence.listCapacities({
            configurationId: engineConfiguration.id,
        });
        if (engineConfiguration.kind === CONFIGURATION_KINDS.CSP) {
            return solveCsp(
                applyEngineConfigurationToCsp({
                    engineConfiguration,
                    constraints,
                    capacities,
                    payload,
                }),
            ) as unknown as Record<string, unknown>;
        }
        return solveSearchPath({
            algorithm: engineConfiguration.solverSettings.algorithm,
            input: applyEngineConfigurationToSearch({
                engineConfiguration,
                payload,
            }),
        }) as unknown as Record<string, unknown>;
    }
}

export { EngineConfigurationsService };
