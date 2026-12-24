import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';

class DecisionEngineCapacity extends CustomTypeormEntityBase {
    static tableName = 'decision_engine_capacity';
    static uniques = [['configuration_id', 'capacity_slot']];
    decision_engine_capacity_id = CustomTypeormFields.AutoPK({
        db_column: 'decision_engine_capacity_id',
    });
    capacity_id = CustomTypeormFields.CharacterString({
        db_column: 'capacity_id',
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
    capacity_slot = CustomTypeormFields.CharacterString({
        db_column: 'capacity_slot',
        null: false,
        blank: false,
        max_length: 40,
    });
    capacity = CustomTypeormFields.Integer({
        db_column: 'capacity',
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

export { DecisionEngineCapacity };
