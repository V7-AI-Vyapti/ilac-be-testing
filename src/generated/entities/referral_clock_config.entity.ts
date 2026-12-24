import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class ReferralClockConfig extends CustomTypeormEntityBase {
    static tableName = 'referral_clock_config';
    referral_clock_config_id = CustomTypeormFields.AutoPK({
        db_column: 'referral_clock_config_id',
    });
    updated_by = CustomTypeormFields.Text({ db_column: 'updated_by' });
    updated_at = CustomTypeormFields.Text({ db_column: 'updated_at' });
    due_soon_days = CustomTypeormFields.Integer({ db_column: 'due_soon_days' });
    resolve_in_days = CustomTypeormFields.Integer({
        db_column: 'resolve_in_days',
    });
}
