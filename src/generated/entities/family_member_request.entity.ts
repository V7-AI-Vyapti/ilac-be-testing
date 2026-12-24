import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class FamilyMemberRequest extends CustomTypeormEntityBase {
    static tableName = 'family_member_request';
    family_member_request_id = CustomTypeormFields.AutoPK({
        db_column: 'family_member_request_id',
    });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    request_code = CustomTypeormFields.Text({ db_column: 'request_code' });
    name = CustomTypeormFields.Text({ db_column: 'name' });
    relationship = CustomTypeormFields.Text({ db_column: 'relationship' });
    gender = CustomTypeormFields.Text({ db_column: 'gender' });
    dob = CustomTypeormFields.Text({ db_column: 'dob' });
    occupation = CustomTypeormFields.Text({ db_column: 'occupation' });
    education = CustomTypeormFields.Text({ db_column: 'education' });
    aadhaar = CustomTypeormFields.Text({ db_column: 'aadhaar' });
    note = CustomTypeormFields.Text({ db_column: 'note' });
    status = CustomTypeormFields.Text({ db_column: 'status' });
}
