import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class AccidentReport extends CustomTypeormEntityBase {
    static tableName = 'accident_report';
    accident_report_id = CustomTypeormFields.AutoPK({
        db_column: 'accident_report_id',
    });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    accident_code = CustomTypeormFields.Text({ db_column: 'accident_code' });
    who = CustomTypeormFields.Text({ db_column: 'who' });
    place = CustomTypeormFields.Text({ db_column: 'place' });
    hospital = CustomTypeormFields.Text({ db_column: 'hospital' });
    schemes = CustomTypeormFields.Text({ db_column: 'schemes' });
    detail = CustomTypeormFields.Text({ db_column: 'detail' });
    status = CustomTypeormFields.Text({ db_column: 'status' });
}
