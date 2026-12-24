import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';

class DecisionEngineConstraint extends CustomTypeormEntityBase {
    static tableName = 'decision_engine_constraint';
    decision_engine_constraint_id = CustomTypeormFields.AutoPK({
        db_column: 'decision_engine_constraint_id',
    });
    constraint_id = CustomTypeormFields.CharacterString({
        db_column: 'constraint_id',
        null: false,
        blank: false,
        max_length: 64,
    });
    configuration_id = CustomTypeormFields.CharacterString({
        db_column: 'configuration_id',
        null: false,
        blank: false,
        max_length: 64,
    });
    kind = CustomTypeormFields.CharacterString({
        db_column: 'kind',
        null: false,
        blank: false,
        max_length: 64,
    });
    parameters = CustomTypeormFields.JSON({
        db_column: 'parameters',
        null: false,
        blank: false,
    });
    hardness = CustomTypeormFields.CharacterString({
        db_column: 'hardness',
        null: false,
        blank: false,
        max_length: 8,
    });
    enabled = CustomTypeormFields.Boolean({
        db_column: 'enabled',
        null: false,
        blank: false,
        default: true,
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

export { DecisionEngineConstraint };
