import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';

class FormStudioProgress extends CustomTypeormEntityBase {
    static tableName = 'form_studio_progress';
    static uniques = [['user_id', 'form_key']];
    form_studio_progress_id = CustomTypeormFields.AutoPK({
        db_column: 'form_studio_progress_id',
    });
    user_id = CustomTypeormFields.CharacterString({
        db_column: 'user_id',
        null: false,
        blank: false,
        max_length: 64,
    });
    form_key = CustomTypeormFields.CharacterString({
        db_column: 'form_key',
        null: false,
        blank: false,
        max_length: 80,
    });
    status = CustomTypeormFields.CharacterString({
        db_column: 'status',
        null: false,
        blank: false,
        max_length: 20,
    });
    started_at = CustomTypeormFields.CharacterString({
        db_column: 'started_at',
        null: true,
        blank: true,
        max_length: 64,
    });
    completed_at = CustomTypeormFields.CharacterString({
        db_column: 'completed_at',
        null: true,
        blank: true,
        max_length: 64,
    });
}

export { FormStudioProgress };
