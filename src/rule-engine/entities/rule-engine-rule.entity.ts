import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';

class RuleEngineRule extends CustomTypeormEntityBase {
    static tableName = 'rule_engine_rule';
    static uniques = [['pack_id', 'name']];
    rule_engine_rule_id = CustomTypeormFields.AutoPK({
        db_column: 'rule_engine_rule_id',
    });
    rule_id = CustomTypeormFields.CharacterString({
        db_column: 'rule_id',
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
    name = CustomTypeormFields.CharacterString({
        db_column: 'name',
        null: false,
        blank: false,
        max_length: 220,
    });
    rule_type = CustomTypeormFields.CharacterString({
        db_column: 'rule_type',
        null: false,
        blank: false,
        max_length: 32,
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
    description = CustomTypeormFields.Text({
        db_column: 'description',
        null: true,
        blank: true,
    });
    priority = CustomTypeormFields.Integer({
        db_column: 'priority',
        null: false,
        blank: false,
        default: 100,
    });
    salience = CustomTypeormFields.Integer({
        db_column: 'salience',
        null: true,
        blank: true,
    });
    conditions = CustomTypeormFields.JSON({
        db_column: 'conditions',
        null: false,
        blank: false,
    });
    event = CustomTypeormFields.JSON({
        db_column: 'event',
        null: false,
        blank: false,
    });
    contradiction_group = CustomTypeormFields.CharacterString({
        db_column: 'contradiction_group',
        null: true,
        blank: true,
        max_length: 120,
    });
    mutually_exclusive_group = CustomTypeormFields.CharacterString({
        db_column: 'mutually_exclusive_group',
        null: true,
        blank: true,
        max_length: 120,
    });
    explanation_template = CustomTypeormFields.Text({
        db_column: 'explanation_template',
        null: true,
        blank: true,
    });
    is_active = CustomTypeormFields.Boolean({
        db_column: 'is_active',
        null: false,
        blank: false,
        default: true,
    });
    approval_status = CustomTypeormFields.CharacterString({
        db_column: 'approval_status',
        null: false,
        blank: false,
        max_length: 16,
    });
    version = CustomTypeormFields.Integer({
        db_column: 'version',
        null: false,
        blank: false,
        default: 1,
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
    deleted_at = CustomTypeormFields.CharacterString({
        db_column: 'deleted_at',
        null: true,
        blank: true,
        max_length: 64,
    });
}

export { RuleEngineRule };
