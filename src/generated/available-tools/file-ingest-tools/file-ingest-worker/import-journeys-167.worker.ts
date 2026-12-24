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

type ImportJourneysJobData = {
    process_id: number;
    file_id: number;
};

const IMPORT_JOURNEYS_QUEUE = 'data_ingestion_import_journeys';
const IMPORT_JOURNEYS_JOB = 'file_ingest_protocol_import_journeys_data';

@Processor(IMPORT_JOURNEYS_QUEUE)
export class ImportJourneysWorker extends WorkerHost {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {
        super();
    }

    async process(job: Job<ImportJourneysJobData>): Promise<void> {
        if (job.name !== IMPORT_JOURNEYS_JOB) {
            return;
        }

        const updateProcessStatusForJob = bindUpdateProcessStatus({
            dataSource: this.dataSource,
        });

        await runWithProcessStatus({
            job: job,
            task: this.runImportJourneys.bind(this),
            updateProcessStatus: updateProcessStatusForJob,
            runningStatus: PROCESS_STATUS.RUNNING,
            successStatus: PROCESS_STATUS.SUCCESS,
            failedStatus: PROCESS_STATUS.FAILED,
        });
    }

    private async runImportJourneys(
        job: Job<ImportJourneysJobData>,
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
            fields: ['sort_order'],
            default_value: 0,
        });
        let rows = map_dict_list_on_key_value({
            records: numeric_rows,
            field_mapping:
                '{"journey_key":"journey_key","title":"title","story":"story","role":"role","sort_order":"sort_order"}',
        });

        await bulk_insert_entity_records({
            dataSource: this.dataSource,
            entityName: 'journey',
            data: rows,
        });

        return {
            file_id: fileId,
            file_name: readString(file, 'file_name'),
            ingested_record_count: Array.isArray(rows) ? rows.length : 1,
        };
    }
}

export { IMPORT_JOURNEYS_QUEUE, IMPORT_JOURNEYS_JOB };
