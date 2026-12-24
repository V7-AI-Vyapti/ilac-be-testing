import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    caseView,
    isOpenStatus,
    loadCounsellingRows,
    readFkId,
} from './counselling_case.js';
import {
    RECORDS_RETURN,
    nowText,
    readText,
    requireDataSource,
    type Row,
} from './rows.js';

const readCounsellorHomeDefinition: FunctionDefinition = {
    function_name: 'read_counsellor_home',
    function_description:
        'Count counselling cases and list the counsellor home queue.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

function newestFirst(left: Row, right: Row): number {
    return readFkId(right, 'counselling_id') - readFkId(left, 'counselling_id');
}

async function read_counsellor_home(args: {
    dataSource: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const rows = await loadCounsellingRows(dataSource);
    const cases: Row[] = [];
    let openCases = 0;
    let sessionsThisWeek = 0;
    let followUpsDue = 0;

    rows.sort(newestFirst);

    for (const row of rows) {
        const status = readText(row, 'status');
        const view = await caseView({ dataSource, counselling: row });
        cases.push(view);

        if (isOpenStatus(status)) {
            openCases += 1;
        }

        if (status === 'scheduled') {
            sessionsThisWeek += 1;
        }

        if (status === 'session_saved' || status === 'referred_to_iti') {
            followUpsDue += 1;
        }
    }

    return [
        {
            open_cases_count: openCases,
            sessions_this_week_count: sessionsThisWeek,
            follow_ups_due_count: followUpsDue,
            cases,
            as_of: nowText(),
        },
    ];
}

export { read_counsellor_home, readCounsellorHomeDefinition };
