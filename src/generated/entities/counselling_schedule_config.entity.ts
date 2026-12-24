import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class CounsellingScheduleConfig extends CustomTypeormEntityBase {
    static tableName = 'counselling_schedule_config';
    counselling_schedule_config_id = CustomTypeormFields.AutoPK({
        db_column: 'counselling_schedule_config_id',
    });
    configuration_code = CustomTypeormFields.Text({
        db_column: 'configuration_code',
    });
    week_start = CustomTypeormFields.Text({ db_column: 'week_start' });
    week_end = CustomTypeormFields.Text({ db_column: 'week_end' });
    default_capacity = CustomTypeormFields.Integer({
        db_column: 'default_capacity',
    });
    owner_limit_per_value = CustomTypeormFields.Integer({
        db_column: 'owner_limit_per_value',
    });
    value_order = CustomTypeormFields.Text({ db_column: 'value_order' });
    slot_map = CustomTypeormFields.Text({ db_column: 'slot_map' });
}
