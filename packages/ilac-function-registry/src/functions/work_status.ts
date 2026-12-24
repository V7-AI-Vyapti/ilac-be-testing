import { readText, type Row } from './rows.js';

const WORK_STATUSES = [
    'unfinished',
    'in_perusal',
    'sent_back',
    'committed',
] as const;

type WorkStatus = (typeof WORK_STATUSES)[number];

function isWorkStatus(value: string): value is WorkStatus {
    for (const status of WORK_STATUSES) {
        if (status === value) {
            return true;
        }
    }

    return false;
}

function workStatusFromIntake(intakeStatus: string): WorkStatus {
    if (intakeStatus === 'accepted') {
        return 'committed';
    }

    if (intakeStatus === 'provisional') {
        return 'in_perusal';
    }

    return 'unfinished';
}

function readWorkStatus(worker: Row): WorkStatus {
    const stored = readText(worker, 'work_status');

    if (isWorkStatus(stored)) {
        return stored;
    }

    return workStatusFromIntake(readText(worker, 'intake_status'));
}

function requireWorkStatus(value: string): WorkStatus {
    if (!isWorkStatus(value)) {
        throw new Error(
            'work_status must be unfinished, in_perusal, sent_back, or committed',
        );
    }

    return value;
}

export type { WorkStatus };
export {
    WORK_STATUSES,
    isWorkStatus,
    readWorkStatus,
    requireWorkStatus,
    workStatusFromIntake,
};
