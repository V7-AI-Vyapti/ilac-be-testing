import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class JobInterest extends CustomTypeormEntityBase {
    static tableName = 'job_interest';
    job_interest_id = CustomTypeormFields.AutoPK({
        db_column: 'job_interest_id',
    });
    interest_code = CustomTypeormFields.Text({ db_column: 'interest_code' });
    job_id = CustomTypeormFields.Text({ db_column: 'job_id' });
    status = CustomTypeormFields.Text({ db_column: 'status' });
    trade = CustomTypeormFields.Text({ db_column: 'trade' });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
}
