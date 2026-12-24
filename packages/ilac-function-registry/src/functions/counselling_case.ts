import { getEntityWithName } from '@vyapti/core';
import type { DataSource } from 'typeorm';
import {
    readId,
    readText,
    rowOrThrow,
    workerOrThrow,
    type Row,
} from './rows.js';

const COUNSELLING_RELATIONS = {
    worker_id: true,
    dependent_id: true,
} as const;

const COUNSELLOR_NAME = 'K. Lakshmi';
const COUNSELLOR_DISTRICT = 'NTR';
const SESSION_MODE_ONLINE = 'Online (video call)';
const SESSION_MODE_ILAC = 'At an ILAC Centre';

const ILAC_CENTRES = [
    {
        centre_key: 'ntr',
        label: 'Vijayawada – NTR',
        place: 'Vijayawada',
        district: 'NTR',
    },
    {
        centre_key: 'vsp',
        label: 'Visakhapatnam – Visakhapatnam',
        place: 'Visakhapatnam',
        district: 'Visakhapatnam',
    },
    {
        centre_key: 'gnt',
        label: 'Guntur – Guntur',
        place: 'Guntur',
        district: 'Guntur',
    },
    {
        centre_key: 'rjy',
        label: 'Rajamahendravaram – East Godavari',
        place: 'Rajamahendravaram',
        district: 'East Godavari',
    },
    {
        centre_key: 'nlr',
        label: 'Nellore – Sri Potti Sriramulu Nellore',
        place: 'Nellore',
        district: 'Sri Potti Sriramulu Nellore',
    },
    {
        centre_key: 'tpt',
        label: 'Tirupati – Tirupati',
        place: 'Tirupati',
        district: 'Tirupati',
    },
] as const;

const OPEN_STATUSES = [
    'referred',
    'scheduled',
    'session_saved',
    'referred_to_iti',
    'saved',
    'confirmed',
] as const;

function readFkId(row: Row, key: string): number {
    const value = row[key];

    if (typeof value === 'number' || typeof value === 'string') {
        return readId(row, key);
    }

    if (value && typeof value === 'object' && !Array.isArray(value)) {
        const nested = value as Row;
        const nestedId = readId(nested, key);

        if (nestedId > 0) {
            return nestedId;
        }

        return readId(nested, 'id');
    }

    return 0;
}

function caseCodeFor(counsellingId: number): string {
    return `CNS-${String(1000 + counsellingId).padStart(4, '0')}`;
}

function vocationalCodeFor(counsellingId: number): string {
    return `EDU-${String(1000 + counsellingId).padStart(4, '0')}`;
}

function isOpenStatus(status: string): boolean {
    for (const openStatus of OPEN_STATUSES) {
        if (status === openStatus) {
            return true;
        }
    }

    return status.length === 0;
}

function isClosedStatus(status: string): boolean {
    return status === 'closed';
}

function centreByValue(value: string): (typeof ILAC_CENTRES)[number] | undefined {
    for (const centre of ILAC_CENTRES) {
        if (
            centre.centre_key === value ||
            centre.label === value ||
            centre.place === value
        ) {
            return centre;
        }
    }

    return undefined;
}

function sessionWhere(args: {
    sessionMode: string;
    ilacCentre: string;
}): string {
    if (args.sessionMode === SESSION_MODE_ONLINE) {
        return 'online (video call)';
    }

    const centre = centreByValue(args.ilacCentre);

    if (centre) {
        return `ILAC ${centre.place} (${centre.district})`;
    }

    return args.ilacCentre;
}

function smsTextFor(args: {
    subjectName: string;
    sessionDate: string;
    sessionTime: string;
    sessionMode: string;
    ilacCentre: string;
    counsellorName: string;
    forWorker: boolean;
}): string {
    const where = sessionWhere({
        sessionMode: args.sessionMode,
        ilacCentre: args.ilacCentre,
    });
    const documents = args.forWorker
        ? 'Please bring your Aadhaar and worker ID card.'
        : 'Please bring the Class 10 marks memo.';

    return `ILAC Counselling for ${args.subjectName}: ${args.sessionDate}, ${args.sessionTime} at ${where}. Counsellor ${args.counsellorName}. ${documents} – Labour Dept, AP`;
}

function nextMilestoneFor(status: string): string {
    if (status === 'referred') {
        return 'Schedule counselling session';
    }

    if (status === 'scheduled') {
        return 'Hold counselling session';
    }

    if (status === 'session_saved') {
        return 'Confirm pathway or send vocational referral';
    }

    if (status === 'referred_to_iti') {
        return 'Follow up admission';
    }

    if (status === 'closed') {
        return '';
    }

    return 'Schedule counselling session';
}

function finalStatusFor(row: Row): string {
    const outcome = readText(row, 'outcome');

    if (outcome) {
        return outcome;
    }

    return 'In progress';
}

function chipFor(status: string): string {
    if (status === 'referred') {
        return 'New referral';
    }

    if (status === 'scheduled') {
        return 'Scheduled';
    }

    if (status === 'session_saved') {
        return 'Follow-up due';
    }

    if (status === 'referred_to_iti') {
        return 'Referred to ITI';
    }

    if (status === 'closed') {
        return 'Closed';
    }

    if (status === 'confirmed') {
        return 'Confirmed';
    }

    return 'Open';
}

function rowFromEntity(value: unknown): Row {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
        return {};
    }

    const plain: Row = {};

    for (const [key, field] of Object.entries(value as Row)) {
        if (field instanceof Date) {
            plain[key] = field.toISOString();
            continue;
        }

        if (field && typeof field === 'object' && !Array.isArray(field)) {
            const nested = field as Row;
            const nestedId = nested[key] ?? nested.id;

            if (
                typeof nestedId === 'number' ||
                typeof nestedId === 'string'
            ) {
                plain[key] = nestedId;
                continue;
            }
        }

        plain[key] = field;
    }

    return plain;
}

async function loadDependentsForWorker(args: {
    dataSource: DataSource;
    workerId: number;
}): Promise<Row[]> {
    const model = getEntityWithName('dependent', args.dataSource);
    const rows = await model.filter({ worker_id: args.workerId });
    const dependents: Row[] = [];

    for (const row of rows) {
        dependents.push(rowFromEntity(row));
    }

    return dependents;
}

function findParent(dependents: Row[]): Row | undefined {
    const relationships = ['Wife', 'Spouse', 'Mother'];

    for (const relationship of relationships) {
        for (const dependent of dependents) {
            if (readText(dependent, 'relationship') === relationship) {
                return dependent;
            }
        }
    }

    return undefined;
}

type CounsellingSubject = {
    worker: Row;
    dependent: Row | undefined;
    dependentId: number;
    subjectName: string;
    relationship: string;
    age: number;
    education: string;
    school: string;
};

function readDependentId(value: unknown): number {
    return readId({ dependent_id: value }, 'dependent_id');
}

async function dependentOfWorkerOrThrow(args: {
    dataSource: DataSource;
    workerId: number;
    dependentId: number;
}): Promise<{ worker: Row; dependent: Row }> {
    const worker = await workerOrThrow(args.dataSource, args.workerId);
    const model = getEntityWithName('dependent', args.dataSource);
    const matches = await model.filter({
        worker_id: args.workerId,
        dependent_id: args.dependentId,
    });

    if (matches.length === 0) {
        await rowOrThrow(args.dataSource, 'dependent', args.dependentId);
        throw new Error('dependent does not belong to this worker');
    }

    return { worker, dependent: rowFromEntity(matches[0]) };
}

async function subjectOfWorkerOrThrow(args: {
    dataSource: DataSource;
    workerId: number;
    dependentId: number;
}): Promise<CounsellingSubject> {
    if (args.dependentId > 0) {
        const household = await dependentOfWorkerOrThrow(args);

        return {
            worker: household.worker,
            dependent: household.dependent,
            dependentId: args.dependentId,
            subjectName: readText(household.dependent, 'full_name'),
            relationship: readText(household.dependent, 'relationship'),
            age: readId(household.dependent, 'age'),
            education: readText(household.dependent, 'education'),
            school: readText(household.dependent, 'school'),
        };
    }

    const worker = await workerOrThrow(args.dataSource, args.workerId);

    return {
        worker,
        dependent: undefined,
        dependentId: 0,
        subjectName: readText(worker, 'full_name'),
        relationship: 'You',
        age: readId(worker, 'age') || Number(worker.age) || 0,
        education: readText(worker, 'education'),
        school: '',
    };
}

async function subjectNameForCase(args: {
    dataSource: DataSource;
    counselling: Row;
}): Promise<string> {
    const dependentId = readFkId(args.counselling, 'dependent_id');

    if (dependentId > 0) {
        const dependent = await rowOrThrow(
            args.dataSource,
            'dependent',
            dependentId,
        );
        return readText(dependent, 'full_name');
    }

    const workerId = readFkId(args.counselling, 'worker_id');
    const worker =
        workerId > 0 ? await workerOrThrow(args.dataSource, workerId) : {};
    return readText(worker, 'full_name');
}

async function loadCounsellingRows(dataSource: DataSource): Promise<Row[]> {
    const model = getEntityWithName('counselling', dataSource);
    const rows = await model.filter(
        {},
        { relations: COUNSELLING_RELATIONS },
    );
    const mapped: Row[] = [];

    for (const row of rows) {
        mapped.push(rowFromEntity(row));
    }

    return mapped;
}

async function counsellingOrThrow(args: {
    dataSource: DataSource;
    counsellingId: number;
}): Promise<Row> {
    const model = getEntityWithName('counselling', args.dataSource);
    const row = await model.getByPk(args.counsellingId, {
        relations: COUNSELLING_RELATIONS,
    });

    if (!row) {
        throw new Error(`counselling ${args.counsellingId} was not found`);
    }

    return rowFromEntity(row);
}

async function findOpenCaseForDependent(args: {
    dataSource: DataSource;
    dependentId: number;
}): Promise<Row | undefined> {
    const model = getEntityWithName('counselling', args.dataSource);
    const rows = await model.filter(
        { dependent_id: args.dependentId },
        { relations: COUNSELLING_RELATIONS },
    );

    for (const row of rows) {
        const mapped = rowFromEntity(row);

        if (isOpenStatus(readText(mapped, 'status'))) {
            return mapped;
        }
    }

    return undefined;
}

async function findOpenCaseForSubject(args: {
    dataSource: DataSource;
    workerId: number;
    dependentId: number;
}): Promise<Row | undefined> {
    if (args.dependentId > 0) {
        return findOpenCaseForDependent({
            dataSource: args.dataSource,
            dependentId: args.dependentId,
        });
    }

    const model = getEntityWithName('counselling', args.dataSource);
    const rows = await model.filter(
        { worker_id: args.workerId },
        { relations: COUNSELLING_RELATIONS },
    );

    for (const row of rows) {
        const mapped = rowFromEntity(row);

        if (readFkId(mapped, 'dependent_id') > 0) {
            continue;
        }

        if (isOpenStatus(readText(mapped, 'status'))) {
            return mapped;
        }
    }

    return undefined;
}

async function caseView(args: {
    dataSource: DataSource;
    counselling: Row;
}): Promise<Row> {
    const workerId = readFkId(args.counselling, 'worker_id');
    const dependentId = readFkId(args.counselling, 'dependent_id');
    const worker = workerId > 0 ? await workerOrThrow(args.dataSource, workerId) : {};
    const dependent =
        dependentId > 0
            ? await rowOrThrow(args.dataSource, 'dependent', dependentId)
            : {};
    const status = readText(args.counselling, 'status');

    const forWorker = dependentId < 1;

    return {
        ...args.counselling,
        worker_id: workerId,
        dependent_id: forWorker ? null : dependentId,
        candidate_name: forWorker
            ? readText(worker, 'full_name')
            : readText(dependent, 'full_name'),
        dependent_name: forWorker
            ? readText(worker, 'full_name')
            : readText(dependent, 'full_name'),
        dependent_age: forWorker
            ? readId(worker, 'age') || Number(worker.age) || 0
            : readId(dependent, 'age'),
        dependent_education: forWorker
            ? readText(worker, 'education')
            : readText(dependent, 'education'),
        dependent_school: forWorker ? '' : readText(dependent, 'school'),
        dependent_relationship: forWorker
            ? 'You'
            : readText(dependent, 'relationship'),
        worker_name: readText(worker, 'full_name'),
        worker_phone: readText(worker, 'phone'),
        chip: chipFor(status),
        next_milestone: nextMilestoneFor(status),
        final_status: finalStatusFor(args.counselling),
        preference_label: sessionWhere({
            sessionMode: readText(args.counselling, 'session_mode'),
            ilacCentre: readText(args.counselling, 'ilac_centre'),
        }),
    };
}

export {
    COUNSELLOR_DISTRICT,
    COUNSELLOR_NAME,
    ILAC_CENTRES,
    SESSION_MODE_ILAC,
    SESSION_MODE_ONLINE,
    caseCodeFor,
    caseView,
    centreByValue,
    chipFor,
    counsellingOrThrow,
    dependentOfWorkerOrThrow,
    findOpenCaseForDependent,
    findOpenCaseForSubject,
    findParent,
    isClosedStatus,
    isOpenStatus,
    finalStatusFor,
    loadCounsellingRows,
    loadDependentsForWorker,
    nextMilestoneFor,
    readDependentId,
    readFkId,
    rowFromEntity,
    sessionWhere,
    smsTextFor,
    subjectNameForCase,
    subjectOfWorkerOrThrow,
    vocationalCodeFor,
};
