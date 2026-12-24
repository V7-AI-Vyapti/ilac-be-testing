import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    loadAvailabilityForWorker,
    preferenceFromRow,
    requirePreferenceChoice,
} from './counselling_slots.js';
import {
    RECORDS_RETURN,
    createRow,
    readId,
    readText,
    requireDataSource,
    updateRow,
    workerOrThrow,
    type Row,
} from './rows.js';

const saveCounsellingSessionPreferenceDefinition: FunctionDefinition = {
    function_name: 'save_counselling_session_preference',
    function_description:
        'Save the household counselling days, slots, and mode from Field Staff.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'worker_id', attribute_data_type: 'number', order: 2 },
        { attribute_name: 'days', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'slots', attribute_data_type: 'string', order: 4 },
        { attribute_name: 'mode', attribute_data_type: 'string', order: 5 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function save_counselling_session_preference(args: {
    dataSource: unknown;
    worker_id: unknown;
    days: unknown;
    slots: unknown;
    mode: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const workerId = readId({ worker_id: args.worker_id }, 'worker_id');
    const days = readText({ days: args.days }, 'days');
    const slots = readText({ slots: args.slots }, 'slots');
    const mode = readText({ mode: args.mode }, 'mode');

    await workerOrThrow(dataSource, workerId);
    requirePreferenceChoice({ days, slots, mode });

    const existing = await loadAvailabilityForWorker({
        dataSource,
        workerId,
    });
    const payload = {
        worker_id: workerId,
        days,
        slots,
        mode,
        note: existing ? readText(existing, 'note') : '',
    };

    if (existing) {
        await updateRow(
            dataSource,
            'worker_availability',
            readId(existing, 'worker_availability_id'),
            payload,
        );
    } else {
        await createRow(dataSource, 'worker_availability', payload);
    }

    const saved = await loadAvailabilityForWorker({
        dataSource,
        workerId,
    });
    return [preferenceFromRow(saved) ?? payload];
}

export {
    save_counselling_session_preference,
    saveCounsellingSessionPreferenceDefinition,
};
