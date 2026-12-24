import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class Worksite extends CustomTypeormEntityBase {
    static tableName = 'worksite';
    worksite_id = CustomTypeormFields.AutoPK({ db_column: 'worksite_id' });
    worksite_code = CustomTypeormFields.Text({ db_column: 'worksite_code' });
    name = CustomTypeormFields.Text({ db_column: 'name' });
    district = CustomTypeormFields.Text({ db_column: 'district' });
    contractor = CustomTypeormFields.Text({ db_column: 'contractor' });
    licence = CustomTypeormFields.Text({ db_column: 'licence' });
    in_charge = CustomTypeormFields.Text({ db_column: 'in_charge' });
    facilities = CustomTypeormFields.Text({ db_column: 'facilities' });
    last_visit = CustomTypeormFields.Text({ db_column: 'last_visit' });
}
