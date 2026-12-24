import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class ConsentRecord extends CustomTypeormEntityBase {
    static tableName = 'consent_record';
    consent_record_id = CustomTypeormFields.AutoPK({
        db_column: 'consent_record_id',
    });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    consent_type = CustomTypeormFields.Text({ db_column: 'consent_type' });
    status = CustomTypeormFields.Text({ db_column: 'status' });
    method = CustomTypeormFields.Text({ db_column: 'method' });
    channel = CustomTypeormFields.Text({ db_column: 'channel' });
    approved_at = CustomTypeormFields.Text({ db_column: 'approved_at' });
    reference = CustomTypeormFields.Text({ db_column: 'reference' });
    consent_given = CustomTypeormFields.Text({ db_column: 'consent_given' });
    ref_pick = CustomTypeormFields.Text({ db_column: 'ref_pick' });
}
