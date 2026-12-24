import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class CounsellingChange extends CustomTypeormEntityBase {
    static tableName = 'counselling_change';
    counselling_change_id = CustomTypeormFields.AutoPK({
        db_column: 'counselling_change_id',
    });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    action = CustomTypeormFields.Text({ db_column: 'action' });
    change_type = CustomTypeormFields.Text({ db_column: 'change_type' });
    mode = CustomTypeormFields.Text({ db_column: 'mode' });
    centre = CustomTypeormFields.Text({ db_column: 'centre' });
    when_at = CustomTypeormFields.Text({ db_column: 'when_at' });
    reason = CustomTypeormFields.Text({ db_column: 'reason' });
    message = CustomTypeormFields.Text({ db_column: 'message' });
    status = CustomTypeormFields.Text({ db_column: 'status' });
}
