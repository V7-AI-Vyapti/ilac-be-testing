import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class AssessmentBatch extends CustomTypeormEntityBase {
    static tableName = 'assessment_batch';
    assessment_batch_id = CustomTypeormFields.AutoPK({
        db_column: 'assessment_batch_id',
    });
    batch_code = CustomTypeormFields.Text({ db_column: 'batch_code' });
    trade = CustomTypeormFields.Text({ db_column: 'trade' });
    assessor = CustomTypeormFields.Text({ db_column: 'assessor' });
    allowed_days = CustomTypeormFields.Text({ db_column: 'allowed_days' });
    after_batch = CustomTypeormFields.Text({ db_column: 'after_batch' });
    scheduled_day = CustomTypeormFields.Text({ db_column: 'scheduled_day' });
    schedule_status = CustomTypeormFields.Text({
        db_column: 'schedule_status',
    });
    conflict_note = CustomTypeormFields.Text({ db_column: 'conflict_note' });
}
