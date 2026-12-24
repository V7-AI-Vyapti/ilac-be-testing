import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class ReferralAsk extends CustomTypeormEntityBase {
    static tableName = 'referral_ask';
    referral_ask_id = CustomTypeormFields.AutoPK({
        db_column: 'referral_ask_id',
    });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    scheme_id = CustomTypeormFields.Text({ db_column: 'scheme_id' });
    scheme_name = CustomTypeormFields.Text({ db_column: 'scheme_name' });
    ask_code = CustomTypeormFields.Text({ db_column: 'ask_code' });
    note = CustomTypeormFields.Text({ db_column: 'note' });
    status = CustomTypeormFields.Text({ db_column: 'status' });
}
