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

type ImportMisPlacementsJobData = {
    process_id: number;
    file_id: number;
};

const IMPORT_MIS_PLACEMENTS_QUEUE = 'data_ingestion_import_mis_placements';
const IMPORT_MIS_PLACEMENTS_JOB =
    'file_ingest_protocol_import_mis_placements_data';

@Processor(IMPORT_MIS_PLACEMENTS_QUEUE)
export class ImportMisPlacementsWorker extends WorkerHost {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {
        super();
    }

    async process(job: Job<ImportMisPlacementsJobData>): Promise<void> {
        if (job.name !== IMPORT_MIS_PLACEMENTS_JOB) {
            return;
        }

        const updateProcessStatusForJob = bindUpdateProcessStatus({
            dataSource: this.dataSource,
        });

        await runWithProcessStatus({
            job: job,
            task: this.runImportMisPlacements.bind(this),
            updateProcessStatus: updateProcessStatusForJob,
            runningStatus: PROCESS_STATUS.RUNNING,
            successStatus: PROCESS_STATUS.SUCCESS,
            failedStatus: PROCESS_STATUS.FAILED,
        });
    }

    private async runImportMisPlacements(
        job: Job<ImportMisPlacementsJobData>,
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
            fields: [
                'worker_id',
                'job_mela_id',
                'outward_count',
                'return_count',
                'manifest_count',
            ],
            default_value: 0,
        });
        let rows = map_dict_list_on_key_value({
            records: numeric_rows,
            field_mapping:
                '{"worker_id":"worker_id","job_mela_id":"job_mela_id","token":"token","preferred_employers":"preferred_employers","role":"role","wage":"wage","worksite":"worksite","status":"status","training":"training","trip_code":"trip_code","trip_status":"trip_status","outward_count":"outward_count","return_count":"return_count","manifest_count":"manifest_count","reconciled":"reconciled","district":"district"}',
        });

        await bulk_insert_entity_records({
            dataSource: this.dataSource,
            entityName: 'placement',
            data: rows,
        });

        return {
            file_id: fileId,
            file_name: readString(file, 'file_name'),
            ingested_record_count: Array.isArray(rows) ? rows.length : 1,
        };
    }
}

export { IMPORT_MIS_PLACEMENTS_QUEUE, IMPORT_MIS_PLACEMENTS_JOB };
