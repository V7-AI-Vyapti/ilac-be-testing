import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Inject } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { Job } from 'bullmq';
import { bulk_insert_entity_records } from '@vyapti/core';
import {
    parse_file_content_to_records,
    to_numeric_fields,
    map_dict_list_on_key_value,
} from '@vyapti/function-registry';
import {
    bindUpdateProcessStatus,
    getFileById,
    getFileMetaByFileId,
    PROCESS_STATUS,
    runWithProcessStatus,
} from '@vyapti/core/file-ingest-tool-utils';
import { downloadFileBuffer } from '@vyapti/file-storage';
import { readString } from '@vulcan/shared/utils/record-readers';

type ImportMisWorkersJobData = {
    process_id: number;
    file_id: number;
};

const IMPORT_MIS_WORKERS_QUEUE = 'data_ingestion_import_mis_workers';
const IMPORT_MIS_WORKERS_JOB = 'file_ingest_protocol_import_mis_workers_data';

@Processor(IMPORT_MIS_WORKERS_QUEUE)
export class ImportMisWorkersWorker extends WorkerHost {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {
        super();
    }

    async process(job: Job<ImportMisWorkersJobData>): Promise<void> {
        if (job.name !== IMPORT_MIS_WORKERS_JOB) {
            return;
        }

        const updateProcessStatusForJob = bindUpdateProcessStatus({
            dataSource: this.dataSource,
        });

        await runWithProcessStatus({
            job: job,
            task: this.runImportMisWorkers.bind(this),
            updateProcessStatus: updateProcessStatusForJob,
            runningStatus: PROCESS_STATUS.RUNNING,
            successStatus: PROCESS_STATUS.SUCCESS,
            failedStatus: PROCESS_STATUS.FAILED,
        });
    }

    private async runImportMisWorkers(
        job: Job<ImportMisWorkersJobData>,
    ): Promise<Record<string, unknown>> {
        const { file_id: fileId } = job.data;

        const file = await getFileById({
            fileId: fileId,
            dataSource: this.dataSource,
        });
        const fileMeta = await getFileMetaByFileId({
            fileId: fileId,
            dataSource: this.dataSource,
        });
        const storagePath = readString(fileMeta, 'storage_path');
        const bucketName = readString(fileMeta, 'bucket_name');
        const fileBuffer = await downloadFileBuffer({
            storagePath: storagePath,
            bucketName: bucketName,
        });
        const fileContent = fileBuffer.toString('utf-8');

        // generated tool_details chain
        let parsed_rows = parse_file_content_to_records({
            text: fileContent,
            file: file,
            fileMeta: fileMeta,
        });
        let numeric_rows = to_numeric_fields({
            records: parsed_rows,
            fields: ['age', 'matched_worker_id'],
            default_value: 0,
        });
        let rows = map_dict_list_on_key_value({
            records: numeric_rows,
            field_mapping:
                '{"full_name":"full_name","phone":"phone","date_of_birth":"date_of_birth","gender":"gender","age":"age","state":"state","district":"district","training_centre":"training_centre","address":"address","location":"location","trade":"trade","bocw_registration_no":"bocw_registration_no","bocw_registration_status":"bocw_registration_status","bocw_state":"bocw_state","education":"education","aadhaar_number":"aadhaar_number","aadhaar_last4":"aadhaar_last4","father_name":"father_name","candidate_photo":"candidate_photo","aadhaar_photo":"aadhaar_photo","house_type":"house_type","monthly_income":"monthly_income","ration_card":"ration_card","bank_account":"bank_account","children_in_school":"children_in_school","health_cover":"health_cover","migration":"migration","intake_status":"intake_status","work_status":"work_status","provisional_id":"provisional_id","plan":"plan","plan_otp":"plan_otp","matched_worker_id":"matched_worker_id","duplicate_reason":"duplicate_reason","aadhaar_ekyc_status":"aadhaar_ekyc_status","bocw_verify_status":"bocw_verify_status","bank_check_status":"bank_check_status"}',
        });

        await bulk_insert_entity_records({
            dataSource: this.dataSource,
            entityName: 'worker',
            data: rows,
        });

        return {
            file_id: fileId,
            file_name: readString(file, 'file_name'),
            ingested_record_count: Array.isArray(rows) ? rows.length : 1,
        };
    }
}

export { IMPORT_MIS_WORKERS_QUEUE, IMPORT_MIS_WORKERS_JOB };
