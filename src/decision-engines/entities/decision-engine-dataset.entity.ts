import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';

class DecisionEngineDataset extends CustomTypeormEntityBase {
    static tableName = 'decision_engine_dataset';
    static uniques = [['configuration_id', 'code']];
    decision_engine_dataset_id = CustomTypeormFields.AutoPK({
        db_column: 'decision_engine_dataset_id',
    });
    dataset_id = CustomTypeormFields.CharacterString({
        db_column: 'dataset_id',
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
    payload = CustomTypeormFields.JSON({
        db_column: 'payload',
        null: false,
        blank: false,
    });
    expected_result = CustomTypeormFields.JSON({
        db_column: 'expected_result',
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

export { DecisionEngineDataset };
