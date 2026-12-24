import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';

class RuleEngineRun extends CustomTypeormEntityBase {
    static tableName = 'rule_engine_run';
    rule_engine_run_id = CustomTypeormFields.AutoPK({
        db_column: 'rule_engine_run_id',
    });
    run_id = CustomTypeormFields.CharacterString({
        db_column: 'run_id',
        null: false,
        blank: false,
        max_length: 64,
    });
    pack_id = CustomTypeormFields.CharacterString({
        db_column: 'pack_id',
        null: false,
        blank: false,
        max_length: 64,
    });
    pack_code = CustomTypeormFields.CharacterString({
        db_column: 'pack_code',
        null: false,
        blank: false,
        max_length: 80,
    });
    pack_version = CustomTypeormFields.Integer({
        db_column: 'pack_version',
        null: false,
        blank: false,
        default: 1,
    });
    user_id = CustomTypeormFields.CharacterString({
        db_column: 'user_id',
        null: false,
        blank: false,
        max_length: 64,
    });
    scope_key = CustomTypeormFields.CharacterString({
        db_column: 'scope_key',
        null: false,
        blank: false,
        max_length: 80,
    });
    scope_step = CustomTypeormFields.CharacterString({
        db_column: 'scope_step',
        null: false,
        blank: false,
        max_length: 80,
    });
    trigger = CustomTypeormFields.CharacterString({
        db_column: 'trigger',
        null: false,
        blank: false,
        max_length: 32,
    });
    status = CustomTypeormFields.CharacterString({
        db_column: 'status',
        null: false,
        blank: false,
        max_length: 24,
    });
    payload = CustomTypeormFields.JSON({
        db_column: 'payload',
        null: false,
        blank: false,
    });
    created_at = CustomTypeormFields.CharacterString({
        db_column: 'created_at',
        null: false,
        blank: false,
        max_length: 64,
    });
    updated_at = CustomTypeormFields.CharacterString({
        db_column: 'updated_at',
        null: false,
        blank: false,
        max_length: 64,
    });
}

export { RuleEngineRun };
