import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class BocwRegister extends CustomTypeormEntityBase {
    static tableName = 'bocw_register';
    bocw_register_id = CustomTypeormFields.AutoPK({
        db_column: 'bocw_register_id',
    });
    bocw_registration_no = CustomTypeormFields.Text({
        db_column: 'bocw_registration_no',
    });
    full_name = CustomTypeormFields.Text({ db_column: 'full_name' });
    phone = CustomTypeormFields.Text({ db_column: 'phone' });
    trade = CustomTypeormFields.Text({ db_column: 'trade' });
    district = CustomTypeormFields.Text({ db_column: 'district' });
    bocw_status = CustomTypeormFields.Text({ db_column: 'bocw_status' });
}
