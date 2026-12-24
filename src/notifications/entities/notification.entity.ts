
import {
    CustomTypeormEntityBase,
    CustomTypeormFields,
} from '@vyapti/core';

export class Notification extends CustomTypeormEntityBase {
    static tableName = 'notification';

    id = CustomTypeormFields.AutoPK({
        db_column: 'id',
    });

    user_id = CustomTypeormFields.FK({
        model_name: 'user',
        db_column: 'user_id',
        on_delete: 'CASCADE',
        null: false,
    });

    project_id = CustomTypeormFields.Integer({
        db_column: 'project_id',
        null: true,
        blank: true,
    });

    kind = CustomTypeormFields.CharacterString({
        db_column: 'kind',
        null: false,
        blank: false,
        max_length: 100,
    });

    title = CustomTypeormFields.CharacterString({
        db_column: 'title',
        null: false,
        blank: false,
        max_length: 200,
    });

    body = CustomTypeormFields.Text({
        db_column: 'body',
        null: false,
        blank: false,
    });

    resource_type = CustomTypeormFields.CharacterString({
        db_column: 'resource_type',
        null: true,
        blank: true,
        max_length: 100,
    });

    resource_id = CustomTypeormFields.CharacterString({
        db_column: 'resource_id',
        null: true,
        blank: true,
        max_length: 255,
    });

    created_at = CustomTypeormFields.Timestamps({
        db_column: 'created_at',
        create_date: true,
    });

    read_at = CustomTypeormFields.Timestamps({
        db_column: 'read_at',
    });
}
