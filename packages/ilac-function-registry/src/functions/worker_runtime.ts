import { getEntityWithName } from '@vyapti/core';
import { getSignedInUser } from '@vyapti/core/request-context';
import type { FunctionDefinition } from '@vyapti/core/function-library';
import type { DataSource } from 'typeorm';
import { match_schemes } from './match_schemes.js';
import {
    createRow,
    loadRows,
    nowText,
    phoneKey,
    readId,
    readText,
    requireDataSource,
    toRow,
    updateRow,
    type Row,
} from './rows.js';

const PAYLOAD_RETURN = [
    {
        attribute_name: 'payload',
        attribute_data_type: 'object',
        order: 1,
    },
];

const FIELD_STAFF = { name: 'Ramesh', mobile: '98490 22117' };
const DEMO_WORKER_MOBILE = '9848012345';
const CONSENT_OTP = '730528';
const RELIEF_NAMES = [
    'fatal accidental',
    'permanent disability',
    'hospitalisation',
    'funeral',
    'un-registered',
    'accidental death',
    'loss of limbs',
];

type WorkerContext = {
    dataSource: DataSource;
    worker: Row;
    workerId: number;
};

function workerDefinition(
    name: string,
    description: string,
    attributes: FunctionDefinition['function_attributes'] = [],
): FunctionDefinition {
    return {
        function_name: name,
        function_description: description,
        function_attributes: [
            {
                attribute_name: 'dataSource',
                attribute_data_type: 'object',
                order: 1,
            },
            ...attributes,
        ],
        function_returns: PAYLOAD_RETURN,
        is_async: true,
    };
}

function attr(
    name: string,
    type: string,
    order: number,
): FunctionDefinition['function_attributes'][number] {
    return {
        attribute_name: name,
        attribute_data_type: type,
        order,
    };
}

async function loadWorkerContext(dataSourceValue: unknown): Promise<WorkerContext> {
    const dataSource = requireDataSource(dataSourceValue);
    const signedIn = getSignedInUser();

    if (!signedIn?.email) {
        throw new Error('Authentication required');
    }

    const mobile = phoneKey(signedIn.email.split('@')[0] ?? '');
    const workers = await loadRows(dataSource, 'worker');
    let worker: Row | undefined;

    for (const row of workers) {
        if (phoneKey(row.phone) === mobile) {
            worker = row;
            break;
        }
    }

    if (!worker) {
        throw new Error('This mobile number is not registered. Ask the Field Staff to register you.');
    }

    return {
        dataSource,
        worker,
        workerId: readId(worker, 'worker_id'),
    };
}

function asText(value: unknown): string {
    if (typeof value === 'string') {
        return value.trim();
    }

    if (typeof value === 'number' || typeof value === 'boolean') {
        return String(value);
    }

    return '';
}

function asList(value: unknown): unknown[] {
    if (Array.isArray(value)) {
        return value;
    }

    if (typeof value === 'string' && value.trim().startsWith('[')) {
        try {
            const parsed = JSON.parse(value) as unknown;
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    if (typeof value === 'string' && value.trim().length > 0) {
        return value.split(',').map(function trimPart(part) {
            return part.trim();
        });
    }

    return [];
}

function asBool(value: unknown): boolean | undefined {
    if (typeof value === 'boolean') {
        return value;
    }

    const text = asText(value).toLowerCase();

    if (text === 'true' || text === 'yes' || text === '1') {
        return true;
    }

    if (text === 'false' || text === 'no' || text === '0') {
        return false;
    }

    return undefined;
}

function isoDate(value: unknown): string {
    const text = asText(value);

    if (/^\d{4}-\d{2}-\d{2}/.test(text)) {
        return text.slice(0, 10);
    }

    const parsed = Date.parse(text);

    if (!Number.isNaN(parsed)) {
        return new Date(parsed).toISOString().slice(0, 10);
    }

    return text;
}

function isoDateTime(value: unknown): string {
    const text = asText(value);

    if (text.length === 0) {
        return nowText();
    }

    if (text.includes('T')) {
        return text;
    }

    const parsed = Date.parse(text);

    if (!Number.isNaN(parsed)) {
        return new Date(parsed).toISOString();
    }

    return text;
}

function maskAadhaar(value: unknown): string {
    const digits = asText(value).replace(/\D/g, '');
    const last4 = digits.slice(-4);

    if (last4.length === 0) {
        return '';
    }

    return `XXXX XXXX ${last4}`;
}

function maskMobile(value: unknown): string {
    const digits = phoneKey(value);

    if (digits.length !== 10) {
        return asText(value);
    }

    return `${digits.slice(0, 5)} ${digits.slice(5)}`;
}

function firstName(fullName: string): string {
    return fullName.split(/\s+/).filter(Boolean)[0] ?? fullName;
}

function initials(fullName: string): string {
    const parts = fullName.split(/\s+/).filter(Boolean);
    const letters = parts.slice(0, 2).map(function firstLetter(part) {
        return part[0]?.toUpperCase() ?? '';
    });

    return letters.join('') || 'W';
}

function pageSlice<T>(
    items: T[],
    pageValue: unknown,
    limitValue: unknown,
): { items: T[]; pagination: Row } {
    const page = Math.max(1, Number(pageValue) || 1);
    const hasLimit = asText(limitValue).length > 0 || typeof limitValue === 'number';
    const limit = hasLimit
        ? Math.max(1, Number(limitValue) || items.length || 1)
        : items.length || 1;
    const start = (page - 1) * limit;
    const sliced = items.slice(start, start + limit);
    const totalPages = Math.max(1, Math.ceil((items.length || 1) / limit));

    return {
        items: sliced,
        pagination: {
            page,
            limit,
            total: items.length,
            totalPages,
            hasNext: page < totalPages,
            hasPrevious: page > 1,
        },
    };
}

async function loadWorkerRows(
    dataSource: DataSource,
    entityName: string,
    workerId: number,
): Promise<Row[]> {
    try {
        const model = getEntityWithName(entityName, dataSource);
        const rows = await model.filter(
            { worker_id: workerId },
            { take: 5000 },
        );
        const mapped: Row[] = [];

        for (const row of rows) {
            mapped.push(toRow(row));
        }

        return mapped;
    } catch {
        return [];
    }
}

async function loadOptionalRows(
    dataSource: DataSource,
    entityName: string,
): Promise<Row[]> {
    try {
        return await loadRows(dataSource, entityName);
    } catch {
        return [];
    }
}

function ownerKey(owner: string): string {
    const text = owner.toLowerCase();

    if (text.includes('labour welfare')) {
        return 'lwb';
    }

    if (text.includes('india') || text.includes('central') || text.includes('e-shram')) {
        return 'central';
    }

    if (text.includes('andhra') || text.includes('government of')) {
        return 'ap';
    }

    return 'board';
}

function ownerLabel(key: string): string {
    if (key === 'ap') {
        return 'AP Govt';
    }

    if (key === 'central') {
        return 'Central';
    }

    if (key === 'lwb') {
        return 'Labour Welfare Board';
    }

    return 'APBOCWWB';
}

function parseSchemeDescription(description: string): {
    benefit: string;
    eligibility: string;
    government_order: string | null;
} {
    const marker = '. Who can get it:';
    const orderMarker = ' Order:';
    let benefit = description;
    let eligibility = '';
    let government_order: string | null = null;
    const whoAt = description.indexOf(marker);

    if (whoAt >= 0) {
        benefit = description.slice(0, whoAt).trim();
        eligibility = description.slice(whoAt + marker.length).trim();
    }

    const orderAt = eligibility.indexOf(orderMarker);

    if (orderAt >= 0) {
        government_order = eligibility.slice(orderAt + orderMarker.length).trim();
        eligibility = eligibility.slice(0, orderAt).trim();
    } else {
        const benefitOrder = benefit.indexOf(orderMarker);

        if (benefitOrder >= 0) {
            government_order = benefit.slice(benefitOrder + orderMarker.length).trim();
            benefit = benefit.slice(0, benefitOrder).trim();
        }
    }

    return { benefit, eligibility, government_order };
}

function isReliefScheme(name: string): boolean {
    const text = name.toLowerCase();

    for (const part of RELIEF_NAMES) {
        if (text.includes(part)) {
            return true;
        }
    }

    return false;
}

function schemeIcon(name: string): string {
    const text = name.toLowerCase();

    if (text.includes('scholar')) {
        return 'school';
    }

    if (text.includes('pension')) {
        return 'elderly';
    }

    if (text.includes('accident') || text.includes('relief')) {
        return 'health_and_safety';
    }

    if (text.includes('train') || text.includes('skill')) {
        return 'construction';
    }

    return 'volunteer_activism';
}

async function matchedSchemes(ctx: WorkerContext): Promise<Row[]> {
    return match_schemes({
        dataSource: ctx.dataSource,
        worker_id: ctx.workerId,
    });
}

async function privacyChoices(ctx: WorkerContext): Promise<Row> {
    const rows = await loadWorkerRows(
        ctx.dataSource,
        'privacy_choice',
        ctx.workerId,
    );
    const row = rows[0];

    return {
        sms: row ? asBool(row.sms) !== false : true,
        wa: row ? asBool(row.wa) !== false : true,
        share: row ? asBool(row.share) !== false : true,
        withdrawn: row ? asBool(row.withdrawn) === true : false,
        lang: readText(ctx.worker, 'lang') || readText(row ?? {}, 'lang') || 'en',
        row,
    };
}

async function enrolmentForWorker(ctx: WorkerContext): Promise<Row | undefined> {
    try {
        const model = getEntityWithName('bocw_enrolment', ctx.dataSource);
        const matched = await model.filter(
            { worker_id: ctx.workerId },
            { take: 1 },
        );

        if (matched[0]) {
            return toRow(matched[0]);
        }
    } catch {
        // Fall through to mobile and demo enrolment lookup.
    }

    const rows = await loadOptionalRows(ctx.dataSource, 'bocw_enrolment');
    const mobile = phoneKey(ctx.worker.phone);

    for (const row of rows) {
        if (phoneKey(row.mobile) === mobile) {
            return row;
        }
    }

    if (mobile === DEMO_WORKER_MOBILE) {
        for (const row of rows) {
            if (readText(row, 'enrolment_code') === 'ENR-NTR-0231') {
                return row;
            }
        }
    }

    return undefined;
}

async function consentState(ctx: WorkerContext): Promise<Row> {
    const rows = await loadWorkerRows(
        ctx.dataSource,
        'consent_record',
        ctx.workerId,
    );
    const state: Row = {
        aprId: 'aadhaar',
        refPick: { tv: true, nb: true },
        regOk: false,
        registrationVerified: false,
        consent: false,
        consentReference: '',
        approvedAt: null,
        confirmationChannel: 'sms',
        lastRef: [],
        ref: { tv: 'wait', nb: 'wait' },
    };

    for (const row of rows) {
        const type = readText(row, 'consent_type');
        const status = readText(row, 'status');

        if (readText(row, 'method')) {
            state.aprId = readText(row, 'method');
        }

        if (readText(row, 'ref_pick')) {
            try {
                state.refPick = JSON.parse(readText(row, 'ref_pick')) as Row;
            } catch {
                state.refPick = { tv: true, nb: true };
            }
        }

        if (type === 'reg' && (status === 'approved' || status === 'verified')) {
            state.regOk = true;
            state.consent = true;
            state.consentReference = readText(row, 'reference');
            state.approvedAt = readText(row, 'approved_at') || null;
            state.confirmationChannel = readText(row, 'channel') || 'sms';
        }

        if (type === 'reg' && status === 'verified') {
            state.registrationVerified = true;
        }

        if (type === 'ref' && status === 'approved') {
            state.consentReference = readText(row, 'reference');
            state.approvedAt = readText(row, 'approved_at') || null;
            const picks = (state.refPick ?? {}) as Row;
            state.ref = {
                tv: picks.tv === false ? 'skip' : 'ok',
                nb: picks.nb === false ? 'skip' : 'ok',
            };
            state.lastRef = ['tv', 'nb'].filter(function picked(key) {
                return picks[key] !== false;
            });
        }
    }

    return state;
}

async function saveConsentPatch(
    ctx: WorkerContext,
    consentType: string,
    patch: Row,
): Promise<Row> {
    const rows = await loadWorkerRows(
        ctx.dataSource,
        'consent_record',
        ctx.workerId,
    );
    let current: Row | undefined;

    for (const row of rows) {
        if (readText(row, 'consent_type') === consentType) {
            current = row;
            break;
        }
    }

    if (!current) {
        return createRow(ctx.dataSource, 'consent_record', {
            worker_id: ctx.workerId,
            consent_type: consentType,
            status: 'pending',
            ...patch,
        });
    }

    await updateRow(
        ctx.dataSource,
        'consent_record',
        readId(current, 'consent_record_id'),
        patch,
    );

    return { ...current, ...patch };
}

function workerPublic(ctx: WorkerContext, enrolment: Row | undefined): Row {
    const worker = ctx.worker;
    const full = readText(worker, 'full_name');
    const bocwNo = readText(worker, 'bocw_registration_no');
    const registered =
        Boolean(bocwNo) &&
        (readText(enrolment ?? {}, 'status').toLowerCase() === 'registered' ||
            readText(worker, 'bocw_verify_status') === 'verified' ||
            phoneKey(worker.phone) === DEMO_WORKER_MOBILE);

    return {
        name: firstName(full),
        full,
        mobile: maskMobile(worker.phone),
        aadhaar: maskAadhaar(worker.aadhaar_last4 || worker.aadhaar_number),
        uan: readText(worker, 'uan') || '1018 4471 2290',
        prv: readText(worker, 'provisional_id'),
        enr: readText(enrolment ?? {}, 'enrolment_code') || 'ENR-NTR-0231',
        bocwNo,
        trade: readText(worker, 'trade'),
        address: readText(worker, 'address'),
        district: readText(worker, 'district'),
        bank: readText(worker, 'bank_account') === 'Yes'
            ? 'State Bank of India ·· 4417'
            : readText(worker, 'bank_account'),
        riceCard: readText(worker, 'ration_card'),
        experience: readText(worker, 'experience') || '6 years',
        preferredDistricts:
            readText(worker, 'preferred_area') || 'NTR, Guntur, Krishna',
        fieldStaff: FIELD_STAFF,
        dob: isoDate(worker.date_of_birth) || readText(worker, 'date_of_birth'),
        familyCount: 0,
        gender: readText(worker, 'gender'),
        education: readText(worker, 'education'),
        registered,
    };
}

function profilePublic(ctx: WorkerContext, familyCount: number, enrolment: Row | undefined): Row {
    const worker = ctx.worker;
    const bocwNo = readText(worker, 'bocw_registration_no');
    const enr = readText(enrolment ?? {}, 'enrolment_code') || 'ENR-NTR-0231';

    return {
        name: readText(worker, 'full_name'),
        gender: readText(worker, 'gender'),
        dob: isoDate(worker.date_of_birth) || readText(worker, 'date_of_birth'),
        mobile: maskMobile(worker.phone),
        education: readText(worker, 'education'),
        address: readText(worker, 'address'),
        trade: readText(worker, 'trade'),
        experience: readText(worker, 'experience') || '6 years',
        workType: readText(worker, 'work_type') || 'Building & construction',
        preferredArea:
            readText(worker, 'preferred_area') || 'NTR, Guntur, Krishna',
        aadhaar: maskAadhaar(worker.aadhaar_last4 || worker.aadhaar_number),
        uan: readText(worker, 'uan') || '1018 4471 2290',
        ilac: readText(worker, 'provisional_id'),
        bocw: bocwNo ? `Registered · ${bocwNo}` : `In progress · ${enr}`,
        bank:
            readText(worker, 'bank_account') === 'Yes'
                ? 'State Bank of India ·· 4417'
                : readText(worker, 'bank_account'),
        riceCard: readText(worker, 'ration_card'),
        nominee: readText(worker, 'nominee') || 'Not recorded – ask the Field Staff',
        familyMembers: String(familyCount),
        house: readText(worker, 'house_type'),
        healthCover: readText(worker, 'health_cover'),
    };
}

export {
    CONSENT_OTP,
    DEMO_WORKER_MOBILE,
    FIELD_STAFF,
    PAYLOAD_RETURN,
    asBool,
    asList,
    asText,
    attr,
    consentState,
    enrolmentForWorker,
    firstName,
    initials,
    isoDate,
    isoDateTime,
    isReliefScheme,
    loadOptionalRows,
    loadWorkerContext,
    loadWorkerRows,
    maskAadhaar,
    maskMobile,
    matchedSchemes,
    ownerKey,
    ownerLabel,
    pageSlice,
    parseSchemeDescription,
    privacyChoices,
    profilePublic,
    saveConsentPatch,
    schemeIcon,
    workerDefinition,
    workerPublic,
};
export type { WorkerContext };
