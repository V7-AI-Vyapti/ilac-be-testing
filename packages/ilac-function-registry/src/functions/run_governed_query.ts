import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    AP_DISTRICTS,
    districtLabel,
    loadMisTables,
    percentOf,
    placementRetention,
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

const METRICS = {
    m1: {
        name: 'Referrals closed within service time',
        version: 'v1.4',
        definition:
            'Numerator: referrals closed while the service clock was still within the notified time. Denominator: referrals closed in the period (in time + late). Excludes open and withdrawn referrals.',
    },
    m2: {
        name: '30-day placement retention',
        version: 'v1.1',
        definition:
            'Numerator: placed workers still at the employer after the 30-day check. Denominator: placements whose 30-day check is due. Excludes placements still inside 30 days.',
    },
    m3: {
        name: 'Provisional registrations verified within 30 days',
        version: 'v1.0',
        definition:
            'Numerator: provisional registrations verified. Denominator: provisional registrations older than 30 days plus those already verified. Excludes registrations withdrawn by the worker.',
    },
} as const;

const runGovernedQueryDefinition: FunctionDefinition = {
    function_name: 'run_governed_query',
    function_description:
        'Run a governed MIS metric and store the filter, numerator, denominator, and as-of time.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'scope', attribute_data_type: 'string', order: 2 },
        { attribute_name: 'district', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'subject', attribute_data_type: 'string', order: 4 },
        { attribute_name: 'role', attribute_data_type: 'string', order: 5 },
        { attribute_name: 'metric', attribute_data_type: 'string', order: 6 },
        { attribute_name: 'scheme', attribute_data_type: 'string', order: 7 },
        { attribute_name: 'group_by', attribute_data_type: 'string', order: 8 },
        { attribute_name: 'period', attribute_data_type: 'string', order: 9 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

function isMetric(value: string): value is keyof typeof METRICS {
    return value === 'm1' || value === 'm2' || value === 'm3';
}

function metricFromSubject(subject: string): keyof typeof METRICS {
    if (subject === 'placement') {
        return 'm2';
    }

    if (subject === 'worker') {
        return 'm3';
    }

    return 'm1';
}

function queryMetric(args: { metric: string; subject: string }): keyof typeof METRICS {
    if (isMetric(args.metric)) {
        return args.metric;
    }

    if (args.subject) {
        return metricFromSubject(args.subject);
    }

    return 'm1';
}

function m1Counts(referrals: Row[], scheme: string): {
    num: number;
    den: number;
    excluded: Row[];
} {
    let inTime = 0;
    let late = 0;
    let open = 0;
    let withdrawn = 0;

    for (const referral of referrals) {
        if (scheme && scheme !== 'All' && readText(referral, 'scheme_name') !== scheme) {
            continue;
        }

        const status = referralStatus(referral);

        if (status === 'Closed in time') {
            inTime += 1;
        } else if (status === 'Closed late') {
            late += 1;
        } else if (status === 'Withdrawn') {
            withdrawn += 1;
        } else {
            open += 1;
        }
    }

    return {
        num: inTime,
        den: inTime + late,
        excluded: [
            { label: 'Open referrals', count: open },
            { label: 'Withdrawn', count: withdrawn },
        ],
    };
}

function m2Counts(placements: Row[]): {
    num: number;
    den: number;
    excluded: Row[];
} {
    let retained = 0;
    let due = 0;
    let under = 0;

    for (const placement of placements) {
        const retention = placementRetention(placement);

        if (retention === 'Due') {
            under += 1;
            continue;
        }

        due += 1;

        if (retention === 'Retained') {
            retained += 1;
        }
    }

    return {
        num: retained,
        den: due,
        excluded: [{ label: 'Placements under 30 days', count: under }],
    };
}

function m3Counts(workers: Row[]): {
    num: number;
    den: number;
    excluded: Row[];
} {
    let verified = 0;
    let provisional = 0;
    let withdrawn = 0;

    for (const worker of workers) {
        const status = workerStatus(worker);

        if (status === 'Withdrawn') {
            withdrawn += 1;
        } else if (status === 'Verified') {
            verified += 1;
        } else if (status === 'Provisional' || status === 'In perusal') {
            provisional += 1;
        }
    }

    return {
        num: verified,
        den: verified + provisional,
        excluded: [{ label: 'Withdrawn by worker', count: withdrawn }],
    };
}

function countsForScope(args: {
    metric: keyof typeof METRICS;
    scheme: string;
    tables: Awaited<ReturnType<typeof loadMisTables>>;
    scope: MisScope;
}): { num: number; den: number; excluded: Row[] } {
    if (args.metric === 'm2') {
        return m2Counts(scopedRows(args.tables.placements, args.scope));
    }

    if (args.metric === 'm3') {
        return m3Counts(scopedRows(args.tables.workers, args.scope));
    }

    return m1Counts(scopedRows(args.tables.referrals, args.scope), args.scheme);
}

function schemeBreakdown(referrals: Row[]): Row[] {
    const schemes = new Set<string>();

    for (const referral of referrals) {
        const scheme = readText(referral, 'scheme_name');

        if (scheme) {
            schemes.add(scheme);
        }
    }

    const rows: Row[] = [];

    for (const scheme of schemes) {
        const counts = m1Counts(referrals, scheme);
        rows.push({
            label: scheme,
            numerator: counts.num,
            denominator: counts.den,
            rate: percentOf(counts.num, counts.den),
        });
    }

    return rows;
}

async function run_governed_query(args: {
    dataSource: unknown;
    scope: unknown;
    district: unknown;
    subject: unknown;
    role: unknown;
    metric: unknown;
    scheme: unknown;
    group_by: unknown;
    period: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const scope = resolveMisScope({
        role: args.role,
        scope: args.scope,
        district: args.district,
    });
    const metric = queryMetric({
        metric: readText({ metric: args.metric }, 'metric'),
        subject: readText({ subject: args.subject }, 'subject'),
    });
    const scheme = readText({ scheme: args.scheme }, 'scheme') || 'All';
    const groupBy = readText({ group_by: args.group_by }, 'group_by') || 'scheme';
    const tables = await loadMisTables(dataSource);
    const counts = countsForScope({ metric, scheme, tables, scope });
    const breakdown: Row[] = [];
    const canGroupDistrict = scope.role !== 'dmo' && scope.scope === 'state';

    if (groupBy === 'district' && canGroupDistrict) {
        for (const district of AP_DISTRICTS) {
            const districtScope: MisScope = {
                role: 'hq',
                scope: 'district',
                district,
            };
            const districtCounts = countsForScope({
                metric,
                scheme,
                tables,
                scope: districtScope,
            });
            breakdown.push({
                label: district,
                numerator: districtCounts.num,
                denominator: districtCounts.den,
                rate: percentOf(districtCounts.num, districtCounts.den),
            });
        }
    } else if (metric === 'm1') {
        const referralRows = schemeBreakdown(scopedRows(tables.referrals, scope));

        for (const row of referralRows) {
            breakdown.push(row);
        }
    }

    const asOf = nowText();
    const definition = METRICS[metric];
    const payload = {
        title: definition.name,
        metric,
        metric_name: definition.name,
        definition: definition.definition,
        definition_version: definition.version,
        query_id: `Q-2026-1217-${metric === 'm1' ? '07' : metric === 'm2' ? '11' : '14'}`,
        scope: scope.scope,
        district: scope.district,
        district_label: districtLabel(scope),
        period: readText({ period: args.period }, 'period') || 'FY',
        scheme,
        group_by: groupBy === 'district' && canGroupDistrict ? 'district' : 'scheme',
        numerator: counts.num,
        denominator: counts.den,
        rate: percentOf(counts.num, counts.den),
        excluded: counts.excluded,
        breakdown,
        access_rule:
            scope.role === 'dmo'
                ? 'Your role sees NTR district only.'
                : 'Your role sees all districts.',
        as_of: asOf,
        certified: true,
    };
    const saved = await createRow(dataSource, 'report', {
        title: payload.title,
        scope: payload.scope,
        district: payload.district,
        filter: `${metric}; ${payload.district_label}; ${scheme}`,
        numerator: payload.numerator,
        denominator: payload.denominator,
        as_of: asOf,
        result_json: JSON.stringify(payload),
    });

    await writeAudit({
        dataSource,
        actor: scope.role,
        role: scope.role,
        action: 'Ran governed query',
        recordType: 'report',
        recordId: String(saved.report_id ?? ''),
        detail: payload.metric_name,
        district: scope.district || 'State HQ',
        result: 'Allowed',
    });

    return [{ ...payload, report_id: saved.report_id }];
}

export { run_governed_query, runGovernedQueryDefinition };
