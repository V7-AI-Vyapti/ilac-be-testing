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

type ImportJobMelasJobData = {
    process_id: number;
    file_id: number;
};

const IMPORT_JOB_MELAS_QUEUE = 'data_ingestion_import_job_melas';
const IMPORT_JOB_MELAS_JOB = 'file_ingest_protocol_import_job_melas_data';

@Processor(IMPORT_JOB_MELAS_QUEUE)
export class ImportJobMelasWorker extends WorkerHost {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {
        super();
    }

    async process(job: Job<ImportJobMelasJobData>): Promise<void> {
        if (job.name !== IMPORT_JOB_MELAS_JOB) {
            return;
        }

        const updateProcessStatusForJob = bindUpdateProcessStatus({
            dataSource: this.dataSource,
        });

        await runWithProcessStatus({
            job: job,
            task: this.runImportJobMelas.bind(this),
            updateProcessStatus: updateProcessStatusForJob,
            runningStatus: PROCESS_STATUS.RUNNING,
            successStatus: PROCESS_STATUS.SUCCESS,
            failedStatus: PROCESS_STATUS.FAILED,
        });
    }

    private async runImportJobMelas(
        job: Job<ImportJobMelasJobData>,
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
            fields: ['lat', 'lng', 'employer_count'],
            default_value: 0,
        });
        let rows = map_dict_list_on_key_value({
            records: numeric_rows,
            field_mapping:
                '{"name":"name","place":"place","address":"address","mela_date":"mela_date","district":"district","lat":"lat","lng":"lng","employer_count":"employer_count"}',
        });

        await bulk_insert_entity_records({
            dataSource: this.dataSource,
            entityName: 'job_mela',
            data: rows,
        });

        return {
            file_id: fileId,
            file_name: readString(file, 'file_name'),
            ingested_record_count: Array.isArray(rows) ? rows.length : 1,
        };
    }
}

export { IMPORT_JOB_MELAS_QUEUE, IMPORT_JOB_MELAS_JOB };
