import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class Report extends CustomTypeormEntityBase {
    static tableName = 'report';
    report_id = CustomTypeormFields.AutoPK({ db_column: 'report_id' });
    title = CustomTypeormFields.Text({ db_column: 'title' });
    scope = CustomTypeormFields.Text({ db_column: 'scope' });
    district = CustomTypeormFields.Text({ db_column: 'district' });
    filter = CustomTypeormFields.Text({ db_column: 'filter' });
    numerator = CustomTypeormFields.Integer({ db_column: 'numerator' });
    denominator = CustomTypeormFields.Integer({ db_column: 'denominator' });
    as_of = CustomTypeormFields.Text({ db_column: 'as_of' });
    result_json = CustomTypeormFields.Text({ db_column: 'result_json' });
}
