import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class Scheme extends CustomTypeormEntityBase {
    static tableName = 'scheme';
    scheme_id = CustomTypeormFields.AutoPK({ db_column: 'scheme_id' });
    scheme_code = CustomTypeormFields.Text({ db_column: 'scheme_code' });
    description = CustomTypeormFields.Text({ db_column: 'description' });
    department = CustomTypeormFields.Text({ db_column: 'department' });
    scheme_owner = CustomTypeormFields.Text({ db_column: 'scheme_owner' });
    scheme_name = CustomTypeormFields.Text({ db_column: 'scheme_name' });
    deleted_at = CustomTypeormFields.Integer({
        db_column: 'deleted_at',
        null: true,
    });
}
