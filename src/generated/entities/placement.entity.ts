import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class Placement extends CustomTypeormEntityBase {
    static tableName = 'placement';
    placement_id = CustomTypeormFields.AutoPK({ db_column: 'placement_id' });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    job_mela_id = CustomTypeormFields.FK({
        model_name: 'job_mela',
        db_column: 'job_mela_id',
    });
    token = CustomTypeormFields.Text({ db_column: 'token' });
    preferred_employers = CustomTypeormFields.Text({
        db_column: 'preferred_employers',
    });
    role = CustomTypeormFields.Text({ db_column: 'role' });
    wage = CustomTypeormFields.Text({ db_column: 'wage' });
    worksite = CustomTypeormFields.Text({ db_column: 'worksite' });
    status = CustomTypeormFields.Text({ db_column: 'status' });
    training = CustomTypeormFields.Text({ db_column: 'training' });
    trip_code = CustomTypeormFields.Text({ db_column: 'trip_code' });
    trip_status = CustomTypeormFields.Text({ db_column: 'trip_status' });
    outward_count = CustomTypeormFields.Integer({ db_column: 'outward_count' });
    return_count = CustomTypeormFields.Integer({ db_column: 'return_count' });
    manifest_count = CustomTypeormFields.Integer({
        db_column: 'manifest_count',
    });
    reconciled = CustomTypeormFields.Text({ db_column: 'reconciled' });
    district = CustomTypeormFields.Text({ db_column: 'district' });
    offer_status = CustomTypeormFields.Text({ db_column: 'offer_status' });
    decline_reason = CustomTypeormFields.Text({ db_column: 'decline_reason' });
    seat_booked = CustomTypeormFields.Text({ db_column: 'seat_booked' });
}
