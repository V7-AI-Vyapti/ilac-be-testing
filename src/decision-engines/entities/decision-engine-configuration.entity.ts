import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';

class DecisionEngineConfiguration extends CustomTypeormEntityBase {
    static tableName = 'decision_engine_configuration';
    static uniques = [['code']];
    decision_engine_configuration_id = CustomTypeormFields.AutoPK({
        db_column: 'decision_engine_configuration_id',
    });
    configuration_id = CustomTypeormFields.CharacterString({
        db_column: 'configuration_id',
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
    kind = CustomTypeormFields.CharacterString({
        db_column: 'kind',
        null: false,
        blank: false,
        max_length: 16,
    });
    title = CustomTypeormFields.CharacterString({
        db_column: 'title',
        null: false,
        blank: false,
        max_length: 200,
    });
    enabled = CustomTypeormFields.Boolean({
        db_column: 'enabled',
        null: false,
        blank: false,
        default: true,
    });
    solver_settings = CustomTypeormFields.JSON({
        db_column: 'solver_settings',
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

export { DecisionEngineConfiguration };
