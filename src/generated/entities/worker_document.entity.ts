import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class WorkerDocument extends CustomTypeormEntityBase {
    static tableName = 'worker_document';
    worker_document_id = CustomTypeormFields.AutoPK({
        db_column: 'worker_document_id',
    });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    document_code = CustomTypeormFields.Text({ db_column: 'document_code' });
    title = CustomTypeormFields.Text({ db_column: 'title' });
    body = CustomTypeormFields.Text({ db_column: 'body' });
    file_name = CustomTypeormFields.Text({ db_column: 'file_name' });
    status = CustomTypeormFields.Text({ db_column: 'status' });
    related_record_id = CustomTypeormFields.Text({
        db_column: 'related_record_id',
    });
    related_record = CustomTypeormFields.Text({ db_column: 'related_record' });
}
