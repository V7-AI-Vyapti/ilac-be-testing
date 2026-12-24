import type { DataSource } from 'typeorm';
import {
    createRow,
    loadRows,
    nowText,
    readId,
    readText,
    updateRow,
    type Row,
} from './rows.js';

const DEFAULT_RESOLVE_IN_DAYS = 15;
const DEFAULT_DUE_SOON_DAYS = 3;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

type ReferralClockConfig = {
    resolve_in_days: number;
    due_soon_days: number;
    updated_at: string;
    updated_by: string;
    referral_clock_config_id: number;
};

function defaultClockConfig(): ReferralClockConfig {
    return {
        resolve_in_days: DEFAULT_RESOLVE_IN_DAYS,
        due_soon_days: DEFAULT_DUE_SOON_DAYS,
        updated_at: '',
        updated_by: 'admin',
        referral_clock_config_id: 0,
    };
}

function clockConfigView(row: Row): ReferralClockConfig {
    const resolveInDays = readId(row, 'resolve_in_days') || DEFAULT_RESOLVE_IN_DAYS;
    const dueSoonDays = readId(row, 'due_soon_days');

    return {
        resolve_in_days: resolveInDays,
        due_soon_days:
            dueSoonDays >= 0 ? dueSoonDays : DEFAULT_DUE_SOON_DAYS,
        updated_at: readText(row, 'updated_at'),
        updated_by: readText(row, 'updated_by') || 'admin',
        referral_clock_config_id: readId(row, 'referral_clock_config_id'),
    };
}

async function loadReferralClockConfig(
    dataSource: DataSource,
): Promise<ReferralClockConfig> {
    try {
        const rows = await loadRows(dataSource, 'referral_clock_config');

        if (rows.length === 0) {
            return defaultClockConfig();
        }

        return clockConfigView(rows[0]);
    } catch {
        return defaultClockConfig();
    }
}

async function saveReferralClockConfig(args: {
    dataSource: DataSource;
    resolveInDays: number;
    dueSoonDays: number;
    updatedBy: string;
}): Promise<ReferralClockConfig> {
    const existing = await loadReferralClockConfig(args.dataSource);
    const patch = {
        resolve_in_days: args.resolveInDays,
        due_soon_days: args.dueSoonDays,
        updated_at: nowText(),
        updated_by: args.updatedBy,
    };

    if (existing.referral_clock_config_id > 0) {
        await updateRow(
            args.dataSource,
            'referral_clock_config',
            existing.referral_clock_config_id,
            patch,
        );
        return clockConfigView({
            ...patch,
            referral_clock_config_id: existing.referral_clock_config_id,
        });
    }

    const created = await createRow(
        args.dataSource,
        'referral_clock_config',
        patch,
    );
    return clockConfigView(created);
}

function parseTime(value: string): number {
    const parsed = Date.parse(value);

    if (!Number.isFinite(parsed)) {
        return 0;
    }

    return parsed;
}

function calendarDay(value: number): number {
    const date = new Date(value);
    return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

function calendarDaysBetween(fromMs: number, toMs: number): number {
    if (fromMs < 1 || toMs < 1) {
        return 0;
    }

    return Math.round((calendarDay(toMs) - calendarDay(fromMs)) / MS_PER_DAY);
}

function addCalendarDays(iso: string, days: number): string {
    const start = parseTime(iso) || Date.now();
    return new Date(start + days * MS_PER_DAY).toISOString();
}

function closeTimeOf(referral: Row): number {
    const stored =
        readText(referral, 'closed_at') ||
        readText(referral, 'updated') ||
        readText(referral, 'updated_at');

    if (stored) {
        return parseTime(stored) || Date.now();
    }

    return Date.now();
}

function isClosedClock(status: string): boolean {
    return status === 'closed' || status === 'closed_late';
}

function withReferralClock(args: {
    referral: Row;
    config: ReferralClockConfig;
    nowMs?: number;
}): Row {
    const referral = args.referral;
    const clock = readText(referral, 'clock_status');
    const openedAt = readText(referral, 'opened_at');
    const dueAt = readText(referral, 'due_at');
    const openedMs = parseTime(openedAt);
    const dueMs = parseTime(dueAt);
    const nowMs = args.nowMs ?? Date.now();
    const closed = isClosedClock(clock);
    const endMs = closed ? closeTimeOf(referral) : nowMs;
    const daysOpen = Math.max(0, calendarDaysBetween(openedMs, endMs));
    const daysRemaining = calendarDaysBetween(endMs, dueMs);
    const delayDays = daysRemaining < 0 ? Math.abs(daysRemaining) : 0;
    const displayStatus = referralDisplayStatus({
        clock,
        daysRemaining,
        dueSoonDays: args.config.due_soon_days,
        closedLate: closed && dueMs > 0 && endMs > dueMs,
    });

    return {
        ...referral,
        target_date: dueAt,
        days_open: daysOpen,
        days_remaining: daysRemaining,
        delay_days: delayDays,
        display_status: displayStatus,
    };
}

function referralDisplayStatus(args: {
    clock: string;
    daysRemaining: number;
    dueSoonDays: number;
    closedLate: boolean;
}): string {
    if (args.clock === 'withdrawn') {
        return 'Withdrawn';
    }

    if (isClosedClock(args.clock)) {
        if (args.clock === 'closed_late' || args.closedLate) {
            return 'Closed late';
        }

        return 'Closed in time';
    }

    if (args.clock === 'paused') {
        return 'On track';
    }

    if (args.clock === 'escalated' || args.clock === 'breached') {
        return 'Breached';
    }

    if (args.daysRemaining < 0) {
        return 'Breached';
    }

    if (args.daysRemaining <= args.dueSoonDays) {
        return 'Due soon';
    }

    return 'On track';
}

function requireClockIntegers(args: {
    resolveInDays: unknown;
    dueSoonDays: unknown;
}): { resolveInDays: number; dueSoonDays: number } {
    const resolveInDays =
        typeof args.resolveInDays === 'number'
            ? args.resolveInDays
            : Number(args.resolveInDays);
    const dueSoonDays =
        typeof args.dueSoonDays === 'number'
            ? args.dueSoonDays
            : Number(args.dueSoonDays);

    if (!Number.isInteger(resolveInDays) || resolveInDays < 1) {
        throw new Error('resolve_in_days must be an integer of at least 1');
    }

    if (
        !Number.isInteger(dueSoonDays) ||
        dueSoonDays < 0 ||
        dueSoonDays >= resolveInDays
    ) {
        throw new Error(
            'due_soon_days must be an integer of at least 0 and less than resolve_in_days',
        );
    }

    return { resolveInDays, dueSoonDays };
}

export {
    DEFAULT_DUE_SOON_DAYS,
    DEFAULT_RESOLVE_IN_DAYS,
    addCalendarDays,
    loadReferralClockConfig,
    requireClockIntegers,
    saveReferralClockConfig,
    withReferralClock,
};
export type { ReferralClockConfig };
