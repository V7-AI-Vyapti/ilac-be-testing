import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';

class RuleEngineFact extends CustomTypeormEntityBase {
    static tableName = 'rule_engine_fact';
    static uniques = [['pack_id', 'fact_key']];
    rule_engine_fact_id = CustomTypeormFields.AutoPK({
        db_column: 'rule_engine_fact_id',
    });
    fact_id = CustomTypeormFields.CharacterString({
        db_column: 'fact_id',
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
    scope_key = CustomTypeormFields.CharacterString({
        db_column: 'scope_key',
        null: false,
        blank: false,
        max_length: 80,
    });
    scope_step = CustomTypeormFields.CharacterString({
        db_column: 'scope_step',
        null: true,
        blank: true,
        max_length: 80,
    });
    fact_key = CustomTypeormFields.CharacterString({
        db_column: 'fact_key',
        null: false,
        blank: false,
        max_length: 160,
    });
    source = CustomTypeormFields.CharacterString({
        db_column: 'source',
        null: false,
        blank: false,
        max_length: 32,
    });
    value_kind = CustomTypeormFields.CharacterString({
        db_column: 'value_kind',
        null: true,
        blank: true,
        max_length: 30,
    });
}

export { RuleEngineFact };
