import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class AuditLog extends CustomTypeormEntityBase {
    static tableName = 'audit_log';
    audit_log_id = CustomTypeormFields.AutoPK({ db_column: 'audit_log_id' });
    audit_code = CustomTypeormFields.Text({ db_column: 'audit_code' });
    actor = CustomTypeormFields.Text({ db_column: 'actor' });
    role = CustomTypeormFields.Text({ db_column: 'role' });
    action = CustomTypeormFields.Text({ db_column: 'action' });
    record_type = CustomTypeormFields.Text({ db_column: 'record_type' });
    record_id = CustomTypeormFields.Text({ db_column: 'record_id' });
    detail = CustomTypeormFields.Text({ db_column: 'detail' });
    district = CustomTypeormFields.Text({ db_column: 'district' });
    result = CustomTypeormFields.Text({ db_column: 'result' });
    happened_at = CustomTypeormFields.Text({ db_column: 'happened_at' });
}
