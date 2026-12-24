import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class JobRole extends CustomTypeormEntityBase {
    static tableName = 'job_role';
    job_role_id = CustomTypeormFields.AutoPK({ db_column: 'job_role_id' });
    job_role_name = CustomTypeormFields.Text({ db_column: 'job_role_name' });
    description = CustomTypeormFields.Text({ db_column: 'description' });
    deleted_at = CustomTypeormFields.Integer({
        db_column: 'deleted_at',
        null: true,
    });
}
