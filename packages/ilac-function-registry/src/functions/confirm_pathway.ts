import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    RECORDS_RETURN,
    readId,
    readText,
    requireDataSource,
    rowOrThrow,
    updateRow,
    type Row,
} from './rows.js';
import { notifyDemoUser } from './send_notification.js';

const confirmPathwayDefinition: FunctionDefinition = {
    function_name: 'confirm_pathway',
    function_description:
        'Save the route the counsellor confirmed on the counselling row.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'counselling_id',
            attribute_data_type: 'number',
            order: 2,
        },
        { attribute_name: 'path', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'weeks', attribute_data_type: 'number', order: 4 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function confirm_pathway(args: {
    dataSource: unknown;
    counselling_id: unknown;
    path: unknown;
    weeks: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const counsellingId = readId(
        { counselling_id: args.counselling_id },
        'counselling_id',
    );
    const path = readText({ path: args.path }, 'path');
    const weeks = readId({ weeks: args.weeks }, 'weeks');
    const counselling = await rowOrThrow(
        dataSource,
        'counselling',
        counsellingId,
    );

    if (!path || weeks < 1) {
        throw new Error('path and weeks are required');
    }

    const currentStatus = readText(counselling, 'status');
    const nextStatus =
        currentStatus === 'referred' ||
        currentStatus === 'scheduled' ||
        currentStatus === 'session_saved' ||
        currentStatus === 'referred_to_iti' ||
        currentStatus === 'closed'
            ? currentStatus
            : 'confirmed';

    await updateRow(dataSource, 'counselling', counsellingId, {
        recommended_path: path,
        recommended_weeks: weeks,
        chosen_path: path,
        status: nextStatus,
    });
    counselling.recommended_path = path;
    counselling.recommended_weeks = weeks;
    counselling.chosen_path = path;
    counselling.status = nextStatus;
    await notifyDemoUser({
        dataSource,
        recipient: 'field_staff',
        kind: 'pathway_confirmed',
        title: 'Skill route confirmed',
        body: `${path} · ${String(weeks)} weeks`,
        resourceType: 'counselling',
        resourceId: String(counsellingId),
    });
    return [counselling];
}

export { confirm_pathway, confirmPathwayDefinition };
