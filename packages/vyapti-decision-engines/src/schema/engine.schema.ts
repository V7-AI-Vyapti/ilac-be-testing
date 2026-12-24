import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import {
    CONFIGURATION_KINDS,
    CONSTRAINT_KINDS,
    DECISION_ENGINE_DEFAULTS,
    DECISION_ENGINE_LIMITS,
    RUN_STATUS,
} from '../decision-engines.constants.js';

const EngineConfigurationSettingsSchema = z.object({
    valueOrder: z.array(z.string().trim().min(1)).optional(),
    ownerLimitPerValue: z.number().int().positive().optional(),
    heuristicMode: z.enum(['levelClimb', 'straightLine', 'explicit']).optional(),
    compare: z.boolean().optional(),
    algorithm: z.enum(['astar', 'greedy']).optional(),
});

const CreateEngineConfigurationSchema = z.object({
    code: z.string().trim().min(1).max(DECISION_ENGINE_LIMITS.KEY),
    kind: z.enum([CONFIGURATION_KINDS.CSP, CONFIGURATION_KINDS.SEARCH]),
    title: z.string().trim().min(1).max(DECISION_ENGINE_LIMITS.TITLE),
    enabled: z.boolean().optional(),
    solverSettings: EngineConfigurationSettingsSchema.optional(),
});

const UpdateEngineConfigurationSchema = z.object({
    title: z.string().trim().min(1).max(DECISION_ENGINE_LIMITS.TITLE),
    enabled: z.boolean().optional(),
    solverSettings: EngineConfigurationSettingsSchema.optional(),
});

const CreateConstraintSchema = z.object({
    kind: z.enum(CONSTRAINT_KINDS),
    parameters: z.record(z.string(), z.unknown()),
    hardness: z.enum(['hard', 'soft']).optional(),
    enabled: z.boolean().optional(),
});

const UpdateConstraintSchema = CreateConstraintSchema;

const SaveCapacitySchema = z.object({
    capacitySlot: z.string().trim().min(1).max(DECISION_ENGINE_LIMITS.SLOT),
    capacity: z.number().int().min(0),
});

const SaveDatasetSchema = z.object({
    code: z.string().trim().min(1).max(DECISION_ENGINE_LIMITS.KEY),
    title: z.string().trim().min(1).max(DECISION_ENGINE_LIMITS.TITLE),
    payload: z.record(z.string(), z.unknown()),
    expectedResult: z.record(z.string(), z.unknown()),
});

const UpdateDatasetSchema = z.object({
    title: z.string().trim().min(1).max(DECISION_ENGINE_LIMITS.TITLE),
    payload: z.record(z.string(), z.unknown()),
    expectedResult: z.record(z.string(), z.unknown()),
});

const CspVariableSchema = z.object({
    id: z.string().trim().min(1),
    label: z.string().optional(),
    owner: z.string().trim().min(1),
    allowedValues: z.array(z.string().trim().min(1)).min(1),
    predecessor: z.string().nullable().optional(),
});

const CspHardRuleSchema = z.union([
    z.object({
        kind: z.literal('unavailable_owner'),
        owner: z.string().trim().min(1),
        value: z.string().trim().min(1),
    }),
    z.object({
        kind: z.literal('capacity'),
        value: z.string().trim().min(1),
        capacity: z.number().int().min(0),
    }),
]);

const CspSolveSchema = z.object({
    configurationCode: z
        .string()
        .trim()
        .min(1)
        .max(DECISION_ENGINE_LIMITS.KEY)
        .optional(),
    variables: z.array(CspVariableSchema).min(1),
    valueOrder: z.array(z.string().trim().min(1)).min(1),
    resources: z.object({
        ownerLimitPerValue: z.number().int().positive().optional(),
        capacityByValue: z.record(z.string(), z.number().int().min(0)),
    }),
    hardRules: z.array(CspHardRuleSchema).optional(),
});

const SearchNodeSchema = z.object({
    id: z.string().trim().min(1),
    label: z.string().optional(),
    level: z.number().optional(),
    coordinates: z
        .object({
            x: z.number(),
            y: z.number(),
        })
        .optional(),
});

const SearchSolveSchema = z.object({
    configurationCode: z
        .string()
        .trim()
        .min(1)
        .max(DECISION_ENGINE_LIMITS.KEY)
        .optional(),
    nodes: z.array(SearchNodeSchema).min(1),
    edges: z.array(
        z.object({
            from: z.string().trim().min(1),
            to: z.string().trim().min(1),
            cost: z.number(),
        }),
    ),
    start: z.string().trim().min(1),
    goal: z.string().trim().min(1),
    heuristicMode: z.enum(['levelClimb', 'straightLine', 'explicit']),
    heuristic: z.record(z.string(), z.number()).optional(),
    compare: z.boolean().optional(),
});

const ProposeSchema = z.object({
    datasetCode: z
        .string()
        .trim()
        .min(1)
        .max(DECISION_ENGINE_LIMITS.KEY)
        .optional(),
    payload: z.record(z.string(), z.unknown()).optional(),
});

const RejectRunSchema = z.object({
    reason: z.string().trim().min(1),
});

const ConfigurationCodeParamsSchema = z.object({
    configurationCode: z.string().trim().min(1),
});

const ConstraintParamsSchema = z.object({
    configurationCode: z.string().trim().min(1),
    constraintId: z.string().trim().min(1),
});

const DatasetParamsSchema = z.object({
    configurationCode: z.string().trim().min(1),
    datasetCode: z.string().trim().min(1),
});

const RunIdParamsSchema = z.object({
    runId: z.string().trim().min(1),
});

const ListEngineConfigurationsQuerySchema = z.object({
    page: z.coerce
        .number()
        .int()
        .positive()
        .default(DECISION_ENGINE_DEFAULTS.PAGE),
    limit: z.coerce
        .number()
        .int()
        .positive()
        .max(DECISION_ENGINE_DEFAULTS.MAX_LIMIT)
        .default(DECISION_ENGINE_DEFAULTS.LIMIT),
    search: z.string().optional(),
    kind: z
        .enum([CONFIGURATION_KINDS.CSP, CONFIGURATION_KINDS.SEARCH])
        .optional(),
    sortBy: z.enum(['code', 'title', 'kind']).default('code'),
    sortOrder: z.enum(['ASC', 'DESC']).default('ASC'),
});

const ListRunsQuerySchema = z.object({
    page: z.coerce
        .number()
        .int()
        .positive()
        .default(DECISION_ENGINE_DEFAULTS.PAGE),
    limit: z.coerce
        .number()
        .int()
        .positive()
        .max(DECISION_ENGINE_DEFAULTS.MAX_LIMIT)
        .default(DECISION_ENGINE_DEFAULTS.LIMIT),
    configurationCode: z.string().optional(),
    userId: z.string().optional(),
    runStatus: z
        .enum([RUN_STATUS.PROPOSED, RUN_STATUS.CONFIRMED, RUN_STATUS.REJECTED])
        .optional(),
    sortBy: z
        .enum(['createdAt', 'configurationCode', 'runStatus'])
        .default('createdAt'),
    sortOrder: z.enum(['ASC', 'DESC']).default('DESC'),
});

class CreateEngineConfigurationRequestDto extends createZodDto(
    CreateEngineConfigurationSchema,
) {}
class UpdateEngineConfigurationRequestDto extends createZodDto(
    UpdateEngineConfigurationSchema,
) {}
class CreateConstraintRequestDto extends createZodDto(CreateConstraintSchema) {}
class UpdateConstraintRequestDto extends createZodDto(UpdateConstraintSchema) {}
class SaveCapacityRequestDto extends createZodDto(SaveCapacitySchema) {}
class SaveDatasetRequestDto extends createZodDto(SaveDatasetSchema) {}
class UpdateDatasetRequestDto extends createZodDto(UpdateDatasetSchema) {}
class CspSolveRequestDto extends createZodDto(CspSolveSchema) {}
class SearchSolveRequestDto extends createZodDto(SearchSolveSchema) {}
class ProposeRequestDto extends createZodDto(ProposeSchema) {}
class RejectRunRequestDto extends createZodDto(RejectRunSchema) {}
class ConfigurationCodeParamsDto extends createZodDto(
    ConfigurationCodeParamsSchema,
) {}
class ConstraintParamsDto extends createZodDto(ConstraintParamsSchema) {}
class DatasetParamsDto extends createZodDto(DatasetParamsSchema) {}
class RunIdParamsDto extends createZodDto(RunIdParamsSchema) {}
class ListEngineConfigurationsQueryDto extends createZodDto(
    ListEngineConfigurationsQuerySchema,
) {}
class ListRunsQueryDto extends createZodDto(ListRunsQuerySchema) {}

export {
    ConfigurationCodeParamsDto,
    ConstraintParamsDto,
    CreateConstraintRequestDto,
    CreateEngineConfigurationRequestDto,
    CspSolveRequestDto,
    DatasetParamsDto,
    ListEngineConfigurationsQueryDto,
    ListRunsQueryDto,
    ProposeRequestDto,
    RejectRunRequestDto,
    RunIdParamsDto,
    SaveCapacityRequestDto,
    SaveDatasetRequestDto,
    SearchSolveRequestDto,
    UpdateConstraintRequestDto,
    UpdateDatasetRequestDto,
    UpdateEngineConfigurationRequestDto,
};
