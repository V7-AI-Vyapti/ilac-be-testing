import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class ProfileCorrection extends CustomTypeormEntityBase {
    static tableName = 'profile_correction';
    profile_correction_id = CustomTypeormFields.AutoPK({
        db_column: 'profile_correction_id',
    });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    correction_code = CustomTypeormFields.Text({
        db_column: 'correction_code',
    });
    field = CustomTypeormFields.Text({ db_column: 'field' });
    value = CustomTypeormFields.Text({ db_column: 'value' });
    previous_value = CustomTypeormFields.Text({ db_column: 'previous_value' });
    reason = CustomTypeormFields.Text({ db_column: 'reason' });
    changes_json = CustomTypeormFields.Text({ db_column: 'changes_json' });
    status = CustomTypeormFields.Text({ db_column: 'status' });
}
