import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    RECORDS_RETURN,
    loadRows,
    nameKey,
    phoneKey,
    readText,
    requireDataSource,
    type Row,
} from './rows.js';

const checkBocwDefinition: FunctionDefinition = {
    function_name: 'check_bocw',
    function_description:
        'Look up a BOCW registration number on the dummy Board register.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'bocw_registration_no',
            attribute_data_type: 'string',
            order: 2,
        },
        { attribute_name: 'full_name', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'phone', attribute_data_type: 'string', order: 4 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

function bocwKey(value: unknown): string {
    return String(value ?? '')
        .trim()
        .toUpperCase()
        .replace(/\s+/g, '');
}

function namesMatch(left: string, right: string): boolean {
    const leftName = nameKey(left);
    const rightName = nameKey(right);

    return (
        leftName.length >= 5 &&
        rightName.length >= 5 &&
        leftName.slice(0, 5) === rightName.slice(0, 5)
    );
}

function findBoardRow(rows: Row[], bocwNo: string): Row | undefined {
    for (const row of rows) {
        if (bocwKey(row.bocw_registration_no) === bocwNo) {
            return row;
        }
    }

    return undefined;
}

function personMatches(args: {
    board: Row;
    fullName: string;
    phone: string;
}): boolean {
    if (args.fullName.length === 0 && args.phone.length === 0) {
        return true;
    }

    if (
        phoneKey(args.phone).length === 10 &&
        phoneKey(args.phone) === phoneKey(args.board.phone)
    ) {
        return true;
    }

    return (
        args.fullName.length > 0 &&
        namesMatch(args.fullName, readText(args.board, 'full_name'))
    );
}

function checkMessage(args: {
    found: boolean;
    matched: boolean;
    bocwStatus: string;
}): string {
    if (!args.found) {
        return 'This BOCW number is not on the Board register';
    }

    if (!args.matched) {
        return 'BOCW number belongs to a different person';
    }

    if (args.bocwStatus === 'expired') {
        return 'BOCW registration is expired';
    }

    return 'BOCW registration found';
}

function checkResult(args: {
    bocwNo: string;
    board: Row | undefined;
    fullName: string;
    phone: string;
}): Row {
    if (!args.board) {
        return {
            bocw_registration_no: args.bocwNo,
            found: 'No',
            matched: 'No',
            bocw_status: 'not_found',
            full_name: '',
            phone: '',
            trade: '',
            district: '',
            message: checkMessage({
                found: false,
                matched: false,
                bocwStatus: 'not_found',
            }),
        };
    }

    const matched = personMatches({
        board: args.board,
        fullName: args.fullName,
        phone: args.phone,
    });
    const bocwStatus = readText(args.board, 'bocw_status') || 'active';

    return {
        bocw_registration_no: args.bocwNo,
        found: 'Yes',
        matched: matched ? 'Yes' : 'No',
        bocw_status: bocwStatus,
        full_name: readText(args.board, 'full_name'),
        phone: readText(args.board, 'phone'),
        trade: readText(args.board, 'trade'),
        district: readText(args.board, 'district'),
        message: checkMessage({
            found: true,
            matched,
            bocwStatus,
        }),
    };
}

async function check_bocw(args: {
    dataSource: unknown;
    bocw_registration_no: unknown;
    full_name: unknown;
    phone: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const bocwNo = bocwKey(args.bocw_registration_no);

    if (bocwNo.length === 0) {
        throw new Error('bocw_registration_no is required');
    }

    const board = findBoardRow(
        await loadRows(dataSource, 'bocw_register'),
        bocwNo,
    );

    return [
        checkResult({
            bocwNo,
            board,
            fullName: readText({ full_name: args.full_name }, 'full_name'),
            phone: readText({ phone: args.phone }, 'phone'),
        }),
    ];
}

export { check_bocw, checkBocwDefinition };
