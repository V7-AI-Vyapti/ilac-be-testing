import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    loadReferralClockConfig,
    withReferralClock,
} from './referral_clock.js';
import {
    RECORDS_RETURN,
    readId,
    requireDataSource,
    rowOrThrow,
    type Row,
} from './rows.js';

const getReferralDefinition: FunctionDefinition = {
    function_name: 'get_referral',
    function_description:
        'Read one scheme referral with the computed service-clock fields.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'referral_id', attribute_data_type: 'number', order: 2 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function enrichReferral(args: {
    dataSource: ReturnType<typeof requireDataSource>;
    referral: Row;
}): Promise<Row> {
    const config = await loadReferralClockConfig(args.dataSource);
    return withReferralClock({ referral: args.referral, config });
}

async function get_referral(args: {
    dataSource: unknown;
    referral_id: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const referralId = readId({ referral_id: args.referral_id }, 'referral_id');
    const referral = await rowOrThrow(dataSource, 'referral', referralId);
    return [await enrichReferral({ dataSource, referral })];
}

export { enrichReferral, get_referral, getReferralDefinition };
