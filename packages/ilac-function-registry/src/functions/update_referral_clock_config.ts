import type { FunctionDefinition } from '@vyapti/core/function-library';
import { writeAudit } from './mis_scope.js';
import {
    requireClockIntegers,
    saveReferralClockConfig,
} from './referral_clock.js';
import { RECORDS_RETURN, requireDataSource, type Row } from './rows.js';

const updateReferralClockConfigDefinition: FunctionDefinition = {
    function_name: 'update_referral_clock_config',
    function_description:
        'Save the scheme-referral target days and due-soon window.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'resolve_in_days',
            attribute_data_type: 'number',
            order: 2,
        },
        {
            attribute_name: 'due_soon_days',
            attribute_data_type: 'number',
            order: 3,
        },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function update_referral_clock_config(args: {
    dataSource: unknown;
    resolve_in_days: unknown;
    due_soon_days: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const values = requireClockIntegers({
        resolveInDays: args.resolve_in_days,
        dueSoonDays: args.due_soon_days,
    });
    const saved = await saveReferralClockConfig({
        dataSource,
        resolveInDays: values.resolveInDays,
        dueSoonDays: values.dueSoonDays,
        updatedBy: 'admin',
    });

    await writeAudit({
        dataSource,
        actor: 'admin',
        role: 'admin',
        action: 'Updated',
        recordType: 'referral_clock_config',
        recordId: '1',
        detail: `resolve_in_days=${String(saved.resolve_in_days)}; due_soon_days=${String(saved.due_soon_days)}`,
        district: 'NTR',
        result: 'Allowed',
    });

    return [
        {
            resolve_in_days: saved.resolve_in_days,
            due_soon_days: saved.due_soon_days,
            updated_at: saved.updated_at,
            updated_by: saved.updated_by,
        },
    ];
}

export { update_referral_clock_config, updateReferralClockConfigDefinition };
