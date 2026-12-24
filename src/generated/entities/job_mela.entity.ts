import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class JobMela extends CustomTypeormEntityBase {
    static tableName = 'job_mela';
    job_mela_id = CustomTypeormFields.AutoPK({ db_column: 'job_mela_id' });
    mela_date = CustomTypeormFields.Text({ db_column: 'mela_date' });
    place = CustomTypeormFields.Text({ db_column: 'place' });
    name = CustomTypeormFields.Text({ db_column: 'name' });
    district = CustomTypeormFields.Text({ db_column: 'district' });
    address = CustomTypeormFields.Text({ db_column: 'address' });
    employer_count = CustomTypeormFields.Integer({
        db_column: 'employer_count',
    });
    lng = CustomTypeormFields.Decimal({ db_column: 'lng' });
    lat = CustomTypeormFields.Decimal({ db_column: 'lat' });
}
