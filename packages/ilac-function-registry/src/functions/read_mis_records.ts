import type { FunctionDefinition } from '@vyapti/core/function-library';
import { withBocwRead } from './bocw_status.js';
import {
    chipFor,
    finalStatusFor,
    nextMilestoneFor,
} from './counselling_case.js';
import {
    dependentsForWorker,
    familyMemberCount,
} from './household_view.js';
import {
    counsellingOutcome,
    districtLabel,
    loadMisTables,
    placementRetention,
    readFkId,
    resolveMisScope,
    scopedRows,
    workerStatus,
    writeAudit,
} from './mis_scope.js';
import {
    loadReferralClockConfig,
    withReferralClock,
} from './referral_clock.js';
import {
    RECORDS_RETURN,
    nowText,
    readText,
    requireDataSource,
    type Row,
} from './rows.js';

const SUBJECTS = [
    'worker',
    'referral',
    'placement',
    'counselling',
    'enrolment',
    'audit',
] as const;

const readMisRecordsDefinition: FunctionDefinition = {
    function_name: 'read_mis_records',
    function_description:
        'List MIS workers, referrals, placements, counselling, BOCW enrolments, or audit rows in the caller scope.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'scope', attribute_data_type: 'string', order: 2 },
        { attribute_name: 'district', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'role', attribute_data_type: 'string', order: 4 },
        { attribute_name: 'subject', attribute_data_type: 'string', order: 5 },
        { attribute_name: 'status', attribute_data_type: 'string', order: 6 },
        { attribute_name: 'q', attribute_data_type: 'string', order: 7 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

function isSubject(value: string): value is (typeof SUBJECTS)[number] {
    for (const subject of SUBJECTS) {
        if (subject === value) {
            return true;
        }
    }

    return false;
}

function rowText(row: Row): string {
    return JSON.stringify(row).toLowerCase();
}

function namesById(rows: Row[], idKey: string): Map<number, string> {
    const names = new Map<number, string>();

    for (const row of rows) {
        const id = readFkId(row, idKey);

        if (id > 0) {
            names.set(id, readText(row, 'full_name'));
        }
    }

    return names;
}

function relationshipsById(dependents: Row[]): Map<number, string> {
    const relationships = new Map<number, string>();

    for (const dependent of dependents) {
        const id = readFkId(dependent, 'dependent_id');

        if (id > 0) {
            relationships.set(id, readText(dependent, 'relationship'));
        }
    }

    return relationships;
}

function withCounsellingPeople(args: {
    row: Row;
    workerNames: Map<number, string>;
    dependentNames: Map<number, string>;
    dependentRelationships: Map<number, string>;
}): Row {
    const workerId = readFkId(args.row, 'worker_id');
    const dependentId = readFkId(args.row, 'dependent_id');
    const workerName = args.workerNames.get(workerId) || '';
    const forWorker = dependentId < 1;
    const participantName = forWorker
        ? workerName
        : args.dependentNames.get(dependentId) || '';

    return {
        ...args.row,
        worker_name: workerName,
        dependent_name: participantName,
        candidate_name: participantName,
        dependent_relationship: forWorker
            ? 'You'
            : args.dependentRelationships.get(dependentId) || '',
    };
}

function withDisplay(args: {
    subject: string;
    row: Row;
    dependents: Row[];
    clockConfig: Awaited<ReturnType<typeof loadReferralClockConfig>>;
}): Row {
    const subject = args.subject;
    const row = args.row;

    if (subject === 'worker') {
        const workerId = readFkId(row, 'worker_id');
        const dependents = dependentsForWorker(args.dependents, workerId);

        return {
            ...withBocwRead(row),
            family_member_count: familyMemberCount(dependents),
            display_status: workerStatus(row),
        };
    }

    if (subject === 'referral') {
        return withReferralClock({
            referral: row,
            config: args.clockConfig,
        });
    }

    if (subject === 'placement') {
        return { ...row, display_status: placementRetention(row) };
    }

    if (subject === 'counselling') {
        const status = readText(row, 'status');

        return {
            ...row,
            next_milestone: nextMilestoneFor(status),
            final_status: finalStatusFor(row),
            chip: chipFor(status),
            display_status: counsellingOutcome(row),
        };
    }

    if (subject === 'enrolment') {
        return { ...row, display_status: readText(row, 'status') || 'New' };
    }

    return { ...row, display_status: readText(row, 'result') || 'Allowed' };
}

function sourceRows(
    subject: (typeof SUBJECTS)[number],
    tables: Awaited<ReturnType<typeof loadMisTables>>,
): Row[] {
    if (subject === 'worker') {
        return tables.workers;
    }

    if (subject === 'referral') {
        return tables.referrals;
    }

    if (subject === 'placement') {
        return tables.placements;
    }

    if (subject === 'counselling') {
        return tables.counselling;
    }

    if (subject === 'enrolment') {
        return tables.enrolments;
    }

    return tables.audits;
}

async function read_mis_records(args: {
    dataSource: unknown;
    scope: unknown;
    district: unknown;
    role: unknown;
    subject: unknown;
    status: unknown;
    q: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const scope = resolveMisScope({
        role: args.role,
        scope: args.scope,
        district: args.district,
    });
    const subject = readText({ subject: args.subject }, 'subject');
    const status = readText({ status: args.status }, 'status');
    const query = readText({ q: args.q }, 'q').toLowerCase();

    if (!isSubject(subject)) {
        throw new Error(
            'subject must be worker, referral, placement, counselling, enrolment, or audit',
        );
    }

    const tables = await loadMisTables(dataSource);
    const scoped = scopedRows(sourceRows(subject, tables), scope);
    const workerNames = namesById(tables.workers, 'worker_id');
    const dependentNames = namesById(tables.dependents, 'dependent_id');
    const dependentRelationships = relationshipsById(tables.dependents);
    const clockConfig = await loadReferralClockConfig(dataSource);
    const rows: Row[] = [];

    for (const row of scoped) {
        const named =
            subject === 'counselling'
                ? withCounsellingPeople({
                      row,
                      workerNames,
                      dependentNames,
                      dependentRelationships,
                  })
                : row;
        const view = withDisplay({
            subject,
            row: named,
            dependents: tables.dependents,
            clockConfig,
        });
        const display = readText(view, 'display_status');

        if (status && status !== 'All' && display !== status) {
            continue;
        }

        if (query && !rowText(view).includes(query)) {
            continue;
        }

        rows.push(view);
    }

    await writeAudit({
        dataSource,
        actor: scope.role,
        role: scope.role,
        action: 'Viewed',
        recordType: subject,
        recordId: '',
        detail: districtLabel(scope),
        district: scope.district || 'State HQ',
        result: 'Allowed',
    });

    return [
        {
            subject,
            scope: scope.scope,
            district: scope.district,
            district_label: districtLabel(scope),
            status: status || 'All',
            total: rows.length,
            rows,
            as_of: nowText(),
        },
    ];
}

export { read_mis_records, readMisRecordsDefinition };
