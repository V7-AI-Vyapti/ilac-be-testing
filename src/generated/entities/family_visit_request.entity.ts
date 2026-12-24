import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class FamilyVisitRequest extends CustomTypeormEntityBase {
    static tableName = 'family_visit_request';
    family_visit_request_id = CustomTypeormFields.AutoPK({
        db_column: 'family_visit_request_id',
    });
    request_code = CustomTypeormFields.Text({ db_column: 'request_code' });
    status = CustomTypeormFields.Text({ db_column: 'status' });
    note = CustomTypeormFields.Text({ db_column: 'note' });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
}
