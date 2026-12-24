import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class CounsellingScheduleRun extends CustomTypeormEntityBase {
    static tableName = 'counselling_schedule_run';
    counselling_schedule_run_id = CustomTypeormFields.AutoPK({
        db_column: 'counselling_schedule_run_id',
    });
    configuration_code = CustomTypeormFields.Text({
        db_column: 'configuration_code',
    });
    week_start = CustomTypeormFields.Text({ db_column: 'week_start' });
    run_status = CustomTypeormFields.Text({ db_column: 'run_status' });
    feasible = CustomTypeormFields.Text({ db_column: 'feasible' });
    assignment_json = CustomTypeormFields.Text({
        db_column: 'assignment_json',
    });
    sessions_json = CustomTypeormFields.Text({ db_column: 'sessions_json' });
    reasons_json = CustomTypeormFields.Text({ db_column: 'reasons_json' });
    conflicts_json = CustomTypeormFields.Text({ db_column: 'conflicts_json' });
    relaxation_json = CustomTypeormFields.Text({
        db_column: 'relaxation_json',
    });
    payload_json = CustomTypeormFields.Text({ db_column: 'payload_json' });
    reject_reason = CustomTypeormFields.Text({ db_column: 'reject_reason' });
}
