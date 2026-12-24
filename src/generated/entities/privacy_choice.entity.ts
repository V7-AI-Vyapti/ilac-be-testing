import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class PrivacyChoice extends CustomTypeormEntityBase {
    static tableName = 'privacy_choice';
    privacy_choice_id = CustomTypeormFields.AutoPK({
        db_column: 'privacy_choice_id',
    });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    sms = CustomTypeormFields.Text({ db_column: 'sms' });
    wa = CustomTypeormFields.Text({ db_column: 'wa' });
    share = CustomTypeormFields.Text({ db_column: 'share' });
    withdrawn = CustomTypeormFields.Text({ db_column: 'withdrawn' });
    lang = CustomTypeormFields.Text({ db_column: 'lang' });
}
