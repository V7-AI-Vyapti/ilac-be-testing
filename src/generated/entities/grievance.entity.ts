import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class Grievance extends CustomTypeormEntityBase {
    static tableName = 'grievance';
    grievance_id = CustomTypeormFields.AutoPK({ db_column: 'grievance_id' });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    grievance_code = CustomTypeormFields.Text({ db_column: 'grievance_code' });
    category = CustomTypeormFields.Text({ db_column: 'category' });
    category_key = CustomTypeormFields.Text({ db_column: 'category_key' });
    detail = CustomTypeormFields.Text({ db_column: 'detail' });
    related_request_id = CustomTypeormFields.Text({
        db_column: 'related_request_id',
    });
    attachment_name = CustomTypeormFields.Text({
        db_column: 'attachment_name',
    });
    attachment_type = CustomTypeormFields.Text({
        db_column: 'attachment_type',
    });
    attachment_size = CustomTypeormFields.Integer({
        db_column: 'attachment_size',
    });
    status = CustomTypeormFields.Text({ db_column: 'status' });
}
