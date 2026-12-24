import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class PathwayStartRule extends CustomTypeormEntityBase {
    static tableName = 'pathway_start_rule';
    pathway_start_rule_id = CustomTypeormFields.AutoPK({
        db_column: 'pathway_start_rule_id',
    });
    candidate_kind = CustomTypeormFields.Text({ db_column: 'candidate_kind' });
    from_code = CustomTypeormFields.Text({ db_column: 'from_code' });
    education = CustomTypeormFields.Text({ db_column: 'education' });
    trade = CustomTypeormFields.Text({ db_column: 'trade' });
}
