import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class Dependent extends CustomTypeormEntityBase {
    static tableName = 'dependent';
    dependent_id = CustomTypeormFields.AutoPK({ db_column: 'dependent_id' });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    full_name = CustomTypeormFields.Text({ db_column: 'full_name' });
    relationship = CustomTypeormFields.Text({ db_column: 'relationship' });
    age = CustomTypeormFields.Integer({ db_column: 'age' });
    education = CustomTypeormFields.Text({ db_column: 'education' });
    aadhaar = CustomTypeormFields.Text({ db_column: 'aadhaar' });
    occupation = CustomTypeormFields.Text({ db_column: 'occupation' });
    is_dependant = CustomTypeormFields.Text({ db_column: 'is_dependant' });
    is_widow = CustomTypeormFields.Text({ db_column: 'is_widow' });
    has_pension = CustomTypeormFields.Text({ db_column: 'has_pension' });
    school = CustomTypeormFields.Text({ db_column: 'school' });
    gender = CustomTypeormFields.Text({ db_column: 'gender' });
    date_of_birth = CustomTypeormFields.Text({ db_column: 'date_of_birth' });
}
