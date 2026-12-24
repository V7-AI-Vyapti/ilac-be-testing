import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class WorkerMessage extends CustomTypeormEntityBase {
    static tableName = 'worker_message';
    worker_message_id = CustomTypeormFields.AutoPK({
        db_column: 'worker_message_id',
    });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    message_code = CustomTypeormFields.Text({ db_column: 'message_code' });
    channel = CustomTypeormFields.Text({ db_column: 'channel' });
    title = CustomTypeormFields.Text({ db_column: 'title' });
    body = CustomTypeormFields.Text({ db_column: 'body' });
    body_te = CustomTypeormFields.Text({ db_column: 'body_te' });
    read_status = CustomTypeormFields.Text({ db_column: 'read_status' });
    link = CustomTypeormFields.Text({ db_column: 'link' });
    link_target = CustomTypeormFields.Text({ db_column: 'link_target' });
    quick_actions = CustomTypeormFields.Text({ db_column: 'quick_actions' });
}
