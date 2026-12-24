import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class EmployerDemand extends CustomTypeormEntityBase {
    static tableName = 'employer_demand';
    employer_demand_id = CustomTypeormFields.AutoPK({
        db_column: 'employer_demand_id',
    });
    demand_code = CustomTypeormFields.Text({ db_column: 'demand_code' });
    employer = CustomTypeormFields.Text({ db_column: 'employer' });
    worksite = CustomTypeormFields.Text({ db_column: 'worksite' });
    trade = CustomTypeormFields.Text({ db_column: 'trade' });
    positions = CustomTypeormFields.Integer({ db_column: 'positions' });
    filled = CustomTypeormFields.Integer({ db_column: 'filled' });
    wage = CustomTypeormFields.Text({ db_column: 'wage' });
    district = CustomTypeormFields.Text({ db_column: 'district' });
}
