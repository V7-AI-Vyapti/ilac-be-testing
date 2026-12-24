import { getEntityWithName } from '@vyapti/core';
import { getSignedInUser } from '@vyapti/core/request-context';
import type { DataSource } from 'typeorm';
import {
    COUNSELLOR_DISTRICT,
    COUNSELLOR_NAME,
    SESSION_MODE_ILAC,
    SESSION_MODE_ONLINE,
    counsellingOrThrow,
    readFkId,
    rowFromEntity,
} from './counselling_case.js';
import {
    loadRows,
    readId,
    readText,
    type Row,
} from './rows.js';

const MONTHS = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const PREFERENCE_DAYS = ['Weekdays', 'Saturday', 'Any day'];
const PREFERENCE_SLOTS = ['Morning', 'Afternoon', 'Evening'];
const PREFERENCE_MODES = ['Phone', 'Centre', 'Video'];
const DEFAULT_WEEK_START = '14 Dec 2026';
const DEFAULT_WEEK_END = '19 Dec 2026';
const CONFIGURATION_CODE = 'counselling-schedule';

type SlotSpec = {
    slot_id: string;
    weekday: string;
    session_time: string;
    worker_slot: string;
};

const DEFAULT_SLOT_MAP: SlotSpec[] = [
    slot('Mon', '10:00 AM', 'Morning'),
    slot('Mon', '2:00 PM', 'Afternoon'),
    slot('Mon', '4:00 PM', 'Evening'),
    slot('Tue', '10:00 AM', 'Morning'),
    slot('Tue', '2:00 PM', 'Afternoon'),
    slot('Tue', '4:00 PM', 'Evening'),
    slot('Wed', '10:00 AM', 'Morning'),
    slot('Wed', '2:00 PM', 'Afternoon'),
    slot('Wed', '4:00 PM', 'Evening'),
    slot('Thu', '10:00 AM', 'Morning'),
    slot('Thu', '2:00 PM', 'Afternoon'),
    slot('Thu', '4:00 PM', 'Evening'),
    slot('Fri', '10:00 AM', 'Morning'),
    slot('Fri', '2:00 PM', 'Afternoon'),
    slot('Fri', '4:00 PM', 'Evening'),
    slot('Sat', '10:00 AM', 'Morning'),
    slot('Sat', '2:00 PM', 'Afternoon'),
    slot('Sat', '4:00 PM', 'Evening'),
];

type BookedSlot = {
    slot_id: string;
    session_date: string;
    session_time: string;
    case_code: string;
    source: string;
    counsellor_name: string;
    counselling_id: number;
};

type RemainingSlot = {
    slot_id: string;
    session_date: string;
    session_time: string;
};

function slot(
    weekday: string,
    sessionTime: string,
    workerSlot: string,
): SlotSpec {
    return {
        slot_id: `${weekday} ${sessionTime}`,
        weekday,
        session_time: sessionTime,
        worker_slot: workerSlot,
    };
}

function parseJsonValue(value: unknown): unknown {
    if (typeof value !== 'string') {
        return value;
    }

    const trimmed = value.trim();

    if (trimmed.length === 0) {
        return null;
    }

    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
        try {
            return JSON.parse(trimmed) as unknown;
        } catch {
            return value;
        }
    }

    return value;
}

function asStringList(value: unknown): string[] {
    const parsed = parseJsonValue(value);
    const items: string[] = [];

    if (Array.isArray(parsed)) {
        for (const item of parsed) {
            const text = String(item ?? '').trim();

            if (text) {
                items.push(text);
            }
        }

        return items;
    }

    if (typeof parsed === 'string' && parsed.trim()) {
        for (const part of parsed.split(',')) {
            const text = part.trim();

            if (text) {
                items.push(text);
            }
        }
    }

    return items;
}

function asObjectList(value: unknown): Row[] {
    const parsed = parseJsonValue(value);
    const rows: Row[] = [];

    if (!Array.isArray(parsed)) {
        return rows;
    }

    for (const item of parsed) {
        if (item && typeof item === 'object' && !Array.isArray(item)) {
            rows.push(item as Row);
        }
    }

    return rows;
}

function parseDisplayDate(value: string): Date | undefined {
    const parts = value.trim().split(/\s+/);

    if (parts.length !== 3) {
        return undefined;
    }

    const day = Number(parts[0]);
    const month = MONTHS.indexOf(parts[1]);
    const year = Number(parts[2]);

    if (!Number.isInteger(day) || month < 0 || !Number.isInteger(year)) {
        return undefined;
    }

    return new Date(Date.UTC(year, month, day));
}

function formatDisplayDate(value: Date): string {
    return `${String(value.getUTCDate())} ${MONTHS[value.getUTCMonth()]} ${String(value.getUTCFullYear())}`;
}

function weekdayOf(value: string): string {
    const parsed = parseDisplayDate(value);

    if (!parsed) {
        return '';
    }

    return WEEKDAYS[parsed.getUTCDay()] ?? '';
}

function addDays(value: Date, days: number): Date {
    return new Date(value.getTime() + days * 24 * 60 * 60 * 1000);
}

function dateForWeekday(args: { weekStart: string; weekday: string }): string {
    const start = parseDisplayDate(args.weekStart);

    if (!start) {
        return '';
    }

    for (let offset = 0; offset < 7; offset += 1) {
        const current = addDays(start, offset);

        if (WEEKDAYS[current.getUTCDay()] === args.weekday) {
            return formatDisplayDate(current);
        }
    }

    return '';
}

function slotById(slotId: string, slotMap: SlotSpec[]): SlotSpec | undefined {
    for (const spec of slotMap) {
        if (spec.slot_id === slotId) {
            return spec;
        }
    }

    return undefined;
}

function slotIdForDateTime(args: {
    sessionDate: string;
    sessionTime: string;
    slotMap: SlotSpec[];
}): string {
    const weekday = weekdayOf(args.sessionDate);

    for (const spec of args.slotMap) {
        if (
            spec.weekday === weekday &&
            spec.session_time === args.sessionTime
        ) {
            return spec.slot_id;
        }
    }

    return weekday && args.sessionTime ? `${weekday} ${args.sessionTime}` : '';
}

function defaultValueOrder(): string[] {
    const order: string[] = [];

    for (const spec of DEFAULT_SLOT_MAP) {
        order.push(spec.slot_id);
    }

    return order;
}

function preferenceChoices(): Row {
    return {
        days: PREFERENCE_DAYS,
        slots: PREFERENCE_SLOTS,
        modes: PREFERENCE_MODES,
    };
}

function allowedWeekdays(days: string): string[] {
    if (days === 'Saturday') {
        return ['Sat'];
    }

    if (days === 'Any day') {
        return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    }

    if (days === 'Weekdays') {
        return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    }

    return [];
}

function sessionModeForWorkerMode(mode: string): string {
    if (mode === 'Centre') {
        return SESSION_MODE_ILAC;
    }

    if (mode === 'Phone' || mode === 'Video') {
        return SESSION_MODE_ONLINE;
    }

    return '';
}

function signedInCounsellorName(): string {
    const signedIn = getSignedInUser();
    const email = signedIn?.email ?? '';

    if (email === 'lakshmi.counsellor@iv-demo.in') {
        return COUNSELLOR_NAME;
    }

    return COUNSELLOR_NAME;
}

async function loadAvailabilityForWorker(args: {
    dataSource: DataSource;
    workerId: number;
}): Promise<Row | undefined> {
    if (args.workerId < 1) {
        return undefined;
    }

    const model = getEntityWithName('worker_availability', args.dataSource);
    const rows = await model.filter({ worker_id: args.workerId });

    if (rows.length === 0) {
        return undefined;
    }

    return rowFromEntity(rows[0]);
}

function preferenceFromRow(row: Row | undefined): Row | null {
    if (!row) {
        return null;
    }

    const days = readText(row, 'days');
    const slots = readText(row, 'slots');
    const mode = readText(row, 'mode');

    if (!days && !slots && !mode) {
        return null;
    }

    return {
        worker_availability_id: readId(row, 'worker_availability_id'),
        worker_id: readFkId(row, 'worker_id'),
        days,
        slots,
        mode,
        updated_at: readText(row, 'updated_at'),
    };
}

async function loadCounsellorAvailability(args: {
    dataSource: DataSource;
    counsellorName: string;
}): Promise<Row | undefined> {
    const rows = await loadRows(args.dataSource, 'counsellor_availability');

    for (const row of rows) {
        if (readText(row, 'counsellor_name') === args.counsellorName) {
            return row;
        }
    }

    return undefined;
}

function counsellorAvailabilityView(row: Row | undefined): Row {
    return {
        counsellor_name: row
            ? readText(row, 'counsellor_name')
            : COUNSELLOR_NAME,
        counsellor_district: row
            ? readText(row, 'counsellor_district') || COUNSELLOR_DISTRICT
            : COUNSELLOR_DISTRICT,
        weekly_slots: row ? asStringList(row.weekly_slots) : [],
        unavailable_dates: row ? asStringList(row.unavailable_dates) : [],
        modes: row
            ? asStringList(row.modes)
            : [SESSION_MODE_ONLINE, SESSION_MODE_ILAC],
        centres: row ? asStringList(row.centres) : ['Vijayawada – NTR'],
        updated_at: row ? readText(row, 'updated_at') : '',
    };
}

async function loadScheduleConfigRow(
    dataSource: DataSource,
): Promise<Row | undefined> {
    const rows = await loadRows(dataSource, 'counselling_schedule_config');
    return rows[0];
}

function slotMapFromConfig(row: Row | undefined): SlotSpec[] {
    const stored = row ? asObjectList(row.slot_map) : [];

    if (stored.length === 0) {
        return DEFAULT_SLOT_MAP;
    }

    const mapped: SlotSpec[] = [];

    for (const item of stored) {
        mapped.push({
            slot_id: readText(item, 'slot_id'),
            weekday: readText(item, 'weekday'),
            session_time: readText(item, 'session_time'),
            worker_slot: readText(item, 'worker_slot'),
        });
    }

    return mapped;
}

function weekStartOf(row: Row | undefined): string {
    return row ? readText(row, 'week_start') || DEFAULT_WEEK_START : DEFAULT_WEEK_START;
}

function weekEndOf(row: Row | undefined): string {
    return row ? readText(row, 'week_end') || DEFAULT_WEEK_END : DEFAULT_WEEK_END;
}

function valueOrderOf(row: Row | undefined): string[] {
    const stored = row ? asStringList(row.value_order) : [];
    return stored.length > 0 ? stored : defaultValueOrder();
}

async function bookedSlotsForCounsellor(args: {
    dataSource: DataSource;
    counsellorName: string;
    slotMap: SlotSpec[];
    exceptCounsellingId?: number;
}): Promise<BookedSlot[]> {
    const rows = await loadRows(args.dataSource, 'counselling');
    const booked: BookedSlot[] = [];

    for (const row of rows) {
        const counsellingId = readId(row, 'counselling_id');
        const sessionDate = readText(row, 'session_date');
        const sessionTime = readText(row, 'session_time');

        if (!sessionDate || !sessionTime) {
            continue;
        }

        if (readText(row, 'counsellor_name') !== args.counsellorName) {
            continue;
        }

        if (
            args.exceptCounsellingId &&
            counsellingId === args.exceptCounsellingId
        ) {
            continue;
        }

        booked.push({
            slot_id: slotIdForDateTime({
                sessionDate,
                sessionTime,
                slotMap: args.slotMap,
            }),
            session_date: sessionDate,
            session_time: sessionTime,
            case_code: readText(row, 'case_code'),
            source: 'manual',
            counsellor_name: args.counsellorName,
            counselling_id: counsellingId,
        });
    }

    return booked;
}

function bookedSlotIds(booked: BookedSlot[]): Set<string> {
    const ids = new Set<string>();

    for (const slot of booked) {
        if (slot.slot_id) {
            ids.add(slot.slot_id);
        }
    }

    return ids;
}

async function remainingSlotsForCase(args: {
    dataSource: DataSource;
    counselling: Row;
}): Promise<{
    booked: BookedSlot[];
    remaining: RemainingSlot[];
    preference: Row | null;
    availability: Row;
    config: Row | undefined;
    slotMap: SlotSpec[];
}> {
    const config = await loadScheduleConfigRow(args.dataSource);
    const slotMap = slotMapFromConfig(config);
    const valueOrder = valueOrderOf(config);
    const weekStart = weekStartOf(config);
    const counsellorName =
        readText(args.counselling, 'counsellor_name') || COUNSELLOR_NAME;
    const availabilityRow = await loadCounsellorAvailability({
        dataSource: args.dataSource,
        counsellorName,
    });
    const availability = counsellorAvailabilityView(availabilityRow);
    const workerId = readFkId(args.counselling, 'worker_id');
    const preferenceRow = await loadAvailabilityForWorker({
        dataSource: args.dataSource,
        workerId,
    });
    const preference = preferenceFromStoredCase({
        counselling: args.counselling,
        preferenceRow,
    });
    const booked = await bookedSlotsForCounsellor({
        dataSource: args.dataSource,
        counsellorName,
        slotMap,
        exceptCounsellingId: readId(args.counselling, 'counselling_id'),
    });
    const taken = bookedSlotIds(booked);
    const weeklySlots = asStringList(availability.weekly_slots);
    const unavailableDates = asStringList(availability.unavailable_dates);
    const remaining: RemainingSlot[] = [];
    const modes = asStringList(availability.modes);
    const centres = asStringList(availability.centres);
    const sessionMode = readText(args.counselling, 'session_mode');
    const ilacCentre = readText(args.counselling, 'ilac_centre');

    if (modes.length > 0 && sessionMode && !modes.includes(sessionMode)) {
        return {
            booked,
            remaining,
            preference,
            availability,
            config,
            slotMap,
        };
    }

    if (
        sessionMode === SESSION_MODE_ILAC &&
        ilacCentre &&
        centres.length > 0 &&
        !centres.includes(ilacCentre)
    ) {
        return {
            booked,
            remaining,
            preference,
            availability,
            config,
            slotMap,
        };
    }

    for (const slotId of valueOrder) {
        const spec = slotById(slotId, slotMap);

        if (!spec) {
            continue;
        }

        if (weeklySlots.length > 0 && !weeklySlots.includes(slotId)) {
            continue;
        }

        if (weeklySlots.length === 0) {
            continue;
        }

        if (taken.has(slotId)) {
            continue;
        }

        const sessionDate = dateForWeekday({
            weekStart,
            weekday: spec.weekday,
        });

        if (unavailableDates.includes(sessionDate)) {
            continue;
        }

        if (preference && !preferenceAllowsSlot({ preference, spec })) {
            continue;
        }

        remaining.push({
            slot_id: slotId,
            session_date: sessionDate,
            session_time: spec.session_time,
        });
    }

    return {
        booked,
        remaining,
        preference,
        availability,
        config,
        slotMap,
    };
}

function preferenceFromStoredCase(args: {
    counselling: Row;
    preferenceRow: Row | undefined;
}): Row | null {
    const saved = preferenceFromRow(args.preferenceRow);

    if (saved) {
        return saved;
    }

    const days = readText(args.counselling, 'preferred_days');
    const slots = readText(args.counselling, 'preferred_slots');
    const mode = readText(args.counselling, 'preferred_mode');

    if (!days && !slots && !mode) {
        return null;
    }

    return { days, slots, mode };
}

function preferenceAllowsSlot(args: {
    preference: Row;
    spec: SlotSpec;
}): boolean {
    const days = readText(args.preference, 'days');
    const slots = readText(args.preference, 'slots');
    const weekdays = allowedWeekdays(days);

    if (weekdays.length > 0 && !weekdays.includes(args.spec.weekday)) {
        return false;
    }

    if (slots && slots !== args.spec.worker_slot) {
        return false;
    }

    return true;
}

async function remainingSlotOrThrow(args: {
    dataSource: DataSource;
    counsellingId: number;
    sessionDate: string;
    sessionTime: string;
}): Promise<{
    counselling: Row;
    remaining: RemainingSlot;
    counsellorName: string;
}> {
    const counselling = await counsellingOrThrow({
        dataSource: args.dataSource,
        counsellingId: args.counsellingId,
    });
    const computed = await remainingSlotsForCase({
        dataSource: args.dataSource,
        counselling,
    });
    const slotId = slotIdForDateTime({
        sessionDate: args.sessionDate,
        sessionTime: args.sessionTime,
        slotMap: computed.slotMap,
    });
    const counsellorName =
        readText(counselling, 'counsellor_name') || COUNSELLOR_NAME;

    if (!slotId) {
        throw new Error(
            `${args.sessionDate} ${args.sessionTime} is not a configured counselling slot`,
        );
    }

    for (const booked of computed.booked) {
        if (booked.slot_id === slotId) {
            throw new Error(
                `${slotId} is already booked for ${counsellorName}`,
            );
        }
    }

    for (const remaining of computed.remaining) {
        if (
            remaining.session_date === args.sessionDate &&
            remaining.session_time === args.sessionTime
        ) {
            return { counselling, remaining, counsellorName };
        }
    }

    throw new Error(`${slotId} is not a remaining slot for this case`);
}

function requirePreferenceChoice(args: {
    days: string;
    slots: string;
    mode: string;
}): void {
    if (!PREFERENCE_DAYS.includes(args.days)) {
        throw new Error('days must be Weekdays, Saturday, or Any day');
    }

    if (!PREFERENCE_SLOTS.includes(args.slots)) {
        throw new Error('slots must be Morning, Afternoon, or Evening');
    }

    if (!PREFERENCE_MODES.includes(args.mode)) {
        throw new Error('mode must be Phone, Centre, or Video');
    }
}

export {
    CONFIGURATION_CODE,
    DEFAULT_SLOT_MAP,
    DEFAULT_WEEK_END,
    DEFAULT_WEEK_START,
    PREFERENCE_DAYS,
    PREFERENCE_MODES,
    PREFERENCE_SLOTS,
    asObjectList,
    asStringList,
    bookedSlotsForCounsellor,
    counsellorAvailabilityView,
    dateForWeekday,
    defaultValueOrder,
    loadAvailabilityForWorker,
    loadCounsellorAvailability,
    loadScheduleConfigRow,
    preferenceChoices,
    preferenceFromRow,
    remainingSlotOrThrow,
    remainingSlotsForCase,
    requirePreferenceChoice,
    sessionModeForWorkerMode,
    signedInCounsellorName,
    slotById,
    slotIdForDateTime,
    slotMapFromConfig,
    valueOrderOf,
    weekEndOf,
    weekStartOf,
};
export type { BookedSlot, RemainingSlot, SlotSpec };
