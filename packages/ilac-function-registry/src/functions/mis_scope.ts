import { getEntityWithName } from '@vyapti/core';
import type { DataSource } from 'typeorm';
import {
    createRow,
    nowText,
    readId,
    readText,
    updateRow,
    type Row,
} from './rows.js';

const DMO_DISTRICT = 'NTR';
const AP_DISTRICTS = [
    'Srikakulam',
    'Vizianagaram',
    'Parvathipuram Manyam',
    'Alluri Sitharama Raju',
    'Polavaram',
    'Visakhapatnam',
    'Anakapalli',
    'Kakinada',
    'Dr. B.R. Ambedkar Konaseema',
    'East Godavari',
    'West Godavari',
    'Eluru',
    'Krishna',
    'NTR',
    'Guntur',
    'Palnadu',
    'Bapatla',
    'Prakasam',
    'Markapuram',
    'Sri Potti Sriramulu Nellore',
    'Kurnool',
    'Nandyal',
    'Anantapur',
    'Sri Sathya Sai',
    'YSR Kadapa',
    'Annamayya',
    'Tirupati',
    'Chittoor',
] as const;

type MisScope = {
    role: string;
    scope: string;
    district: string;
};

function normalizeDistrict(value: string): string {
    const district = value.trim();

    if (district === 'Vijayawada' || district === 'NTR (Vijayawada)') {
        return DMO_DISTRICT;
    }

    return district;
}

function isDmoRole(role: string): boolean {
    return role === 'dmo' || role === 'district_mis_officer';
}

function isHqRole(role: string): boolean {
    return role === 'hq' || role === 'labour_dept_hq' || role === 'admin';
}

function resolveMisScope(args: {
    role: unknown;
    scope: unknown;
    district: unknown;
}): MisScope {
    const role = readText({ role: args.role }, 'role');
    const scope = readText({ scope: args.scope }, 'scope');
    const district = normalizeDistrict(
        readText({ district: args.district }, 'district'),
    );

    if (isDmoRole(role)) {
        if (scope === 'state') {
            throw new Error(
                'state scope is not allowed for the District MIS Officer',
            );
        }

        return { role: 'dmo', scope: 'district', district: DMO_DISTRICT };
    }

    if (scope !== 'district' && scope !== 'state') {
        throw new Error('scope must be district or state');
    }

    if (scope === 'district' && !district) {
        throw new Error('district is required for a district view');
    }

    if (role && !isHqRole(role) && !isDmoRole(role)) {
        throw new Error('role must be dmo, hq, or admin');
    }

    return {
        role: role || 'admin',
        scope,
        district: scope === 'state' ? '' : district,
    };
}

function rowDistrict(row: Row): string {
    return normalizeDistrict(readText(row, 'district'));
}

function inMisScope(row: Row, scope: MisScope): boolean {
    if (scope.scope === 'state') {
        return true;
    }

    return rowDistrict(row) === scope.district;
}

function scopedRows(rows: Row[], scope: MisScope): Row[] {
    const matched: Row[] = [];

    for (const row of rows) {
        if (inMisScope(row, scope)) {
            matched.push(row);
        }
    }

    return matched;
}

function districtLabel(scope: MisScope): string {
    if (scope.scope === 'state') {
        return 'All 28 districts';
    }

    if (scope.district === DMO_DISTRICT) {
        return 'NTR (Vijayawada)';
    }

    return scope.district;
}

function percentOf(numerator: number, denominator: number): number {
    if (denominator < 1) {
        return 0;
    }

    return Math.round((numerator / denominator) * 1000) / 10;
}

function workerStatus(worker: Row): string {
    const workStatus = readText(worker, 'work_status');
    const intake = readText(worker, 'intake_status');

    if (workStatus === 'sent_back') {
        return 'Sent back';
    }

    if (workStatus === 'in_perusal' || intake === 'provisional') {
        return intake === 'provisional' ? 'Provisional' : 'In perusal';
    }

    if (intake === 'duplicate') {
        return 'Duplicate';
    }

    if (intake === 'withdrawn') {
        return 'Withdrawn';
    }

    return 'Verified';
}

function referralStatus(referral: Row): string {
    const computed = readText(referral, 'display_status');

    if (computed) {
        return computed;
    }

    const clock = readText(referral, 'clock_status');

    if (clock === 'closed_late') {
        return 'Closed late';
    }

    if (clock === 'closed') {
        return 'Closed in time';
    }

    if (clock === 'escalated' || clock === 'breached') {
        return 'Breached';
    }

    if (clock === 'due_soon') {
        return 'Due soon';
    }

    if (clock === 'withdrawn') {
        return 'Withdrawn';
    }

    return 'On track';
}

function placementRetention(placement: Row): string {
    const retention = readText(placement, 'retention');

    if (retention) {
        return retention;
    }

    if (readText(placement, 'status') === 'left') {
        return 'Left';
    }

    if (
        readText(placement, 'reconciled') === 'yes' ||
        readText(placement, 'status') === 'placed'
    ) {
        return 'Retained';
    }

    return 'Due';
}

function counsellingOutcome(row: Row): string {
    const outcome = readText(row, 'outcome');

    if (outcome) {
        return outcome;
    }

    return 'In progress';
}

async function loadMisTables(dataSource: DataSource): Promise<{
    workers: Row[];
    dependents: Row[];
    referrals: Row[];
    placements: Row[];
    counselling: Row[];
    enrolments: Row[];
    audits: Row[];
}> {
    return {
        workers: await loadRelatedRows({
            dataSource,
            entityName: 'worker',
        }),
        dependents: await loadRelatedRows({
            dataSource,
            entityName: 'dependent',
            relations: { worker_id: true },
        }),
        referrals: await loadRelatedRows({
            dataSource,
            entityName: 'referral',
            relations: { worker_id: true },
        }),
        placements: await loadRelatedRows({
            dataSource,
            entityName: 'placement',
            relations: { worker_id: true },
        }),
        counselling: await loadRelatedRows({
            dataSource,
            entityName: 'counselling',
            relations: { worker_id: true, dependent_id: true },
        }),
        enrolments: await loadOptionalRows({
            dataSource,
            entityName: 'bocw_enrolment',
            relations: { worker_id: true },
        }),
        audits: await loadOptionalRows({
            dataSource,
            entityName: 'audit_log',
        }),
    };
}

async function loadOptionalRows(args: {
    dataSource: DataSource;
    entityName: string;
    relations?: Record<string, boolean>;
}): Promise<Row[]> {
    try {
        return await loadRelatedRows(args);
    } catch {
        return [];
    }
}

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

function flattenEntityRow(value: unknown): Row {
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

            if (typeof nestedId === 'number' || typeof nestedId === 'string') {
                plain[key] = nestedId;
                continue;
            }
        }

        plain[key] = field;
    }

    return plain;
}

async function loadRelatedRows(args: {
    dataSource: DataSource;
    entityName: string;
    relations?: Record<string, boolean>;
}): Promise<Row[]> {
    const model = getEntityWithName(args.entityName, args.dataSource);
    const rows = args.relations
        ? await model.filter(
              {},
              { relations: args.relations, take: 5000 },
          )
        : await model.filter({}, { take: 5000 });
    const mapped: Row[] = [];

    for (const row of rows) {
        mapped.push(flattenEntityRow(row));
    }

    return mapped;
}

async function loadRelatedRow(args: {
    dataSource: DataSource;
    entityName: string;
    id: number;
    relations?: Record<string, boolean>;
}): Promise<Row> {
    const model = getEntityWithName(args.entityName, args.dataSource);
    const row = args.relations
        ? await model.getByPk(args.id, { relations: args.relations })
        : await model.getByPk(args.id);

    if (!row) {
        throw new Error(`${args.entityName} ${String(args.id)} was not found`);
    }

    return flattenEntityRow(row);
}

async function writeAudit(args: {
    dataSource: DataSource;
    actor: string;
    role: string;
    action: string;
    recordType: string;
    recordId: string;
    detail: string;
    district: string;
    result: string;
}): Promise<Row | null> {
    try {
        const created = await createRow(args.dataSource, 'audit_log', {
            audit_code: '',
            actor: args.actor,
            role: args.role,
            action: args.action,
            record_type: args.recordType,
            record_id: args.recordId,
            detail: args.detail,
            district: args.district || 'NTR',
            result: args.result,
            happened_at: nowText(),
        });
        const auditId = readId(created, 'audit_log_id');
        const auditCode = `AUD-${5533000 + auditId}`;
        created.audit_code = auditCode;
        await updateRow(args.dataSource, 'audit_log', auditId, {
            audit_code: auditCode,
        });
        return created;
    } catch {
        return null;
    }
}

export {
    AP_DISTRICTS,
    DMO_DISTRICT,
    counsellingOutcome,
    districtLabel,
    inMisScope,
    isDmoRole,
    loadMisTables,
    loadRelatedRow,
    normalizeDistrict,
    percentOf,
    placementRetention,
    readFkId,
    referralStatus,
    resolveMisScope,
    rowDistrict,
    scopedRows,
    workerStatus,
    writeAudit,
};
export type { MisScope };
