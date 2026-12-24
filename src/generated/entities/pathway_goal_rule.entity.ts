import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class PathwayGoalRule extends CustomTypeormEntityBase {
    static tableName = 'pathway_goal_rule';
    pathway_goal_rule_id = CustomTypeormFields.AutoPK({
        db_column: 'pathway_goal_rule_id',
    });
    interest = CustomTypeormFields.Text({ db_column: 'interest' });
    to_code = CustomTypeormFields.Text({ db_column: 'to_code' });
}
