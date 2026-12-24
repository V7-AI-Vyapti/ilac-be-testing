import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class Referral extends CustomTypeormEntityBase {
    static tableName = 'referral';
    referral_id = CustomTypeormFields.AutoPK({ db_column: 'referral_id' });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    dependent_name = CustomTypeormFields.Text({ db_column: 'dependent_name' });
    scheme_name = CustomTypeormFields.Text({ db_column: 'scheme_name' });
    district = CustomTypeormFields.Text({ db_column: 'district' });
    referral_code = CustomTypeormFields.Text({ db_column: 'referral_code' });
    deficiency = CustomTypeormFields.Text({ db_column: 'deficiency' });
    acknowledgement = CustomTypeormFields.Text({
        db_column: 'acknowledgement',
    });
    clock_status = CustomTypeormFields.Text({ db_column: 'clock_status' });
    opened_at = CustomTypeormFields.Text({ db_column: 'opened_at' });
    due_at = CustomTypeormFields.Text({ db_column: 'due_at' });
    fallback = CustomTypeormFields.Text({ db_column: 'fallback' });
    closure = CustomTypeormFields.Text({ db_column: 'closure' });
    decision = CustomTypeormFields.Text({ db_column: 'decision' });
    receipt_status = CustomTypeormFields.Text({ db_column: 'receipt_status' });
}
