import { Body, Controller, Param, Query, UseGuards } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    buildPaginationMeta,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { DECISION_ENGINE_ROUTE_PATHS } from '../decision-engines.config.js';
import {
    API_METHOD_TYPES,
    DECISION_ENGINE_MESSAGES,
    DECISION_ENGINE_TAGS,
    HTTP_STATUS_CODES,
} from '../decision-engines.constants.js';
import { ConfigureEngineGuard } from '../guards/configure-engine.guard.js';
import {
    ConfigurationCodeParamsDto,
    ConstraintParamsDto,
    CreateConstraintRequestDto,
    CreateEngineConfigurationRequestDto,
    DatasetParamsDto,
    ListEngineConfigurationsQueryDto,
    SaveCapacityRequestDto,
    SaveDatasetRequestDto,
    UpdateConstraintRequestDto,
    UpdateDatasetRequestDto,
    UpdateEngineConfigurationRequestDto,
} from '../schema/engine.schema.js';
import { EngineConfigurationsService } from '../services/engine-configurations.service.js';

@Controller()
@UseGuards(ConfigureEngineGuard)
class EngineConfigurationsController {
    constructor(
        private readonly engineConfigurations: EngineConfigurationsService,
    ) {}

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: DECISION_ENGINE_ROUTE_PATHS.CONFIGURATIONS,
        tags: DECISION_ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]:
                DECISION_ENGINE_MESSAGES.CONFIGURATIONS_FETCHED,
        },
    })
    async listEngineConfigurations(
        @Query() query: ListEngineConfigurationsQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const result =
            await this.engineConfigurations.listEngineConfigurations(query);
        return apiSuccess(result.rows, {
            message: DECISION_ENGINE_MESSAGES.CONFIGURATIONS_FETCHED,
            meta: buildPaginationMeta(query.page, query.limit, result.total),
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: DECISION_ENGINE_ROUTE_PATHS.CONFIGURATIONS,
        tags: DECISION_ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.CREATED]:
                DECISION_ENGINE_MESSAGES.CONFIGURATION_CREATED,
            [HTTP_STATUS_CODES.CONFLICT]:
                DECISION_ENGINE_MESSAGES.CONFIGURATION_CODE_EXISTS,
        },
    })
    async createEngineConfiguration(
        @Body() payload: CreateEngineConfigurationRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const engineConfiguration =
            await this.engineConfigurations.createEngineConfiguration(payload);
        return apiSuccess(engineConfiguration, {
            message: DECISION_ENGINE_MESSAGES.CONFIGURATION_CREATED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: DECISION_ENGINE_ROUTE_PATHS.CONFIGURATION_BY_CODE,
        tags: DECISION_ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]:
                DECISION_ENGINE_MESSAGES.CONFIGURATION_FETCHED,
            [HTTP_STATUS_CODES.NOT_FOUND]:
                DECISION_ENGINE_MESSAGES.CONFIGURATION_NOT_FOUND,
        },
    })
    async getEngineConfiguration(
        @Param() params: ConfigurationCodeParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const engineConfiguration =
            await this.engineConfigurations.getEngineConfiguration(
                params.configurationCode,
            );
        return apiSuccess(engineConfiguration, {
            message: DECISION_ENGINE_MESSAGES.CONFIGURATION_FETCHED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.PUT,
        path: DECISION_ENGINE_ROUTE_PATHS.CONFIGURATION_BY_CODE,
        tags: DECISION_ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]:
                DECISION_ENGINE_MESSAGES.CONFIGURATION_UPDATED,
        },
    })
    async updateEngineConfiguration(
        @Param() params: ConfigurationCodeParamsDto,
        @Body() payload: UpdateEngineConfigurationRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const engineConfiguration =
            await this.engineConfigurations.updateEngineConfiguration({
                configurationCode: params.configurationCode,
                payload,
            });
        return apiSuccess(engineConfiguration, {
            message: DECISION_ENGINE_MESSAGES.CONFIGURATION_UPDATED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: DECISION_ENGINE_ROUTE_PATHS.CONFIGURATION_CONSTRAINTS,
        tags: DECISION_ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: DECISION_ENGINE_MESSAGES.CONSTRAINTS_FETCHED,
        },
    })
    async listEngineConstraints(
        @Param() params: ConfigurationCodeParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const constraints =
            await this.engineConfigurations.listEngineConstraints(
                params.configurationCode,
            );
        return apiSuccess(constraints, {
            message: DECISION_ENGINE_MESSAGES.CONSTRAINTS_FETCHED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: DECISION_ENGINE_ROUTE_PATHS.CONFIGURATION_CONSTRAINTS,
        tags: DECISION_ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.CREATED]:
                DECISION_ENGINE_MESSAGES.CONSTRAINT_CREATED,
        },
    })
    async addEngineConstraint(
        @Param() params: ConfigurationCodeParamsDto,
        @Body() payload: CreateConstraintRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const constraint = await this.engineConfigurations.addEngineConstraint({
            configurationCode: params.configurationCode,
            payload,
        });
        return apiSuccess(constraint, {
            message: DECISION_ENGINE_MESSAGES.CONSTRAINT_CREATED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.PUT,
        path: DECISION_ENGINE_ROUTE_PATHS.CONFIGURATION_CONSTRAINT_BY_ID,
        tags: DECISION_ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: DECISION_ENGINE_MESSAGES.CONSTRAINT_UPDATED,
        },
    })
    async updateEngineConstraint(
        @Param() params: ConstraintParamsDto,
        @Body() payload: UpdateConstraintRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const constraint =
            await this.engineConfigurations.updateEngineConstraint({
                configurationCode: params.configurationCode,
                constraintId: params.constraintId,
                payload,
            });
        return apiSuccess(constraint, {
            message: DECISION_ENGINE_MESSAGES.CONSTRAINT_UPDATED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: DECISION_ENGINE_ROUTE_PATHS.CONFIGURATION_CAPACITIES,
        tags: DECISION_ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: DECISION_ENGINE_MESSAGES.CAPACITIES_FETCHED,
        },
    })
    async listEngineCapacities(
        @Param() params: ConfigurationCodeParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const capacities = await this.engineConfigurations.listEngineCapacities(
            params.configurationCode,
        );
        return apiSuccess(capacities, {
            message: DECISION_ENGINE_MESSAGES.CAPACITIES_FETCHED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.PUT,
        path: DECISION_ENGINE_ROUTE_PATHS.CONFIGURATION_CAPACITIES,
        tags: DECISION_ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: DECISION_ENGINE_MESSAGES.CAPACITY_SAVED,
        },
    })
    async setEngineCapacity(
        @Param() params: ConfigurationCodeParamsDto,
        @Body() payload: SaveCapacityRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const capacity = await this.engineConfigurations.setEngineCapacity({
            configurationCode: params.configurationCode,
            payload,
        });
        return apiSuccess(capacity, {
            message: DECISION_ENGINE_MESSAGES.CAPACITY_SAVED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: DECISION_ENGINE_ROUTE_PATHS.CONFIGURATION_DATASETS,
        tags: DECISION_ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: DECISION_ENGINE_MESSAGES.DATASETS_FETCHED,
        },
    })
    async listEngineDatasets(
        @Param() params: ConfigurationCodeParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const datasets = await this.engineConfigurations.listEngineDatasets(
            params.configurationCode,
        );
        return apiSuccess(datasets, {
            message: DECISION_ENGINE_MESSAGES.DATASETS_FETCHED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: DECISION_ENGINE_ROUTE_PATHS.CONFIGURATION_DATASETS,
        tags: DECISION_ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.CREATED]: DECISION_ENGINE_MESSAGES.DATASET_SAVED,
            [HTTP_STATUS_CODES.CONFLICT]:
                DECISION_ENGINE_MESSAGES.DATASET_CODE_EXISTS,
        },
    })
    async saveEngineDataset(
        @Param() params: ConfigurationCodeParamsDto,
        @Body() payload: SaveDatasetRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const dataset = await this.engineConfigurations.saveEngineDataset({
            configurationCode: params.configurationCode,
            payload,
        });
        return apiSuccess(dataset, {
            message: DECISION_ENGINE_MESSAGES.DATASET_SAVED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.PUT,
        path: DECISION_ENGINE_ROUTE_PATHS.CONFIGURATION_DATASET_BY_CODE,
        tags: DECISION_ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: DECISION_ENGINE_MESSAGES.DATASET_UPDATED,
        },
    })
    async updateEngineDataset(
        @Param() params: DatasetParamsDto,
        @Body() payload: UpdateDatasetRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const dataset = await this.engineConfigurations.updateEngineDataset({
            configurationCode: params.configurationCode,
            datasetCode: params.datasetCode,
            payload,
        });
        return apiSuccess(dataset, {
            message: DECISION_ENGINE_MESSAGES.DATASET_UPDATED,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: DECISION_ENGINE_ROUTE_PATHS.CONFIGURATION_DATASET_RUN,
        tags: DECISION_ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]: DECISION_ENGINE_MESSAGES.DATASET_RAN,
        },
    })
    async runEngineDataset(
        @Param() params: DatasetParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const result = await this.engineConfigurations.runEngineDataset({
            configurationCode: params.configurationCode,
            datasetCode: params.datasetCode,
        });
        return apiSuccess(result, {
            message: DECISION_ENGINE_MESSAGES.DATASET_RAN,
        });
    }

    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: DECISION_ENGINE_ROUTE_PATHS.CONFIGURATION_TEST,
        tags: DECISION_ENGINE_TAGS,
        responses: {
            [HTTP_STATUS_CODES.OK]:
                DECISION_ENGINE_MESSAGES.CONFIGURATION_TESTED,
        },
    })
    async testEngineConfiguration(
        @Param() params: ConfigurationCodeParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const result =
            await this.engineConfigurations.testEngineConfiguration(
                params.configurationCode,
            );
        return apiSuccess(result, {
            message: DECISION_ENGINE_MESSAGES.CONFIGURATION_TESTED,
        });
    }
}

export { EngineConfigurationsController };
