import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class Qualification extends CustomTypeormEntityBase {
    static tableName = 'qualification';
    qualification_id = CustomTypeormFields.AutoPK({
        db_column: 'qualification_id',
    });
    qualification_code = CustomTypeormFields.Text({
        db_column: 'qualification_code',
    });
    name = CustomTypeormFields.Text({ db_column: 'name' });
    nsqf_level = CustomTypeormFields.Integer({ db_column: 'nsqf_level' });
}
