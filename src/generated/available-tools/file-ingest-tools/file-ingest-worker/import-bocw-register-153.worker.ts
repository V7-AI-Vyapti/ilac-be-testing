import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Inject } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { Job } from 'bullmq';
import { bulk_insert_entity_records } from '@vyapti/core';
import {
    parse_file_content_to_records,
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

type ImportBocwRegisterJobData = {
    process_id: number;
    file_id: number;
};

const IMPORT_BOCW_REGISTER_QUEUE = 'data_ingestion_import_bocw_register';
const IMPORT_BOCW_REGISTER_JOB =
    'file_ingest_protocol_import_bocw_register_data';

@Processor(IMPORT_BOCW_REGISTER_QUEUE)
export class ImportBocwRegisterWorker extends WorkerHost {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {
        super();
    }

    async process(job: Job<ImportBocwRegisterJobData>): Promise<void> {
        if (job.name !== IMPORT_BOCW_REGISTER_JOB) {
            return;
        }

        const updateProcessStatusForJob = bindUpdateProcessStatus({
            dataSource: this.dataSource,
        });

        await runWithProcessStatus({
            job: job,
            task: this.runImportBocwRegister.bind(this),
            updateProcessStatus: updateProcessStatusForJob,
            runningStatus: PROCESS_STATUS.RUNNING,
            successStatus: PROCESS_STATUS.SUCCESS,
            failedStatus: PROCESS_STATUS.FAILED,
        });
    }

    private async runImportBocwRegister(
        job: Job<ImportBocwRegisterJobData>,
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
        let rows = map_dict_list_on_key_value({
            records: parsed_rows,
            field_mapping:
                '{"bocw_registration_no":"bocw_registration_no","full_name":"full_name","phone":"phone","trade":"trade","district":"district","bocw_status":"bocw_status"}',
        });

        await bulk_insert_entity_records({
            dataSource: this.dataSource,
            entityName: 'bocw_register',
            data: rows,
        });

        return {
            file_id: fileId,
            file_name: readString(file, 'file_name'),
            ingested_record_count: Array.isArray(rows) ? rows.length : 1,
        };
    }
}

export { IMPORT_BOCW_REGISTER_QUEUE, IMPORT_BOCW_REGISTER_JOB };
