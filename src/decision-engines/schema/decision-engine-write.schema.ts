import { z } from 'zod';

const DecisionEngineConfigurationWriteSchema = z.object({
    configuration_id: z.string().trim().min(1).max(64),
    code: z.string().trim().min(1).max(80),
    kind: z.string().trim().min(1).max(16),
    title: z.string().trim().min(1).max(200),
    enabled: z.boolean(),
    solver_settings: z.unknown(),
    created_at: z.string().trim().min(1).max(64),
    updated_at: z.string().trim().min(1).max(64),
});

const DecisionEngineConstraintWriteSchema = z.object({
    constraint_id: z.string().trim().min(1).max(64),
    configuration_id: z.string().trim().min(1).max(64),
    kind: z.string().trim().min(1).max(64),
    parameters: z.unknown(),
    hardness: z.string().trim().min(1).max(8),
    enabled: z.boolean(),
    created_at: z.string().trim().min(1).max(64),
    updated_at: z.string().trim().min(1).max(64),
});

const DecisionEngineCapacityWriteSchema = z.object({
    capacity_id: z.string().trim().min(1).max(64),
    configuration_id: z.string().trim().min(1).max(64),
    capacity_slot: z.string().trim().min(1).max(40),
    capacity: z.number().int().min(0),
    created_at: z.string().trim().min(1).max(64),
    updated_at: z.string().trim().min(1).max(64),
});

const DecisionEngineDatasetWriteSchema = z.object({
    dataset_id: z.string().trim().min(1).max(64),
    configuration_id: z.string().trim().min(1).max(64),
    code: z.string().trim().min(1).max(80),
    title: z.string().trim().min(1).max(200),
    payload: z.unknown(),
    expected_result: z.unknown(),
    created_at: z.string().trim().min(1).max(64),
    updated_at: z.string().trim().min(1).max(64),
});

const DecisionEngineRunWriteSchema = z.object({
    run_id: z.string().trim().min(1).max(64),
    configuration_id: z.string().trim().min(1).max(64),
    configuration_code: z.string().trim().min(1).max(80),
    dataset_id: z.string().nullable(),
    source: z.string().trim().min(1).max(32),
    user_id: z.string().trim().min(1).max(64),
    kind: z.string().trim().min(1).max(16),
    payload: z.unknown(),
    run_status: z.string().trim().min(1).max(20),
    created_at: z.string().trim().min(1).max(64),
    updated_at: z.string().trim().min(1).max(64),
});

export {
    DecisionEngineCapacityWriteSchema,
    DecisionEngineConfigurationWriteSchema,
    DecisionEngineConstraintWriteSchema,
    DecisionEngineDatasetWriteSchema,
    DecisionEngineRunWriteSchema,
};
