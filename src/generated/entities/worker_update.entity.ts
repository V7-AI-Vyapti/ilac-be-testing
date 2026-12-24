import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class WorkerUpdate extends CustomTypeormEntityBase {
    static tableName = 'worker_update';
    worker_update_id = CustomTypeormFields.AutoPK({
        db_column: 'worker_update_id',
    });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    update_code = CustomTypeormFields.Text({ db_column: 'update_code' });
    title = CustomTypeormFields.Text({ db_column: 'title' });
    body = CustomTypeormFields.Text({ db_column: 'body' });
    seen_status = CustomTypeormFields.Text({ db_column: 'seen_status' });
    destination = CustomTypeormFields.Text({ db_column: 'destination' });
    destination_arg = CustomTypeormFields.Text({
        db_column: 'destination_arg',
    });
}
