import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class FieldVisit extends CustomTypeormEntityBase {
    static tableName = 'field_visit';
    field_visit_id = CustomTypeormFields.AutoPK({
        db_column: 'field_visit_id',
    });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    worksite_id = CustomTypeormFields.FK({
        model_name: 'worksite',
        db_column: 'worksite_id',
    });
    client_id = CustomTypeormFields.Text({ db_column: 'client_id' });
    visit_type = CustomTypeormFields.Text({ db_column: 'visit_type' });
    note = CustomTypeormFields.Text({ db_column: 'note' });
    attendance = CustomTypeormFields.Text({ db_column: 'attendance' });
    phone_attendance = CustomTypeormFields.Text({
        db_column: 'phone_attendance',
    });
    source = CustomTypeormFields.Text({ db_column: 'source' });
    captured_at = CustomTypeormFields.Text({ db_column: 'captured_at' });
    district = CustomTypeormFields.Text({ db_column: 'district' });
    sync_status = CustomTypeormFields.Text({ db_column: 'sync_status' });
    conflict_rule = CustomTypeormFields.Text({ db_column: 'conflict_rule' });
    conflict_result = CustomTypeormFields.Text({
        db_column: 'conflict_result',
    });
    audit_id = CustomTypeormFields.Text({ db_column: 'audit_id' });
}
