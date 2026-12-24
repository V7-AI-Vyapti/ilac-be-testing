import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';

class RuleEngineScenario extends CustomTypeormEntityBase {
    static tableName = 'rule_engine_scenario';
    static uniques = [['pack_id', 'code']];
    rule_engine_scenario_id = CustomTypeormFields.AutoPK({
        db_column: 'rule_engine_scenario_id',
    });
    scenario_id = CustomTypeormFields.CharacterString({
        db_column: 'scenario_id',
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
        null: false,
        blank: false,
        max_length: 80,
    });
    code = CustomTypeormFields.CharacterString({
        db_column: 'code',
        null: false,
        blank: false,
        max_length: 80,
    });
    title = CustomTypeormFields.CharacterString({
        db_column: 'title',
        null: false,
        blank: false,
        max_length: 200,
    });
    facts = CustomTypeormFields.JSON({
        db_column: 'facts',
        null: false,
        blank: false,
    });
    expect = CustomTypeormFields.JSON({
        db_column: 'expect',
        null: false,
        blank: false,
    });
    required = CustomTypeormFields.Boolean({
        db_column: 'required',
        null: false,
        blank: false,
        default: true,
    });
    is_active = CustomTypeormFields.Boolean({
        db_column: 'is_active',
        null: false,
        blank: false,
        default: true,
    });
}

export { RuleEngineScenario };
