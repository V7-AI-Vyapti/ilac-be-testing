import { DataSource } from 'typeorm';
import { getEntityWithName } from '@vyapti/core';
import type { SessionUser } from '@vyapti/rule-engine';
import { parsePositiveId } from '@auth/utils/parse-positive-id.util';
import { readBoolean, readString } from '@vulcan/shared/utils/record-readers';
import {
    GENERATED_RULE_ENGINE_ADMIN_ROLE_NAME,
    GENERATED_RULE_ENGINE_ENTITY_NAMES,
} from '../rule-engine.constants';

let engineDataSource: DataSource | undefined;

function bindRuleEngineDataSource(value: DataSource): void {
    engineDataSource = value;
}

function requireRuleEngineDataSource(): DataSource {
    if (!engineDataSource) {
        throw new Error('Rule Engine DataSource is not bound');
    }
    return engineDataSource;
}

async function canConfigureEngine(user: SessionUser): Promise<boolean> {
    const userId = parsePositiveId(user.id);
    if (userId == null) {
        return false;
    }
    const dataSource = requireRuleEngineDataSource();
    const userEntity = getEntityWithName(
        GENERATED_RULE_ENGINE_ENTITY_NAMES.USER,
        dataSource,
    );
    const userRow = await userEntity.getByPk(userId);
    if (!userRow) {
        return false;
    }
    const roleId = readRoleId(userRow);
    if (roleId == null) {
        return false;
    }
    const roleEntity = getEntityWithName(
        GENERATED_RULE_ENGINE_ENTITY_NAMES.ROLE,
        dataSource,
    );
    const role = await roleEntity.getByPk(roleId);
    if (!role) {
        return false;
    }
    if (readBoolean(role, 'full_access')) {
        return true;
    }
    return (
        readBoolean(role, 'is_system') &&
        readString(role, 'name') === GENERATED_RULE_ENGINE_ADMIN_ROLE_NAME
    );
}

function readRoleId(record: unknown): number | null {
    if (!record || typeof record !== 'object') {
        return null;
    }
    const value = (record as Record<string, unknown>)['role_id'];
    if (value == null) {
        return null;
    }
    const parsed = Number(value);
    if (!Number.isInteger(parsed) || parsed < 1) {
        return null;
    }
    return parsed;
}

export { bindRuleEngineDataSource, canConfigureEngine };
