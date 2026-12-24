import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';

class DecisionEngineRun extends CustomTypeormEntityBase {
    static tableName = 'decision_engine_run';
    decision_engine_run_id = CustomTypeormFields.AutoPK({
        db_column: 'decision_engine_run_id',
    });
    run_id = CustomTypeormFields.CharacterString({
        db_column: 'run_id',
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
    configuration_code = CustomTypeormFields.CharacterString({
        db_column: 'configuration_code',
        null: false,
        blank: false,
        max_length: 80,
    });
    dataset_id = CustomTypeormFields.CharacterString({
        db_column: 'dataset_id',
        null: true,
        blank: true,
        max_length: 64,
    });
    source = CustomTypeormFields.CharacterString({
        db_column: 'source',
        null: false,
        blank: false,
        max_length: 32,
    });
    user_id = CustomTypeormFields.CharacterString({
        db_column: 'user_id',
        null: false,
        blank: false,
        max_length: 64,
    });
    kind = CustomTypeormFields.CharacterString({
        db_column: 'kind',
        null: false,
        blank: false,
        max_length: 16,
    });
    payload = CustomTypeormFields.JSON({
        db_column: 'payload',
        null: false,
        blank: false,
    });
    run_status = CustomTypeormFields.CharacterString({
        db_column: 'run_status',
        null: false,
        blank: false,
        max_length: 20,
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

export { DecisionEngineRun };
