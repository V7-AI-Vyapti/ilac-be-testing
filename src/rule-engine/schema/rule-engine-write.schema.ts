import { z } from 'zod';

const RuleEnginePackWriteSchema = z.object({
    pack_id: z.string().trim().min(1).max(64),
    code: z.string().trim().min(1).max(80),
    scope_key: z.string().trim().min(1).max(80),
    display_name: z.string().trim().min(1).max(200),
    status: z.string().trim().min(1).max(20),
    version: z.number().int().positive(),
    settings: z.unknown(),
    created_at: z.string().trim().min(1).max(64),
    updated_at: z.string().trim().min(1).max(64),
});

const RuleEngineRuleWriteSchema = z.object({
    rule_id: z.string().trim().min(1).max(64),
    pack_id: z.string().trim().min(1).max(64),
    pack_code: z.string().trim().min(1).max(80),
    name: z.string().trim().min(1).max(220),
    rule_type: z.string().trim().min(1).max(32),
    scope_key: z.string().trim().min(1).max(80),
    scope_step: z.string().trim().min(1).max(80),
    description: z.string().nullable(),
    priority: z.number().int(),
    salience: z.number().int().nullable(),
    conditions: z.unknown(),
    event: z.unknown(),
    contradiction_group: z.string().nullable(),
    mutually_exclusive_group: z.string().nullable(),
    explanation_template: z.string().nullable(),
    is_active: z.boolean(),
    approval_status: z.string().trim().min(1).max(16),
    version: z.number().int().positive(),
    created_at: z.string().trim().min(1).max(64),
    updated_at: z.string().trim().min(1).max(64),
    deleted_at: z.string().nullable(),
});

const RuleEngineFactWriteSchema = z.object({
    fact_id: z.string().trim().min(1).max(64),
    pack_id: z.string().trim().min(1).max(64),
    scope_key: z.string().trim().min(1).max(80),
    scope_step: z.string().nullable(),
    fact_key: z.string().trim().min(1).max(160),
    source: z.string().trim().min(1).max(32),
    value_kind: z.string().nullable(),
});

const RuleEngineScenarioWriteSchema = z.object({
    scenario_id: z.string().trim().min(1).max(64),
    pack_id: z.string().trim().min(1).max(64),
    scope_key: z.string().trim().min(1).max(80),
    scope_step: z.string().trim().min(1).max(80),
    code: z.string().trim().min(1).max(80),
    title: z.string().trim().min(1).max(200),
    facts: z.unknown(),
    expect: z.unknown(),
    required: z.boolean(),
    is_active: z.boolean(),
});

const RuleEngineRunWriteSchema = z.object({
    run_id: z.string().trim().min(1).max(64),
    pack_id: z.string().trim().min(1).max(64),
    pack_code: z.string().trim().min(1).max(80),
    pack_version: z.number().int().positive(),
    user_id: z.string().trim().min(1).max(64),
    scope_key: z.string().trim().min(1).max(80),
    scope_step: z.string().trim().min(1).max(80),
    trigger: z.string().trim().min(1).max(32),
    status: z.string().trim().min(1).max(24),
    payload: z.unknown(),
    created_at: z.string().trim().min(1).max(64),
    updated_at: z.string().trim().min(1).max(64),
});

export {
    RuleEngineFactWriteSchema,
    RuleEnginePackWriteSchema,
    RuleEngineRuleWriteSchema,
    RuleEngineRunWriteSchema,
    RuleEngineScenarioWriteSchema,
};
