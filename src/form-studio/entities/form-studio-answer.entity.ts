import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';

class FormStudioAnswer extends CustomTypeormEntityBase {
    static tableName = 'form_studio_answer';
    static uniques = [['user_id', 'form_key', 'field_key']];
    form_studio_answer_id = CustomTypeormFields.AutoPK({
        db_column: 'form_studio_answer_id',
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
    field_key = CustomTypeormFields.CharacterString({
        db_column: 'field_key',
        null: false,
        blank: false,
        max_length: 80,
    });
    value = CustomTypeormFields.JSON({
        db_column: 'value',
        null: true,
        blank: true,
    });
    answered_at = CustomTypeormFields.CharacterString({
        db_column: 'answered_at',
        null: true,
        blank: true,
        max_length: 64,
    });
}

export { FormStudioAnswer };
