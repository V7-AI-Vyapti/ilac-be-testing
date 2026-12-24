import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class Counselling extends CustomTypeormEntityBase {
    static tableName = 'counselling';
    counselling_id = CustomTypeormFields.AutoPK({
        db_column: 'counselling_id',
    });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    dependent_id = CustomTypeormFields.FK({
        model_name: 'dependent',
        db_column: 'dependent_id',
    });
    counsellor_name = CustomTypeormFields.Text({
        db_column: 'counsellor_name',
    });
    notes = CustomTypeormFields.Text({ db_column: 'notes' });
    chosen_path = CustomTypeormFields.Text({ db_column: 'chosen_path' });
    referral_code = CustomTypeormFields.Text({ db_column: 'referral_code' });
    milestones = CustomTypeormFields.Text({ db_column: 'milestones' });
    follow_up = CustomTypeormFields.Text({ db_column: 'follow_up' });
    outcome = CustomTypeormFields.Text({ db_column: 'outcome' });
    recommended_path = CustomTypeormFields.Text({
        db_column: 'recommended_path',
    });
    recommended_weeks = CustomTypeormFields.Integer({
        db_column: 'recommended_weeks',
    });
    status = CustomTypeormFields.Text({ db_column: 'status' });
    district = CustomTypeormFields.Text({ db_column: 'district' });
    session_mode = CustomTypeormFields.Text({ db_column: 'session_mode' });
    ilac_centre = CustomTypeormFields.Text({ db_column: 'ilac_centre' });
    case_code = CustomTypeormFields.Text({ db_column: 'case_code' });
    referred_by = CustomTypeormFields.Text({ db_column: 'referred_by' });
    parent_name = CustomTypeormFields.Text({ db_column: 'parent_name' });
    parent_phone = CustomTypeormFields.Text({ db_column: 'parent_phone' });
    session_date = CustomTypeormFields.Text({ db_column: 'session_date' });
    session_time = CustomTypeormFields.Text({ db_column: 'session_time' });
    interests = CustomTypeormFields.Text({ db_column: 'interests' });
    constraints = CustomTypeormFields.Text({ db_column: 'constraints' });
    sms_text = CustomTypeormFields.Text({ db_column: 'sms_text' });
    vocational_code = CustomTypeormFields.Text({
        db_column: 'vocational_code',
    });
    vocational_institute = CustomTypeormFields.Text({
        db_column: 'vocational_institute',
    });
    vocational_course = CustomTypeormFields.Text({
        db_column: 'vocational_course',
    });
    admission_window = CustomTypeormFields.Text({
        db_column: 'admission_window',
    });
    seat_type = CustomTypeormFields.Text({ db_column: 'seat_type' });
    board_support = CustomTypeormFields.Text({ db_column: 'board_support' });
    documents = CustomTypeormFields.Text({ db_column: 'documents' });
    preferred_days = CustomTypeormFields.Text({ db_column: 'preferred_days' });
    preferred_slots = CustomTypeormFields.Text({
        db_column: 'preferred_slots',
    });
    preferred_mode = CustomTypeormFields.Text({ db_column: 'preferred_mode' });
    from_code = CustomTypeormFields.Text({ db_column: 'from_code' });
    to_code = CustomTypeormFields.Text({ db_column: 'to_code' });
}
