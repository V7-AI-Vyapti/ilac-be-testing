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

type ImportWorkerUpdatesJobData = {
    process_id: number;
    file_id: number;
};

const IMPORT_WORKER_UPDATES_QUEUE = 'data_ingestion_import_worker_updates';
const IMPORT_WORKER_UPDATES_JOB =
    'file_ingest_protocol_import_worker_updates_data';

@Processor(IMPORT_WORKER_UPDATES_QUEUE)
export class ImportWorkerUpdatesWorker extends WorkerHost {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {
        super();
    }

    async process(job: Job<ImportWorkerUpdatesJobData>): Promise<void> {
        if (job.name !== IMPORT_WORKER_UPDATES_JOB) {
            return;
        }

        const updateProcessStatusForJob = bindUpdateProcessStatus({
            dataSource: this.dataSource,
        });

        await runWithProcessStatus({
            job: job,
            task: this.runImportWorkerUpdates.bind(this),
            updateProcessStatus: updateProcessStatusForJob,
            runningStatus: PROCESS_STATUS.RUNNING,
            successStatus: PROCESS_STATUS.SUCCESS,
            failedStatus: PROCESS_STATUS.FAILED,
        });
    }

    private async runImportWorkerUpdates(
        job: Job<ImportWorkerUpdatesJobData>,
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
            fields: ['worker_id'],
            default_value: 0,
        });
        let rows = map_dict_list_on_key_value({
            records: numeric_rows,
            field_mapping:
                '{"worker_id":"worker_id","update_code":"update_code","title":"title","body":"body","seen_status":"seen_status","destination":"destination","destination_arg":"destination_arg"}',
        });

        await bulk_insert_entity_records({
            dataSource: this.dataSource,
            entityName: 'worker_update',
            data: rows,
        });

        return {
            file_id: fileId,
            file_name: readString(file, 'file_name'),
            ingested_record_count: Array.isArray(rows) ? rows.length : 1,
        };
    }
}

export { IMPORT_WORKER_UPDATES_QUEUE, IMPORT_WORKER_UPDATES_JOB };
