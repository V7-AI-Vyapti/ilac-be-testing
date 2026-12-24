import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class Worker extends CustomTypeormEntityBase {
    static tableName = 'worker';
    worker_id = CustomTypeormFields.AutoPK({ db_column: 'worker_id' });
    full_name = CustomTypeormFields.Text({ db_column: 'full_name' });
    phone = CustomTypeormFields.Text({ db_column: 'phone' });
    date_of_birth = CustomTypeormFields.Text({ db_column: 'date_of_birth' });
    gender = CustomTypeormFields.Text({ db_column: 'gender' });
    age = CustomTypeormFields.Integer({ db_column: 'age' });
    state = CustomTypeormFields.Text({ db_column: 'state' });
    district = CustomTypeormFields.Text({ db_column: 'district' });
    training_centre = CustomTypeormFields.Text({
        db_column: 'training_centre',
    });
    address = CustomTypeormFields.Text({ db_column: 'address' });
    location = CustomTypeormFields.Text({ db_column: 'location' });
    trade = CustomTypeormFields.Text({ db_column: 'trade' });
    bocw_registration_no = CustomTypeormFields.Text({
        db_column: 'bocw_registration_no',
    });
    bocw_registration_status = CustomTypeormFields.Text({
        db_column: 'bocw_registration_status',
    });
    bocw_state = CustomTypeormFields.Text({ db_column: 'bocw_state' });
    education = CustomTypeormFields.Text({ db_column: 'education' });
    aadhaar_number = CustomTypeormFields.Text({ db_column: 'aadhaar_number' });
    aadhaar_last4 = CustomTypeormFields.Text({ db_column: 'aadhaar_last4' });
    father_name = CustomTypeormFields.Text({ db_column: 'father_name' });
    candidate_photo = CustomTypeormFields.Text({
        db_column: 'candidate_photo',
    });
    aadhaar_photo = CustomTypeormFields.Text({ db_column: 'aadhaar_photo' });
    house_type = CustomTypeormFields.Text({ db_column: 'house_type' });
    monthly_income = CustomTypeormFields.Text({ db_column: 'monthly_income' });
    ration_card = CustomTypeormFields.Text({ db_column: 'ration_card' });
    bank_account = CustomTypeormFields.Text({ db_column: 'bank_account' });
    children_in_school = CustomTypeormFields.Text({
        db_column: 'children_in_school',
    });
    health_cover = CustomTypeormFields.Text({ db_column: 'health_cover' });
    migration = CustomTypeormFields.Text({ db_column: 'migration' });
    intake_status = CustomTypeormFields.Text({ db_column: 'intake_status' });
    work_status = CustomTypeormFields.Text({ db_column: 'work_status' });
    provisional_id = CustomTypeormFields.Text({ db_column: 'provisional_id' });
    plan = CustomTypeormFields.Text({ db_column: 'plan' });
    plan_otp = CustomTypeormFields.Text({ db_column: 'plan_otp' });
    matched_worker_id = CustomTypeormFields.Integer({
        db_column: 'matched_worker_id',
    });
    duplicate_reason = CustomTypeormFields.Text({
        db_column: 'duplicate_reason',
    });
    aadhaar_ekyc_status = CustomTypeormFields.Text({
        db_column: 'aadhaar_ekyc_status',
    });
    bocw_verify_status = CustomTypeormFields.Text({
        db_column: 'bocw_verify_status',
    });
    bank_check_status = CustomTypeormFields.Text({
        db_column: 'bank_check_status',
    });
    lang = CustomTypeormFields.Text({ db_column: 'lang' });
    uan = CustomTypeormFields.Text({ db_column: 'uan' });
    experience = CustomTypeormFields.Text({ db_column: 'experience' });
    preferred_area = CustomTypeormFields.Text({ db_column: 'preferred_area' });
    work_type = CustomTypeormFields.Text({ db_column: 'work_type' });
    nominee = CustomTypeormFields.Text({ db_column: 'nominee' });
}
