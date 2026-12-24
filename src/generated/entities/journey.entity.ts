import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class Journey extends CustomTypeormEntityBase {
    static tableName = 'journey';
    journey_id = CustomTypeormFields.AutoPK({ db_column: 'journey_id' });
    story = CustomTypeormFields.Text({ db_column: 'story' });
    journey_key = CustomTypeormFields.Text({ db_column: 'journey_key' });
    title = CustomTypeormFields.Text({ db_column: 'title' });
    role = CustomTypeormFields.Text({ db_column: 'role' });
    sort_order = CustomTypeormFields.Integer({ db_column: 'sort_order' });
}
