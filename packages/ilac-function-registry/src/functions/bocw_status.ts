import { readText, type Row } from './rows.js';

const BOCW_REGISTERED = 'registered';
const BOCW_NOT_REGISTERED = 'not_registered';
const BOCW_NUMBER_MISSING = 'registered_number_missing';
const BOCW_DISPLAY_NOT_REGISTERED = 'Not registered';
const BOCW_DISPLAY_NUMBER_MISSING =
    'Registered on BOCW but reg. no. not collected';

function isBocwStatus(value: string): boolean {
    return (
        value === BOCW_REGISTERED ||
        value === BOCW_NOT_REGISTERED ||
        value === BOCW_NUMBER_MISSING
    );
}

function bocwRegistrationStatus(worker: Row): string {
    const stored = readText(worker, 'bocw_registration_status');
    const number = readText(worker, 'bocw_registration_no');

    if (isBocwStatus(stored)) {
        return stored;
    }

    if (number.length > 0) {
        return BOCW_REGISTERED;
    }

    return BOCW_NOT_REGISTERED;
}

function bocwDisplay(worker: Row): string {
    const status = bocwRegistrationStatus(worker);
    const number = readText(worker, 'bocw_registration_no');

    if (status === BOCW_REGISTERED) {
        return number;
    }

    if (status === BOCW_NUMBER_MISSING) {
        return BOCW_DISPLAY_NUMBER_MISSING;
    }

    return BOCW_DISPLAY_NOT_REGISTERED;
}

function bocwStateFor(status: string): string {
    if (status === BOCW_NOT_REGISTERED) {
        return 'progress';
    }

    return 'registered';
}

function resolveBocwWrite(args: {
    status: unknown;
    number: unknown;
}): {
    bocw_registration_status: string;
    bocw_registration_no: string;
    bocw_state: string;
} {
    const status = readText(
        { bocw_registration_status: args.status },
        'bocw_registration_status',
    );
    const number = readText(
        { bocw_registration_no: args.number },
        'bocw_registration_no',
    );

    if (status.length > 0 && !isBocwStatus(status)) {
        throw new Error(
            'bocw_registration_status must be registered, not_registered, or registered_number_missing',
        );
    }

    if (status === BOCW_REGISTERED || (status.length === 0 && number.length > 0)) {
        if (number.length === 0) {
            throw new Error(
                'bocw_registration_no is required when bocw_registration_status is registered',
            );
        }

        return {
            bocw_registration_status: BOCW_REGISTERED,
            bocw_registration_no: number,
            bocw_state: bocwStateFor(BOCW_REGISTERED),
        };
    }

    if (status === BOCW_NUMBER_MISSING) {
        return {
            bocw_registration_status: BOCW_NUMBER_MISSING,
            bocw_registration_no: '',
            bocw_state: bocwStateFor(BOCW_NUMBER_MISSING),
        };
    }

    return {
        bocw_registration_status: BOCW_NOT_REGISTERED,
        bocw_registration_no: '',
        bocw_state: bocwStateFor(BOCW_NOT_REGISTERED),
    };
}

function withBocwRead(worker: Row): Row {
    const status = bocwRegistrationStatus(worker);

    return {
        ...worker,
        bocw_registration_status: status,
        bocw_display: bocwDisplay(worker),
        bocw_state: readText(worker, 'bocw_state') || bocwStateFor(status),
    };
}

export {
    BOCW_DISPLAY_NOT_REGISTERED,
    BOCW_DISPLAY_NUMBER_MISSING,
    BOCW_NOT_REGISTERED,
    BOCW_NUMBER_MISSING,
    BOCW_REGISTERED,
    bocwDisplay,
    bocwRegistrationStatus,
    bocwStateFor,
    resolveBocwWrite,
    withBocwRead,
};
