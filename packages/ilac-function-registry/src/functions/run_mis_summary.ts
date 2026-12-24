import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    AP_DISTRICTS,
    districtLabel,
    loadMisTables,
    percentOf,
    placementRetention,
    readFkId,
    referralStatus,
    resolveMisScope,
    scopedRows,
    workerStatus,
    writeAudit,
    type MisScope,
} from './mis_scope.js';
import {
    RECORDS_RETURN,
    createRow,
    nowText,
    readText,
    requireDataSource,
    type Row,
} from './rows.js';

const runMisSummaryDefinition: FunctionDefinition = {
    function_name: 'run_mis_summary',
    function_description:
        'Build a district or state MIS dashboard with KPIs, reconciliation, and as-of time.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'scope', attribute_data_type: 'string', order: 2 },
        { attribute_name: 'district', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'role', attribute_data_type: 'string', order: 4 },
        { attribute_name: 'period', attribute_data_type: 'string', order: 5 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

function countFamily(dependents: Row[], workers: Row[]): number {
    const ids = new Set<number>();

    for (const worker of workers) {
        ids.add(readFkId(worker, 'worker_id'));
    }

    let total = 0;

    for (const dependent of dependents) {
        if (ids.has(readFkId(dependent, 'worker_id'))) {
            total += 1;
        }
    }

    return total;
}

function schemeUptake(referrals: Row[]): Row[] {
    const byScheme = new Map<string, { within: number; closed: number }>();

    for (const referral of referrals) {
        const scheme = readText(referral, 'scheme_name') || 'Unknown scheme';
        const status = referralStatus(referral);
        const current = byScheme.get(scheme) || { within: 0, closed: 0 };

        if (status === 'Closed in time') {
            current.within += 1;
            current.closed += 1;
        } else if (status === 'Closed late') {
            current.closed += 1;
        }

        byScheme.set(scheme, current);
    }

    const rows: Row[] = [];

    for (const [scheme, counts] of byScheme) {
        rows.push({
            scheme,
            within_time: counts.within,
            closed: counts.closed,
        });
    }

    return rows;
}

function districtLeague(args: {
    workers: Row[];
    referrals: Row[];
    placements: Row[];
    counselling: Row[];
}): Row[] {
    const rows: Row[] = [];

    for (const district of AP_DISTRICTS) {
        const scope: MisScope = {
            role: 'hq',
            scope: 'district',
            district,
        };
        const workers = scopedRows(args.workers, scope);
        const referrals = scopedRows(args.referrals, scope);
        const placements = scopedRows(args.placements, scope);
        const counselling = scopedRows(args.counselling, scope);
        let inTime = 0;
        let closed = 0;
        let breached = 0;
        let retained = 0;
        let placed = 0;

        for (const referral of referrals) {
            const status = referralStatus(referral);

            if (status === 'Closed in time') {
                inTime += 1;
                closed += 1;
            } else if (status === 'Closed late') {
                closed += 1;
            } else if (status === 'Breached') {
                breached += 1;
            }
        }

        for (const placement of placements) {
            if (readText(placement, 'status') === 'registered') {
                continue;
            }

            placed += 1;

            if (placementRetention(placement) === 'Retained') {
                retained += 1;
            }
        }

        rows.push({
            district,
            workers: workers.length,
            referrals: referrals.length,
            within_time_percent: percentOf(inTime, closed),
            breached,
            placements: placed,
            retention_percent: percentOf(retained, placed),
            counselling: counselling.length,
        });
    }

    return rows;
}

function countByStatus(rows: Row[], readStatus: (row: Row) => string): Row {
    const counts: Row = {};

    for (const row of rows) {
        const status = readStatus(row);
        const current = counts[status];
        counts[status] = typeof current === 'number' ? current + 1 : 1;
    }

    return counts;
}

async function run_mis_summary(args: {
    dataSource: unknown;
    scope: unknown;
    district: unknown;
    role: unknown;
    period: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const scope = resolveMisScope({
        role: args.role,
        scope: args.scope,
        district: args.district,
    });
    const tables = await loadMisTables(dataSource);
    const workers = scopedRows(tables.workers, scope);
    const referrals = scopedRows(tables.referrals, scope);
    const placements = scopedRows(tables.placements, scope);
    const counselling = scopedRows(tables.counselling, scope);
    const enrolments = scopedRows(tables.enrolments, scope);
    const householdWorkers: Row[] = [];
    let verified = 0;
    let provisional = 0;
    let duplicate = 0;
    let withdrawn = 0;
    let inTime = 0;
    let late = 0;
    let onTrack = 0;
    let dueSoon = 0;
    let breached = 0;
    let referralWithdrawn = 0;
    let placed = 0;
    let retained = 0;
    let enrolled = 0;

    for (const worker of workers) {
        const status = workerStatus(worker);

        if (status === 'Duplicate') {
            duplicate += 1;
            continue;
        }

        householdWorkers.push(worker);

        if (status === 'Verified') {
            verified += 1;
        } else if (status === 'Provisional' || status === 'In perusal') {
            provisional += 1;
        } else if (status === 'Withdrawn') {
            withdrawn += 1;
        }
    }

    for (const referral of referrals) {
        const status = referralStatus(referral);

        if (status === 'Closed in time') {
            inTime += 1;
        } else if (status === 'Closed late') {
            late += 1;
        } else if (status === 'Due soon') {
            dueSoon += 1;
        } else if (status === 'Breached') {
            breached += 1;
        } else if (status === 'Withdrawn') {
            referralWithdrawn += 1;
        } else {
            onTrack += 1;
        }
    }

    for (const placement of placements) {
        if (readText(placement, 'status') === 'registered') {
            continue;
        }

        placed += 1;

        if (placementRetention(placement) === 'Retained') {
            retained += 1;
        }
    }

    for (const row of counselling) {
        if (readText(row, 'outcome') === 'Enrolled in a course') {
            enrolled += 1;
        }
    }

    const asOf = nowText();
    const league =
        scope.scope === 'state'
            ? districtLeague({
                  workers: tables.workers,
                  referrals: tables.referrals,
                  placements: tables.placements,
                  counselling: tables.counselling,
              })
            : [];
    const alerts: Row[] = [];

    for (const row of league) {
        const within = Number(row.within_time_percent);
        const openBreaches = Number(row.breached);
        const referrals = Number(row.referrals);

        if (referrals > 0 && (within < 75 || openBreaches >= 2)) {
            alerts.push(row);
        }
    }

    const payload = {
        title: scope.scope === 'state' ? 'State summary' : 'District summary',
        scope: scope.scope,
        district: scope.district,
        district_label: districtLabel(scope),
        period: readText({ period: args.period }, 'period') || 'FY',
        as_of: asOf,
        certified: true,
        workers: householdWorkers.length,
        verified,
        provisional,
        family: countFamily(tables.dependents, householdWorkers),
        referrals: referrals.length,
        closed_in_time: inTime,
        closed_late: late,
        closed_in_time_percent: percentOf(inTime, inTime + late),
        placements: placed,
        retained,
        retention_percent: percentOf(retained, placed),
        counselling: counselling.length,
        enrolled,
        reconciliation: {
            app: workers.length,
            duplicate,
            withdrawn,
            board_register: householdWorkers.length,
        },
        referrals_by_status: {
            closed_in_time: inTime,
            closed_late: late,
            open_on_track: onTrack,
            open_due_soon: dueSoon,
            open_breached: breached,
            withdrawn: referralWithdrawn,
        },
        scheme_uptake: schemeUptake(referrals),
        enrolment_by_status: countByStatus(enrolments, function enrolmentStatus(
            row: Row,
        ) {
            return readText(row, 'status') || 'New';
        }),
        districts: league,
        alerts,
    };
    const saved = await createRow(dataSource, 'report', {
        title: payload.title,
        scope: payload.scope,
        district: payload.district,
        filter: payload.district_label,
        numerator: payload.workers,
        denominator: payload.workers,
        as_of: asOf,
        result_json: JSON.stringify(payload),
    });

    await writeAudit({
        dataSource,
        actor: scope.role,
        role: scope.role,
        action: 'Ran summary',
        recordType: 'report',
        recordId: String(saved.report_id ?? ''),
        detail: payload.district_label,
        district: scope.district || 'State HQ',
        result: 'Allowed',
    });

    return [{ ...payload, report_id: saved.report_id }];
}

export { run_mis_summary, runMisSummaryDefinition };
