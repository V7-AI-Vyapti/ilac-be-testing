import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class WorkerAvailability extends CustomTypeormEntityBase {
    static tableName = 'worker_availability';
    worker_availability_id = CustomTypeormFields.AutoPK({
        db_column: 'worker_availability_id',
    });
    mode = CustomTypeormFields.Text({ db_column: 'mode' });
    slots = CustomTypeormFields.Text({ db_column: 'slots' });
    days = CustomTypeormFields.Text({ db_column: 'days' });
    note = CustomTypeormFields.Text({ db_column: 'note' });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
}
