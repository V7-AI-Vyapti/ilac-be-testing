import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class StaffAssignment extends CustomTypeormEntityBase {
    static tableName = 'staff_assignment';
    staff_assignment_id = CustomTypeormFields.AutoPK({
        db_column: 'staff_assignment_id',
    });
    assignment_key = CustomTypeormFields.Text({ db_column: 'assignment_key' });
    project_label = CustomTypeormFields.Text({ db_column: 'project_label' });
    district = CustomTypeormFields.Text({ db_column: 'district' });
    worker_target = CustomTypeormFields.Integer({ db_column: 'worker_target' });
    household_target = CustomTypeormFields.Integer({
        db_column: 'household_target',
    });
    family_target = CustomTypeormFields.Integer({ db_column: 'family_target' });
}
