import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class BocwEnrolment extends CustomTypeormEntityBase {
    static tableName = 'bocw_enrolment';
    bocw_enrolment_id = CustomTypeormFields.AutoPK({
        db_column: 'bocw_enrolment_id',
    });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    enrolment_code = CustomTypeormFields.Text({ db_column: 'enrolment_code' });
    worker_name = CustomTypeormFields.Text({ db_column: 'worker_name' });
    district = CustomTypeormFields.Text({ db_column: 'district' });
    trade = CustomTypeormFields.Text({ db_column: 'trade' });
    mobile = CustomTypeormFields.Text({ db_column: 'mobile' });
    staff_name = CustomTypeormFields.Text({ db_column: 'staff_name' });
    referred_at = CustomTypeormFields.Text({ db_column: 'referred_at' });
    documents = CustomTypeormFields.Text({ db_column: 'documents' });
    days_open = CustomTypeormFields.Integer({ db_column: 'days_open' });
    status = CustomTypeormFields.Text({ db_column: 'status' });
    bocw_no = CustomTypeormFields.Text({ db_column: 'bocw_no' });
    reason = CustomTypeormFields.Text({ db_column: 'reason' });
}
