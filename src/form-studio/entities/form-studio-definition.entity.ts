import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';

class FormStudioDefinition extends CustomTypeormEntityBase {
    static tableName = 'form_studio_definition';
    static uniques = [['form_key']];
    form_studio_definition_id = CustomTypeormFields.AutoPK({
        db_column: 'form_studio_definition_id',
    });
    form_key = CustomTypeormFields.CharacterString({
        db_column: 'form_key',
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
    description = CustomTypeormFields.Text({
        db_column: 'description',
        null: true,
        blank: true,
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
    fields = CustomTypeormFields.JSON({
        db_column: 'fields',
        null: false,
        blank: false,
    });
    groups = CustomTypeormFields.JSON({
        db_column: 'groups',
        null: false,
        blank: false,
    });
    rules = CustomTypeormFields.JSON({
        db_column: 'rules',
        null: false,
        blank: false,
    });
    updated_by = CustomTypeormFields.CharacterString({
        db_column: 'updated_by',
        null: true,
        blank: true,
        max_length: 64,
    });
    updated_at = CustomTypeormFields.CharacterString({
        db_column: 'updated_at',
        null: false,
        blank: false,
        max_length: 64,
    });
}

export { FormStudioDefinition };
