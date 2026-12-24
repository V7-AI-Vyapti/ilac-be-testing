import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    RECORDS_RETURN,
    createRow,
    readId,
    readText,
    requireDataSource,
    rowOrThrow,
    updateRow,
    workerOrThrow,
    type Row,
} from './rows.js';

const registerMelaDefinition: FunctionDefinition = {
    function_name: 'register_mela',
    function_description: 'Register a worker at a job mela and issue a token.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'job_mela_id', attribute_data_type: 'number', order: 2 },
        { attribute_name: 'worker_id', attribute_data_type: 'number', order: 3 },
        {
            attribute_name: 'preferred_employers',
            attribute_data_type: 'string',
            order: 4,
        },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function register_mela(args: {
    dataSource: unknown;
    job_mela_id: unknown;
    worker_id: unknown;
    preferred_employers: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const melaId = readId({ job_mela_id: args.job_mela_id }, 'job_mela_id');
    const workerId = readId({ worker_id: args.worker_id }, 'worker_id');
    const mela = await rowOrThrow(dataSource, 'job_mela', melaId);
    const worker = await workerOrThrow(dataSource, workerId);
    const created = await createRow(dataSource, 'placement', {
        job_mela_id: melaId,
        worker_id: workerId,
        token: '',
        preferred_employers: readText(
            { preferred_employers: args.preferred_employers },
            'preferred_employers',
        ),
        role: readText(worker, 'trade'),
        wage: '',
        worksite: '',
        status: 'registered',
        training: '',
        trip_code: '',
        trip_status: '',
        outward_count: 0,
        return_count: 0,
        manifest_count: 0,
        reconciled: 'no',
        district:
            readText(mela, 'district') || readText(worker, 'district'),
    });
    const placementId = readId(created, 'placement_id');
    const token = `MELA-${String(placementId).padStart(3, '0')}`;

    await updateRow(dataSource, 'placement', placementId, { token });
    created.token = token;
    return [created];
}

export { register_mela, registerMelaDefinition };
