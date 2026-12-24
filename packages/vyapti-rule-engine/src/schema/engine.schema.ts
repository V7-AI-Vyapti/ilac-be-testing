import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import {
    ENGINE_DEFAULTS,
    ENGINE_LIMITS,
    FLAG_SEVERITIES,
    PACK_STATUS,
    RULE_OPERATORS,
    RULE_TYPES,
    RUN_STATUS,
    RUN_TRIGGERS,
} from '../rule-engine.constants.js';

const ConditionLeafSchema = z.object({
    fact: z.string().trim().min(1).max(ENGINE_LIMITS.FACT),
    operator: z.enum(RULE_OPERATORS),
    value: z.unknown().optional(),
});

const ConditionNodeSchema: z.ZodType<{
    all?: unknown[];
    any?: unknown[];
    fact?: string;
    operator?: (typeof RULE_OPERATORS)[number];
    value?: unknown;
}> = z.lazy(function conditionNode() {
    return z.union([
        ConditionLeafSchema,
        z.object({
            all: z.array(ConditionNodeSchema).min(1),
        }),
        z.object({
            any: z.array(ConditionNodeSchema).min(1),
        }),
    ]);
});

const AddFactEventSchema = z.object({
    type: z.literal('add-fact'),
    params: z.object({
        fact: z.string().trim().min(1).max(ENGINE_LIMITS.FACT),
        value: z.unknown(),
    }),
});

const AddFlagEventSchema = z.object({
    type: z.literal('add-flag'),
    params: z.object({
        code: z.string().trim().min(1).max(ENGINE_LIMITS.CODE),
        severity: z.enum(FLAG_SEVERITIES),
        message: z.string().trim().min(1),
    }),
});

const AddRecommendationEventSchema = z.object({
    type: z.literal('add-recommendation'),
    params: z.object({
        code: z.string().trim().min(1).max(ENGINE_LIMITS.CODE),
        title: z.string().trim().min(1).max(ENGINE_LIMITS.TITLE),
        category: z.string().optional(),
        priority: z.number().int().optional(),
        reason: z.string().optional(),
        payload: z.record(z.string(), z.unknown()).optional(),
    }),
});

const RuleEventSchema = z.union([
    AddFactEventSchema,
    AddFlagEventSchema,
    AddRecommendationEventSchema,
]);

const PackSettingsSchema = z.object({
    maxPasses: z.number().int().positive().optional(),
    maxRecommendations: z.number().int().positive().optional(),
    includeHiddenFacts: z.boolean().optional(),
});

const CreatePackSchema = z.object({
    code: z.string().trim().min(1).max(ENGINE_LIMITS.KEY),
    scopeKey: z.string().trim().min(1).max(ENGINE_LIMITS.KEY),
    displayName: z.string().trim().min(1).max(ENGINE_LIMITS.TITLE),
    settings: PackSettingsSchema.optional(),
});

const UpdatePackSchema = z.object({
    displayName: z.string().trim().min(1).max(ENGINE_LIMITS.TITLE),
    settings: PackSettingsSchema.optional(),
});

const CreateRuleSchema = z.object({
    name: z.string().trim().min(1).max(ENGINE_LIMITS.NAME),
    type: z.enum([
        RULE_TYPES.FACT_DERIVATION,
        RULE_TYPES.FLAG,
        RULE_TYPES.RECOMMENDATION,
    ]),
    scopeKey: z.string().trim().min(1).max(ENGINE_LIMITS.KEY),
    scopeStep: z.string().trim().min(1).max(ENGINE_LIMITS.KEY),
    description: z.string().nullable().optional(),
    priority: z.number().int().min(0).optional(),
    salience: z.number().int().nullable().optional(),
    conditions: ConditionNodeSchema,
    event: RuleEventSchema,
    contradictionGroup: z.string().nullable().optional(),
    mutuallyExclusiveGroup: z.string().nullable().optional(),
    explanationTemplate: z.string().nullable().optional(),
});

const UpdateRuleSchema = CreateRuleSchema;

const FactCatalogItemSchema = z.object({
    factKey: z.string().trim().min(1).max(ENGINE_LIMITS.FACT),
    scopeKey: z.string().trim().min(1).max(ENGINE_LIMITS.KEY),
    scopeStep: z.string().trim().min(1).max(ENGINE_LIMITS.KEY).nullable().optional(),
    source: z.enum(['input', 'derived', 'system']),
    valueKind: z.string().nullable().optional(),
});

const ReplaceFactsSchema = z.object({
    facts: z.array(FactCatalogItemSchema),
});

const ScenarioExpectSchema = z.object({
    facts: z.record(z.string(), z.unknown()).optional(),
    flagCodes: z.array(z.string()).optional(),
    recommendationCodes: z.array(z.string()).optional(),
    topRecommendation: z.string().optional(),
    absentFacts: z.array(z.string()).optional(),
});

const ScenarioItemSchema = z.object({
    code: z.string().trim().min(1).max(ENGINE_LIMITS.KEY),
    title: z.string().trim().min(1).max(ENGINE_LIMITS.TITLE),
    scopeKey: z.string().trim().min(1).max(ENGINE_LIMITS.KEY),
    scopeStep: z.string().trim().min(1).max(ENGINE_LIMITS.KEY),
    facts: z.record(z.string(), z.unknown()),
    expect: ScenarioExpectSchema,
    required: z.boolean().optional(),
});

const ReplaceScenariosSchema = z.object({
    scenarios: z.array(ScenarioItemSchema),
});

const ValidatePackSchema = z.object({
    failOnWarnings: z.boolean().optional(),
    scopeKey: z.string().optional(),
    scopeStep: z.string().optional(),
});

const PlaygroundSchema = z.object({
    scopeKey: z.string().trim().min(1).max(ENGINE_LIMITS.KEY),
    scopeStep: z.string().trim().min(1).max(ENGINE_LIMITS.KEY),
    facts: z.record(z.string(), z.unknown()),
    persist: z.boolean().optional(),
});

const RuntimeRunSchema = z.object({
    trigger: z.enum(RUN_TRIGGERS).optional(),
    facts: z.record(z.string(), z.unknown()).optional(),
});

const VerifyRunSchema = z.object({
    rerun: z.boolean().optional(),
    expect: ScenarioExpectSchema,
});

const PackCodeParamsSchema = z.object({
    packCode: z.string(),
});

const RuleIdParamsSchema = z.object({
    ruleId: z.string(),
});

const RunIdParamsSchema = z.object({
    runId: z.string(),
});

const FactKeyParamsSchema = z.object({
    runId: z.string(),
    factKey: z.string(),
});

const RecommendationCodeParamsSchema = z.object({
    runId: z.string(),
    code: z.string(),
});

const ScopeStepParamsSchema = z.object({
    scopeKey: z.string(),
    scopeStep: z.string(),
});

const ScopeParamsSchema = z.object({
    scopeKey: z.string(),
});

const ListPacksQuerySchema = z.object({
    page: z.coerce.number().int().positive().default(ENGINE_DEFAULTS.PAGE),
    limit: z.coerce
        .number()
        .int()
        .positive()
        .max(ENGINE_DEFAULTS.MAX_LIMIT)
        .default(ENGINE_DEFAULTS.LIMIT),
    search: z.string().optional(),
    status: z
        .enum([PACK_STATUS.DRAFT, PACK_STATUS.ACTIVE, PACK_STATUS.ARCHIVED])
        .optional(),
    sortBy: z.enum(['code', 'displayName', 'status', 'version']).default('code'),
    sortOrder: z.enum(['ASC', 'DESC']).default('ASC'),
});

const ListRulesQuerySchema = z.object({
    page: z.coerce.number().int().positive().default(ENGINE_DEFAULTS.PAGE),
    limit: z.coerce
        .number()
        .int()
        .positive()
        .max(ENGINE_DEFAULTS.MAX_LIMIT)
        .default(ENGINE_DEFAULTS.LIMIT),
    search: z.string().optional(),
    scopeKey: z.string().optional(),
    scopeStep: z.string().optional(),
    type: z
        .enum([
            RULE_TYPES.FACT_DERIVATION,
            RULE_TYPES.FLAG,
            RULE_TYPES.RECOMMENDATION,
        ])
        .optional(),
    sortBy: z.enum(['name', 'priority', 'type', 'scopeStep']).default('name'),
    sortOrder: z.enum(['ASC', 'DESC']).default('ASC'),
});

const ListScenariosQuerySchema = z.object({
    scopeKey: z.string().optional(),
    scopeStep: z.string().optional(),
});

const ListRunsQuerySchema = z.object({
    page: z.coerce.number().int().positive().default(ENGINE_DEFAULTS.PAGE),
    limit: z.coerce
        .number()
        .int()
        .positive()
        .max(ENGINE_DEFAULTS.MAX_LIMIT)
        .default(ENGINE_DEFAULTS.LIMIT),
    search: z.string().optional(),
    packCode: z.string().optional(),
    scopeKey: z.string().optional(),
    scopeStep: z.string().optional(),
    userId: z.string().optional(),
    status: z
        .enum([
            RUN_STATUS.QUEUED,
            RUN_STATUS.RUNNING,
            RUN_STATUS.COMPLETED,
            RUN_STATUS.FAILED,
        ])
        .optional(),
    sortBy: z
        .enum(['createdAt', 'scopeKey', 'scopeStep', 'status'])
        .default('createdAt'),
    sortOrder: z.enum(['ASC', 'DESC']).default('DESC'),
});

const TraceQuerySchema = z.object({
    phase: z.string().optional(),
    eventType: z.string().optional(),
    ruleName: z.string().optional(),
});

class CreatePackRequestDto extends createZodDto(CreatePackSchema) {}
class UpdatePackRequestDto extends createZodDto(UpdatePackSchema) {}
class CreateRuleRequestDto extends createZodDto(CreateRuleSchema) {}
class UpdateRuleRequestDto extends createZodDto(UpdateRuleSchema) {}
class ReplaceFactsRequestDto extends createZodDto(ReplaceFactsSchema) {}
class ReplaceScenariosRequestDto extends createZodDto(ReplaceScenariosSchema) {}
class ValidatePackRequestDto extends createZodDto(ValidatePackSchema) {}
class PlaygroundRequestDto extends createZodDto(PlaygroundSchema) {}
class RuntimeRunRequestDto extends createZodDto(RuntimeRunSchema) {}
class VerifyRunRequestDto extends createZodDto(VerifyRunSchema) {}
class PackCodeParamsDto extends createZodDto(PackCodeParamsSchema) {}
class RuleIdParamsDto extends createZodDto(RuleIdParamsSchema) {}
class RunIdParamsDto extends createZodDto(RunIdParamsSchema) {}
class FactKeyParamsDto extends createZodDto(FactKeyParamsSchema) {}
class RecommendationCodeParamsDto extends createZodDto(
    RecommendationCodeParamsSchema,
) {}
class ScopeStepParamsDto extends createZodDto(ScopeStepParamsSchema) {}
class ScopeParamsDto extends createZodDto(ScopeParamsSchema) {}
class ListPacksQueryDto extends createZodDto(ListPacksQuerySchema) {}
class ListRulesQueryDto extends createZodDto(ListRulesQuerySchema) {}
class ListScenariosQueryDto extends createZodDto(ListScenariosQuerySchema) {}
class ListRunsQueryDto extends createZodDto(ListRunsQuerySchema) {}
class TraceQueryDto extends createZodDto(TraceQuerySchema) {}

export {
    CreatePackRequestDto,
    CreateRuleRequestDto,
    FactKeyParamsDto,
    ListPacksQueryDto,
    ListRulesQueryDto,
    ListRunsQueryDto,
    ListScenariosQueryDto,
    PackCodeParamsDto,
    PlaygroundRequestDto,
    RecommendationCodeParamsDto,
    ReplaceFactsRequestDto,
    ReplaceScenariosRequestDto,
    RuleIdParamsDto,
    RunIdParamsDto,
    RuntimeRunRequestDto,
    ScopeParamsDto,
    ScopeStepParamsDto,
    TraceQueryDto,
    UpdatePackRequestDto,
    UpdateRuleRequestDto,
    ValidatePackRequestDto,
    VerifyRunRequestDto,
};
