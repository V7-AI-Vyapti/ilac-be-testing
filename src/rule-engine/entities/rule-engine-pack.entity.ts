import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';

class RuleEnginePack extends CustomTypeormEntityBase {
    static tableName = 'rule_engine_pack';
    static uniques = [['code']];
    rule_engine_pack_id = CustomTypeormFields.AutoPK({
        db_column: 'rule_engine_pack_id',
    });
    pack_id = CustomTypeormFields.CharacterString({
        db_column: 'pack_id',
        null: false,
        blank: false,
        max_length: 64,
    });
    code = CustomTypeormFields.CharacterString({
        db_column: 'code',
        null: false,
        blank: false,
        max_length: 80,
    });
    scope_key = CustomTypeormFields.CharacterString({
        db_column: 'scope_key',
        null: false,
        blank: false,
        max_length: 80,
    });
    display_name = CustomTypeormFields.CharacterString({
        db_column: 'display_name',
        null: false,
        blank: false,
        max_length: 200,
    });
    status = CustomTypeormFields.CharacterString({
        db_column: 'status',
        null: false,
        blank: false,
        max_length: 20,
    });
    version = CustomTypeormFields.Integer({
        db_column: 'version',
        null: false,
        blank: false,
        default: 1,
    });
    settings = CustomTypeormFields.JSON({
        db_column: 'settings',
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

export { RuleEnginePack };
