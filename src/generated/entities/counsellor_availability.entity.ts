import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class CounsellorAvailability extends CustomTypeormEntityBase {
    static tableName = 'counsellor_availability';
    counsellor_availability_id = CustomTypeormFields.AutoPK({
        db_column: 'counsellor_availability_id',
    });
    counsellor_name = CustomTypeormFields.Text({
        db_column: 'counsellor_name',
    });
    counsellor_district = CustomTypeormFields.Text({
        db_column: 'counsellor_district',
    });
    weekly_slots = CustomTypeormFields.Text({ db_column: 'weekly_slots' });
    unavailable_dates = CustomTypeormFields.Text({
        db_column: 'unavailable_dates',
    });
    modes = CustomTypeormFields.Text({ db_column: 'modes' });
    centres = CustomTypeormFields.Text({ db_column: 'centres' });
}
