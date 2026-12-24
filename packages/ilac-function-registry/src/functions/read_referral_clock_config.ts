import type { FunctionDefinition } from '@vyapti/core/function-library';
import { loadReferralClockConfig } from './referral_clock.js';
import { RECORDS_RETURN, requireDataSource, type Row } from './rows.js';

const readReferralClockConfigDefinition: FunctionDefinition = {
    function_name: 'read_referral_clock_config',
    function_description:
        'Read the scheme-referral target days and due-soon window.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function read_referral_clock_config(args: {
    dataSource: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const config = await loadReferralClockConfig(dataSource);

    return [
        {
            resolve_in_days: config.resolve_in_days,
            due_soon_days: config.due_soon_days,
            updated_at: config.updated_at,
            updated_by: config.updated_by,
        },
    ];
}

export { read_referral_clock_config, readReferralClockConfigDefinition };
