import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class SkillLink extends CustomTypeormEntityBase {
    static tableName = 'skill_link';
    skill_link_id = CustomTypeormFields.AutoPK({ db_column: 'skill_link_id' });
    method = CustomTypeormFields.Text({ db_column: 'method' });
    to_code = CustomTypeormFields.Text({ db_column: 'to_code' });
    from_code = CustomTypeormFields.Text({ db_column: 'from_code' });
    weeks = CustomTypeormFields.Integer({ db_column: 'weeks' });
}
