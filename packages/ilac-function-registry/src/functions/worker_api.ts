import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    CONSENT_OTP,
    FIELD_STAFF,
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
    type WorkerContext,
} from './worker_runtime.js';
import {
    createRow,
    isRow,
    nameKey,
    nowText,
    readId,
    readText,
    updateRow,
    type Row,
} from './rows.js';

const NAV_GROUPS = [
    { title: 'Overview', items: [{ to: 'home', ic: 'home', label: 'Home' }] },
    {
        title: 'Services',
        items: [
            { to: 'schemes', ic: 'volunteer_activism', label: 'Welfare schemes' },
            { to: 'requests', ic: 'fact_check', label: 'My requests' },
            { to: 'counselling', ic: 'psychology', label: 'Counselling' },
        ],
    },
    {
        title: 'Work',
        items: [
            { to: 'jobs', ic: 'work', label: 'Jobs for you' },
            { to: 'job-mela', ic: 'storefront', label: 'Job mela' },
            { to: 'my-job', ic: 'work_history', label: 'My job' },
            { to: 'training', ic: 'school', label: 'Training & options' },
        ],
    },
    {
        title: 'Me & family',
        items: [
            { to: 'profile', ic: 'badge', label: 'My profile' },
            { to: 'family', ic: 'family_restroom', label: 'My family' },
            { to: 'bocw', ic: 'how_to_reg', label: 'BOCW registration' },
            { to: 'documents', ic: 'folder_open', label: 'My documents' },
        ],
    },
    {
        title: 'Support',
        items: [
            { to: 'help', ic: 'support_agent', label: 'Help' },
            { to: 'grievance', ic: 'report', label: 'Raise a grievance' },
            { to: 'privacy', ic: 'shield', label: 'Privacy & consent' },
        ],
    },
];

const NAV_BOTTOM = [
    { to: 'home', ic: 'home', label: 'Home' },
    { to: 'schemes', ic: 'volunteer_activism', label: 'Schemes' },
    { to: 'requests', ic: 'fact_check', label: 'My requests' },
    { to: 'jobs', ic: 'work', label: 'Jobs' },
    { to: 'me', ic: 'person', label: 'Me' },
];

const CORRECTION_FIELDS = [
    'name',
    'gender',
    'dob',
    'mobile',
    'education',
    'address',
    'trade',
    'experience',
    'workType',
    'preferredArea',
    'aadhaar',
    'uan',
    'ilac',
    'bocw',
    'bank',
    'riceCard',
    'nominee',
    'familyMembers',
    'house',
    'healthCover',
];

const AVAILABILITY_DAYS = ['Weekdays', 'Saturday', 'Any day'];

const AVAILABILITY_SLOTS = ['Morning', 'Afternoon', 'Evening'];

const AVAILABILITY_MODES = ['Phone', 'Centre', 'Video'];

const COUNSELLING_CENTRES = [
    {
        key: 'ntr',
        name: 'Vijayawada (NTR)',
        district: 'NTR',
        location: {
            lat: 16.5062,
            lng: 80.648,
            address: 'ILAC Vijayawada, NTR district',
        },
    },
];

const MELA_MAPS_PREFERRED_LINK_ID = 'google_maps_directions';

const GRIEVANCE_CATEGORIES = [
    ['pay', 'Payment not received'],
    ['wage', 'Wage below the agreed rate'],
    ['site', 'Unsafe worksite'],
    ['rec', 'Registration problem'],
    ['staff', 'Staff conduct'],
    ['other', 'Something else'],
];

async function familyMembers(ctx: WorkerContext): Promise<Row[]> {
    const dependents = await loadWorkerRows(
        ctx.dataSource,
        'dependent',
        ctx.workerId,
    );
    const members: Row[] = [
        memberView({
            key: 'self',
            name: readText(ctx.worker, 'full_name'),
            rel: 'You',
            age: readId(ctx.worker, 'age') || Number(ctx.worker.age) || 0,
            gender: readText(ctx.worker, 'gender'),
            dob: isoDate(ctx.worker.date_of_birth),
            occupation: readText(ctx.worker, 'trade'),
            education: readText(ctx.worker, 'education'),
            aadhaar: maskAadhaar(
                ctx.worker.aadhaar_last4 || ctx.worker.aadhaar_number,
            ),
        }),
    ];

    dependents.forEach(function addDependent(row, index) {
        members.push(
            memberView({
                key: `d${String(index + 1)}`,
                name: readText(row, 'full_name'),
                rel: readText(row, 'relationship'),
                age: readId(row, 'age') || Number(row.age) || 0,
                gender: readText(row, 'gender') || genderFromRelation(readText(row, 'relationship')),
                dob: isoDate(row.date_of_birth) || dobFromAge(Number(row.age) || 0),
                occupation: readText(row, 'occupation'),
                education: readText(row, 'education'),
                aadhaar: maskAadhaar(row.aadhaar),
            }),
        );
    });

    return members;
}

function genderFromRelation(relationship: string): string {
    const text = relationship.toLowerCase();

    if (text.includes('wife') || text.includes('daughter') || text.includes('mother') || text.includes('sister')) {
        return 'Female';
    }

    if (text.includes('husband') || text.includes('son') || text.includes('father') || text.includes('brother')) {
        return 'Male';
    }

    return '';
}

function dobFromAge(age: number): string {
    if (age < 1) {
        return '';
    }

    const year = new Date().getFullYear() - age;
    return `${String(year)}-01-01`;
}

function memberView(args: {
    key: string;
    name: string;
    rel: string;
    age: number;
    gender: string;
    dob: string;
    occupation: string;
    education: string;
    aadhaar: string;
}): Row {
    return {
        k: args.key,
        name: args.name,
        first: firstName(args.name),
        ini: initials(args.name),
        col: '#c2185b',
        rel: args.rel,
        age: args.age,
        gender: args.gender,
        dob: args.dob,
        occupation: args.occupation,
        education: args.education,
        aadhaar: args.aadhaar,
        schemes: [],
    };
}

function schemeView(row: Row, askedIds: Set<string>, referredNames: Set<string>): Row {
    const name = readText(row, 'scheme_name') || readText(row, 'name');
    const owner = readText(row, 'scheme_owner') || readText(row, 'owner');
    const description = readText(row, 'description');
    const parsed = parseSchemeDescription(description);
    const key = ownerKey(owner);
    const id = String(readId(row, 'scheme_id') || row.id || '');

    return {
        id: Number(id) || id,
        name,
        owner,
        department: readText(row, 'department'),
        description,
        benefit: parsed.benefit,
        eligibility: parsed.eligibility,
        government_order: parsed.government_order,
        icon: schemeIcon(name),
        owner_key: key,
        owner_label: ownerLabel(key),
        owner_title: owner,
        apply_through: readText(row, 'department'),
        service_time: key === 'board' ? '21 working days' : '15 working days',
        documents_needed: 'Aadhaar, bank passbook, and BOCW card if registered',
        family_keys: ['self'],
        relief_claim: isReliefScheme(name),
        referrals_accepted: key !== 'lwb',
        mine: true,
        asked: askedIds.has(id) || askedIds.has(nameKey(name)),
        referred: referredNames.has(nameKey(name)),
        scheme_code: readText(row, 'scheme_code'),
    };
}

function referralWorkerId(row: Row): number {
    const value = row.worker_id;

    if (typeof value === 'number' || typeof value === 'string') {
        return readId(row, 'worker_id');
    }

    if (value && typeof value === 'object' && !Array.isArray(value)) {
        const nested = value as Row;
        const nestedId = readId(nested, 'worker_id');

        if (nestedId > 0) {
            return nestedId;
        }

        return readId(nested, 'id');
    }

    return 0;
}

function isOpenReferral(row: Row): boolean {
    return readText(row, 'clock_status') !== 'withdrawn';
}

async function workerReferralRows(ctx: WorkerContext): Promise<Row[]> {
    const filtered = await loadWorkerRows(
        ctx.dataSource,
        'referral',
        ctx.workerId,
    );

    if (filtered.length > 0) {
        return filtered.filter(isOpenReferral);
    }

    const rows = await loadOptionalRows(ctx.dataSource, 'referral');
    const matched: Row[] = [];

    for (const row of rows) {
        if (referralWorkerId(row) === ctx.workerId && isOpenReferral(row)) {
            matched.push(row);
        }
    }

    return matched;
}

async function askedSchemeIds(ctx: WorkerContext): Promise<Set<string>> {
    const rows = await loadWorkerRows(ctx.dataSource, 'referral_ask', ctx.workerId);
    const ids = new Set<string>();

    for (const row of rows) {
        ids.add(String(readId(row, 'scheme_id') || readText(row, 'scheme_id')));
        ids.add(nameKey(readText(row, 'scheme_name')));
    }

    return ids;
}

async function referredSchemeNames(ctx: WorkerContext): Promise<Set<string>> {
    const rows = await workerReferralRows(ctx);
    const names = new Set<string>();

    for (const row of rows) {
        const key = nameKey(readText(row, 'scheme_name'));

        if (key) {
            names.add(key);
        }
    }

    return names;
}

function catalogSchemeByName(
    catalog: Row[],
    schemeName: string,
): Row | undefined {
    const wanted = nameKey(schemeName);

    if (!wanted) {
        return undefined;
    }

    for (const row of catalog) {
        if (nameKey(readText(row, 'scheme_name')) === wanted) {
            return row;
        }
    }

    return undefined;
}

function appendSchemeView(args: {
    schemes: Row[];
    seen: Set<string>;
    row: Row;
    asked: Set<string>;
    referred: Set<string>;
}): void {
    const view = schemeView(args.row, args.asked, args.referred);
    const key = `${String(view.name)}|${String(view.owner)}`;

    if (args.seen.has(key)) {
        return;
    }

    args.seen.add(key);
    args.schemes.push(view);
}

async function schemeCatalogue(ctx: WorkerContext): Promise<Row[]> {
    const matched = await matchedSchemes(ctx);
    const asked = await askedSchemeIds(ctx);
    const referred = await referredSchemeNames(ctx);
    const referrals = await workerReferralRows(ctx);
    const catalog = await loadOptionalRows(ctx.dataSource, 'scheme');
    const seen = new Set<string>();
    const schemes: Row[] = [];

    for (const row of matched) {
        appendSchemeView({ schemes, seen, row, asked, referred });
    }

    for (const referral of referrals) {
        const schemeName = readText(referral, 'scheme_name');
        const catalogRow = catalogSchemeByName(catalog, schemeName);

        appendSchemeView({
            schemes,
            seen,
            row: catalogRow ?? { scheme_name: schemeName },
            asked,
            referred,
        });
    }

    return schemes;
}

function memberReferredSchemeKeys(args: {
    member: Row;
    workerName: string;
    referrals: Row[];
}): Set<string> {
    const keys = new Set<string>();
    const memberName = nameKey(readText(args.member, 'name'));
    const workerName = nameKey(args.workerName);
    const isSelf = args.member.k === 'self';

    for (const referral of args.referrals) {
        const scheme = nameKey(readText(referral, 'scheme_name'));
        const dependent = nameKey(readText(referral, 'dependent_name'));

        if (!scheme) {
            continue;
        }

        if (isSelf) {
            if (!dependent || dependent === workerName || dependent === 'you') {
                keys.add(scheme);
            }
            continue;
        }

        if (dependent === memberName) {
            keys.add(scheme);
        }
    }

    return keys;
}

function familySchemeLink(scheme: Row, referredKeys: Set<string>): Row {
    const referred = referredKeys.has(nameKey(String(scheme.name ?? '')));

    return {
        id: scheme.id,
        status: referred ? 'Referred' : 'Matched',
        tone: 'info',
        scheme: {
            ...scheme,
            referred,
        },
    };
}

function familyMemberSchemes(args: {
    catalogue: Row[];
    referredKeys: Set<string>;
}): Row[] {
    const picked: Row[] = [];
    const seen = new Set<string>();

    for (const scheme of args.catalogue.slice(0, 5)) {
        picked.push(familySchemeLink(scheme, args.referredKeys));
        seen.add(String(scheme.id));
    }

    for (const scheme of args.catalogue) {
        if (!args.referredKeys.has(nameKey(String(scheme.name ?? '')))) {
            continue;
        }

        if (seen.has(String(scheme.id))) {
            continue;
        }

        picked.push(familySchemeLink(scheme, args.referredKeys));
        seen.add(String(scheme.id));
    }

    return picked;
}

async function listRequests(ctx: WorkerContext): Promise<Row[]> {
    const consent = await consentState(ctx);
    const enrolment = await enrolmentForWorker(ctx);
    const referrals = await loadWorkerRows(ctx.dataSource, 'referral', ctx.workerId);
    const counselling = await loadWorkerRows(ctx.dataSource, 'counselling', ctx.workerId);
    const placements = await loadWorkerRows(ctx.dataSource, 'placement', ctx.workerId);
    const corrections = await loadWorkerRows(ctx.dataSource, 'profile_correction', ctx.workerId);
    const memberRequests = await loadWorkerRows(ctx.dataSource, 'family_member_request', ctx.workerId);
    const visits = await loadWorkerRows(ctx.dataSource, 'family_visit_request', ctx.workerId);
    const grievances = await loadWorkerRows(ctx.dataSource, 'grievance', ctx.workerId);
    const accidents = await loadWorkerRows(ctx.dataSource, 'accident_report', ctx.workerId);
    const asks = await loadWorkerRows(ctx.dataSource, 'referral_ask', ctx.workerId);
    const interests = await loadWorkerRows(ctx.dataSource, 'job_interest', ctx.workerId);
    const requests: Row[] = [];
    const prv = readText(ctx.worker, 'provisional_id');

    if (prv) {
        requests.push({
            id: prv,
            ic: 'badge',
            t: 'ILAC registration (provisional)',
            who: 'You',
            st: consent.regOk
                ? ['Approved by you', 'ok']
                : ['Waiting for your approval', 'warn'],
            act: !consent.regOk,
            appr: 'reg',
            grp: consent.regOk ? 'done' : 'act',
            upd: isoDateTime(ctx.worker.updated_at),
            tl: [
                ['done', 'Recorded by Field Staff', readText(ctx.worker, 'address'), isoDateTime(ctx.worker.created_at)],
                [
                    consent.regOk ? 'done' : 'cur',
                    'Approved by you with Aadhaar OTP',
                    consent.regOk ? 'Approved' : 'Waiting – link sent by SMS',
                    consent.approvedAt,
                ],
                [
                    consent.registrationVerified ? 'done' : '',
                    'Verified by Coordinator',
                    'Within 30 days',
                    null,
                ],
            ],
        });
    }

    if (enrolment) {
        const status = readText(enrolment, 'status');
        const registered = status.toLowerCase() === 'registered';
        requests.push({
            id: readText(enrolment, 'enrolment_code'),
            ic: 'how_to_reg',
            t: 'AP BOCW registration',
            who: 'You',
            st: registered ? ['Registered', 'ok'] : [status || 'In progress', 'info'],
            act: false,
            grp: registered ? 'done' : 'prog',
            upd: isoDateTime(enrolment.referred_at),
            progress: {
                step: registered ? 4 : 3,
                total: 4,
                label: registered ? 'Step 4 of 4' : 'Step 3 of 4',
                percent: registered ? 100 : 50,
            },
            documents: [
                { title: 'Aadhaar', subtitle: 'Verified', verified: true },
                { title: '90-day work certificate', subtitle: readText(enrolment, 'documents') || 'Verified', verified: true },
                { title: 'Bank passbook', subtitle: 'Verified', verified: true },
            ],
            registeredOn: registered ? isoDate(enrolment.referred_at) : null,
            district: readText(enrolment, 'district') || readText(ctx.worker, 'district'),
            eligibility: [
                { label: 'Age', value: '18 to 60 years' },
                { label: 'Work', value: '90 days of building work in the last 12 months' },
            ],
            tl: [
                ['done', 'Referred by Field Staff', readText(enrolment, 'staff_name'), isoDateTime(enrolment.referred_at)],
                ['done', 'Documents verified by District MIS team', readText(enrolment, 'documents'), isoDateTime(enrolment.referred_at)],
                [registered ? 'done' : 'cur', 'Registered on AP BOCW portal', readText(enrolment, 'district'), registered ? isoDateTime(enrolment.referred_at) : null],
                [registered ? 'done' : '', 'BOCW number sent to you', readText(enrolment, 'bocw_no'), null],
            ],
        });
    }

    for (const row of referrals) {
        const closed = readText(row, 'clock_status').includes('closed') || readText(row, 'decision') === 'approved';
        const scholarship = readText(row, 'scheme_name').toLowerCase().includes('scholarship');
        const receipt = readText(row, 'receipt_status') === 'confirmed';
        requests.push({
            id: readText(row, 'referral_code'),
            ic: scholarship ? 'school' : 'volunteer_activism',
            t: readText(row, 'scheme_name'),
            who: readText(row, 'dependent_name') || 'You',
            st: receipt
                ? ['Paid – receipt confirmed', 'ok']
                : closed
                  ? [readText(row, 'closure') || 'Closed', 'ok']
                  : ['In progress', 'info'],
            act: scholarship && closed && !receipt,
            grp: receipt || (closed && !scholarship) ? 'done' : 'prog',
            upd: isoDateTime(row.opened_at),
            scbDone: receipt,
            tl: [
                ['done', 'Referral opened by Field Staff', readText(row, 'district'), isoDateTime(row.opened_at)],
                [closed ? 'done' : 'cur', 'Department processing', readText(row, 'due_at'), isoDateTime(row.due_at)],
                [receipt ? 'done' : '', 'Paid by DBT', '', receipt ? nowText() : null],
            ],
        });
    }

    for (const row of counselling) {
        requests.push({
            id: readText(row, 'case_code') || `CNS-${String(readId(row, 'counselling_id'))}`,
            ic: 'psychology',
            t: 'Career counselling',
            who:
                readId(row, 'dependent_id') > 0
                    ? readText(row, 'parent_name') || 'Your family'
                    : 'You',
            st: [readText(row, 'status') || 'Scheduled', 'info'],
            act: false,
            grp: readText(row, 'status') === 'closed' ? 'done' : 'prog',
            go: 'counselling',
            upd: isoDateTime(row.updated_at || row.session_date),
            tl: [
                ['done', 'Counselling opened', readText(row, 'counsellor_name'), isoDateTime(row.session_date)],
            ],
        });
    }

    for (const row of placements) {
        if (readText(row, 'token')) {
            requests.push({
                id: readText(row, 'token'),
                ic: 'storefront',
                t: 'Job mela registration',
                who: 'You',
                st: ['Registered', 'ok'],
                act: false,
                grp: 'done',
                go: 'job-mela',
                upd: nowText(),
                tl: [['done', 'Registered for the job mela', readText(row, 'token'), nowText()]],
            });
        }

        if (readText(row, 'role') && readText(row, 'wage')) {
            const status = readText(row, 'status') || 'pending';
            requests.push({
                id: `PLC-${readText(row, 'token') || String(readId(row, 'placement_id'))}`,
                ic: 'work',
                t: `Job offer – ${readText(row, 'role')}`,
                who: 'You',
                st: [status, status === 'pending' ? 'warn' : 'ok'],
                act: status === 'pending' || status === 'placed' || status === 'offered',
                grp: status === 'pending' || status === 'offered' ? 'act' : 'prog',
                go: 'my-job',
                upd: nowText(),
                tl: [['cur', 'Offer recorded', readText(row, 'worksite'), nowText()]],
            });
        }
    }

    for (const row of corrections) {
        requests.push(caseRequest(row, 'correction_code', 'Profile correction', 'profile', 'badge'));
    }

    for (const row of memberRequests) {
        requests.push(caseRequest(row, 'request_code', 'Add family member', 'family', 'family_restroom'));
    }

    for (const row of visits) {
        requests.push(caseRequest(row, 'request_code', 'Request a visit', 'family', 'home'));
    }

    for (const row of grievances) {
        requests.push(caseRequest(row, 'grievance_code', `Grievance – ${readText(row, 'category')}`, 'grievance', 'report'));
    }

    for (const row of accidents) {
        requests.push(caseRequest(row, 'accident_code', 'Accident report', 'emergency', 'health_and_safety'));
    }

    for (const row of asks) {
        requests.push(caseRequest(row, 'ask_code', `Referral request – ${readText(row, 'scheme_name')}`, 'schemes', 'volunteer_activism'));
    }

    for (const row of interests) {
        requests.push(caseRequest(row, 'interest_code', `Job interest – ${readText(row, 'trade')}`, 'job', 'work'));
    }

    return requests;
}

function caseRequest(
    row: Row,
    codeKey: string,
    title: string,
    go: string,
    icon: string,
): Row {
    const status = readText(row, 'status') || 'Submitted';
    const done = /approved|resolved|applied|completed|confirmed/i.test(status);

    return {
        id: readText(row, codeKey),
        ic: icon,
        t: title,
        who: 'You',
        st: [status, done ? 'ok' : 'info'],
        act: false,
        grp: done ? 'done' : 'prog',
        go,
        upd: isoDateTime(row.created_at || row.updated_at),
        tl: [['cur', status, readText(row, 'note') || readText(row, 'detail'), isoDateTime(row.created_at)]],
    };
}

async function findRequest(ctx: WorkerContext, requestId: string): Promise<Row> {
    const requests = await listRequests(ctx);

    for (const row of requests) {
        if (String(row.id) === requestId) {
            return { ...row, scbDone: row.scbDone === true };
        }
    }

    throw new Error('Not found');
}

async function unreadCounts(ctx: WorkerContext): Promise<{ unread: number; updates: number }> {
    const messages = await loadWorkerRows(ctx.dataSource, 'worker_message', ctx.workerId);
    const updates = await loadWorkerRows(ctx.dataSource, 'worker_update', ctx.workerId);
    let unread = 0;
    let unseen = 0;

    for (const row of messages) {
        if (readText(row, 'read_status') !== 'read' && asBool(row.read) !== true) {
            unread += 1;
        }
    }

    for (const row of updates) {
        if (readText(row, 'seen_status') !== 'seen' && asBool(row.seen) !== true) {
            unseen += 1;
        }
    }

    return { unread, updates: unseen };
}

async function currentPlacement(ctx: WorkerContext): Promise<Row | undefined> {
    const rows = await loadWorkerRows(ctx.dataSource, 'placement', ctx.workerId);
    return rows[0];
}

function offerStatus(placement: Row | undefined): string | null {
    if (!placement || !readText(placement, 'wage') || !readText(placement, 'worksite')) {
        return null;
    }

    const status = readText(placement, 'offer_status') || readText(placement, 'status');

    if (status === 'declined' || status === 'left') {
        return 'declined';
    }

    if (status === 'accepted' || status === 'placed' || status === 'returned') {
        return 'accepted';
    }

    if (status === 'pending' || status === 'offered' || status === 'registered') {
        return status === 'registered' ? null : 'pending';
    }

    return 'accepted';
}

async function get_current_worker(args: { dataSource: unknown }): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const members = await familyMembers(ctx);
    const enrolment = await enrolmentForWorker(ctx);
    const consent = await consentState(ctx);
    const prefs = await privacyChoices(ctx);
    const worker = workerPublic(ctx, enrolment);
    worker.familyCount = members.length;
    const registered = worker.registered === true;

    return {
        worker,
        profile: profilePublic(ctx, members.length, enrolment),
        session: {
            signed: true,
            lang: prefs.lang,
            bocw: registered ? 'registered' : 'progress',
            regOk: consent.regOk === true,
            registrationVerified: consent.registrationVerified === true,
            prefs: { sms: prefs.sms, wa: prefs.wa, share: prefs.share },
            cnsWhen: '',
            ref: consent.ref,
            offer: offerStatus(await currentPlacement(ctx)),
        },
    };
}

async function update_current_worker(args: {
    dataSource: unknown;
    lang: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const lang = asText(args.lang);

    if (lang !== 'en' && lang !== 'te') {
        throw new Error('Choose English or Telugu.');
    }

    await updateRow(ctx.dataSource, 'worker', ctx.workerId, { lang });
    ctx.worker.lang = lang;
    const current = await get_current_worker({ dataSource: args.dataSource });
    return { session: current.session };
}

async function get_worker_home(args: { dataSource: unknown }): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const current = await get_current_worker({ dataSource: args.dataSource });
    const requests = await listRequests(ctx);
    const members = await familyMembers(ctx);
    const counts = await unreadCounts(ctx);
    const consent = await consentState(ctx);
    const placement = await currentPlacement(ctx);
    const pending = requests.filter(function isAct(row) {
        return row.grp === 'act';
    });
    const progress = requests.filter(function isProg(row) {
        return row.grp === 'prog';
    });
    const actions: Row[] = [];

    if (consent.regOk !== true) {
        actions.push({
            ic: 'badge',
            title: 'Approve your ILAC registration',
            subtitle: 'Link sent by SMS · Aadhaar OTP',
            to: 'approve',
            arg: 'reg',
        });
    }

    if ((consent.ref as Row).tv === 'wait' || (consent.ref as Row).nb === 'wait') {
        actions.push({
            ic: 'volunteer_activism',
            title: 'Approve 2 scheme referrals',
            subtitle: 'Thalliki Vandanam · NTR Bharosa Pension',
            to: 'approve',
            arg: 'ref',
        });
    }

    if (offerStatus(placement) === 'pending') {
        actions.push({
            ic: 'work',
            title: 'Answer your job offer',
            subtitle: `${readText(placement ?? {}, 'role')} · ${readText(placement ?? {}, 'worksite')}`,
            to: 'my-job',
        });
    }

    return {
        worker: current.worker,
        pendingCount: pending.length,
        progressCount: progress.length,
        sanctioned: '₹1,200',
        unreadMessages: counts.unread,
        regOk: consent.regOk === true,
        bocwRegistered: (current.session as Row).bocw === 'registered',
        melaRegistered: Boolean(placement && readText(placement, 'token')),
        actions,
        family: members
            .filter(function notSelf(row) {
                return row.k !== 'self';
            })
            .map(function homeMember(row) {
                return {
                    k: row.k,
                    first: row.first,
                    ini: row.ini,
                    col: row.col,
                    rel: row.rel,
                    subtitle: `${String(row.rel)} · household`,
                    approve: false,
                };
            }),
        services: [
            { to: 'schemes', ic: 'volunteer_activism', label: 'Welfare schemes' },
            { to: 'jobs', ic: 'work', label: 'Jobs for you' },
            { to: 'counselling', ic: 'psychology', label: 'Counselling' },
        ],
        comingUp: [
            {
                ic: 'psychology',
                title: 'Counselling',
                sub: 'ILAC Vijayawada',
                at: '2026-12-22T16:00:00+05:30',
                to: 'counselling',
            },
            {
                ic: 'storefront',
                title: 'Job mela',
                sub: 'Govt ITI ground Vijayawada',
                at: '2026-12-20T09:00:00+05:30',
                to: 'job-mela',
                right: placement ? 'Registered' : undefined,
            },
        ],
    };
}

async function get_worker_nav(args: { dataSource: unknown }): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const current = await get_current_worker({ dataSource: args.dataSource });
    const counts = await unreadCounts(ctx);
    const home = await get_worker_home({ dataSource: args.dataSource });
    const worker = current.worker as Row;

    return {
        groups: NAV_GROUPS,
        bottom: NAV_BOTTOM,
        unread: counts.unread,
        updatesBadge: counts.updates,
        pending: home.pendingCount,
        worker: {
            name: worker.name,
            ini: initials(String(worker.full ?? '')),
            trade: worker.trade,
        },
        signed: true,
        lang: (current.session as Row).lang,
        regOk: (current.session as Row).regOk,
    };
}

async function get_worker_consent(args: {
    dataSource: unknown;
    type: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const current = await get_current_worker({ dataSource: args.dataSource });
    const consent = await consentState(ctx);
    const type = asText(args.type) || 'reg';
    const members = await familyMembers(ctx);

    return {
        type,
        worker: current.worker,
        profile: current.profile,
        familyCount: members.length,
        registrationStatus: consent.regOk ? 'approved' : 'waiting',
        methods: [
            { id: 'aadhaar', label: 'Aadhaar OTP' },
            { id: 'eshram', label: 'e-Shram OTP' },
        ],
        aprId: consent.aprId,
        refPick: consent.refPick,
        ref: consent.ref,
        lastRef: consent.lastRef,
        consentReference: consent.consentReference,
        approvedAt: consent.approvedAt,
        confirmationChannel: consent.confirmationChannel,
        referrals: [
            {
                key: 'tv',
                scheme: 'Thalliki Vandanam',
                who: 'Family',
                benefit: '₹15,000 a year per child',
                id: 'REF-1190',
            },
            {
                key: 'nb',
                scheme: 'NTR Bharosa Pension',
                who: 'Family',
                benefit: '₹4,000 a month',
                id: 'REF-1194',
            },
        ],
    };
}

async function save_worker_consent(args: {
    dataSource: unknown;
    step: unknown;
    consent: unknown;
    method: unknown;
    otp: unknown;
    type: unknown;
    refpick: unknown;
    key: unknown;
    value: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const step = asText(args.step);
    const type = asText(args.type) || 'reg';

    if (step === 'consent') {
        const agreed = asBool(args.consent);

        if (agreed !== true) {
            throw new Error('Confirm consent before you continue.');
        }

        await saveConsentPatch(ctx, type, { consent_given: 'true' });
    } else if (step === 'method') {
        const method = asText(args.method);

        if (method !== 'aadhaar' && method !== 'eshram') {
            throw new Error('Choose Aadhaar or e-Shram.');
        }

        await saveConsentPatch(ctx, type, { method });
    } else if (step === 'refpick') {
        const consent = await consentState(ctx);
        const picks = { ...((consent.refPick as Row) ?? { tv: true, nb: true }) };
        const packed = asText(args.refpick);

        if (packed.includes(':')) {
            const [key, value] = packed.split(':');
            picks[key] = value === 'true';
        } else if (asText(args.key)) {
            picks[asText(args.key)] = asBool(args.value) !== false;
        }

        await saveConsentPatch(ctx, 'ref', { ref_pick: JSON.stringify(picks) });
    } else if (step === 'verify') {
        if (asText(args.otp) !== CONSENT_OTP) {
            throw new Error('Invalid OTP.');
        }

        const prefs = await privacyChoices(ctx);

        if (type === 'ref' && prefs.share !== true) {
            throw new Error(
                'Sharing your details for referrals is turned off in Privacy & consent.',
            );
        }

        await saveConsentPatch(ctx, type, {
            status: 'approved',
            method: asText(args.method) || 'aadhaar',
            approved_at: nowText(),
            reference: type === 'ref' ? 'ESG-88231' : 'ESG-88213',
            channel: prefs.sms ? 'sms' : 'wa',
        });
    } else {
        throw new Error('Unknown approval step.');
    }

    return get_worker_consent({ dataSource: args.dataSource, type });
}

async function list_worker_requests(args: {
    dataSource: unknown;
    tab: unknown;
    page: unknown;
    limit: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const all = await listRequests(ctx);
    const tab = asText(args.tab) || 'all';
    const filtered =
        tab === 'all' ? all : all.filter(function matchTab(row) {
            return row.grp === tab;
        });
    const paged = pageSlice(filtered, args.page, args.limit);

    return {
        requests: paged.items,
        counts: {
            act: all.filter(function isAct(row) { return row.grp === 'act'; }).length,
            prog: all.filter(function isProg(row) { return row.grp === 'prog'; }).length,
            done: all.filter(function isDone(row) { return row.grp === 'done'; }).length,
            all: all.length,
        },
        pagination: paged.pagination,
    };
}

async function get_worker_request(args: {
    dataSource: unknown;
    request_id: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    return findRequest(ctx, asText(args.request_id));
}

async function confirm_worker_request(args: {
    dataSource: unknown;
    request_id: unknown;
    action: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const requestId = asText(args.request_id);

    if (asText(args.action) !== 'confirm-receipt') {
        throw new Error('Unknown request action.');
    }

    const referrals = await loadWorkerRows(ctx.dataSource, 'referral', ctx.workerId);

    for (const row of referrals) {
        if (readText(row, 'referral_code') === requestId) {
            await updateRow(
                ctx.dataSource,
                'referral',
                readId(row, 'referral_id'),
                { receipt_status: 'confirmed' },
            );
            return findRequest(ctx, requestId);
        }
    }

    throw new Error('Not found');
}

async function list_worker_schemes(args: {
    dataSource: unknown;
    owner: unknown;
    q: unknown;
    mine: unknown;
    page: unknown;
    limit: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const schemes = await schemeCatalogue(ctx);
    const owner = asText(args.owner).toLowerCase();
    const query = asText(args.q).toLowerCase();
    const mine = asBool(args.mine);
    const filtered = schemes.filter(function matchScheme(row) {
        if (owner && row.owner_key !== owner && String(row.owner).toLowerCase() !== owner) {
            return false;
        }

        if (query && !`${String(row.name)} ${String(row.description)}`.toLowerCase().includes(query)) {
            return false;
        }

        if (mine === true && row.mine !== true) {
            return false;
        }

        return true;
    });
    const paged = pageSlice(filtered, args.page, args.limit);

    return {
        schemes: paged.items,
        matchedCount: schemes.length,
        pagination: paged.pagination,
    };
}

async function get_worker_scheme(args: {
    dataSource: unknown;
    scheme_id: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const schemes = await schemeCatalogue(ctx);
    const members = await familyMembers(ctx);
    const schemeId = asText(args.scheme_id);

    for (const row of schemes) {
        if (String(row.id) === schemeId || String(row.scheme_code) === schemeId) {
            return {
                ...row,
                family: members.map(function familyStatus(member) {
                    return {
                        k: member.k,
                        name: member.name,
                        ini: member.ini,
                        col: member.col,
                        rel: member.rel,
                        status: 'Matched',
                        tone: 'info',
                    };
                }),
            };
        }
    }

    throw new Error('Not found');
}

async function ask_worker_scheme(args: {
    dataSource: unknown;
    scheme_id: unknown;
    note: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const scheme = await get_worker_scheme({
        dataSource: args.dataSource,
        scheme_id: args.scheme_id,
    });

    if (scheme.referrals_accepted === false) {
        throw new Error('Referrals are not accepted for this scheme.');
    }

    await createRow(ctx.dataSource, 'referral_ask', {
        worker_id: ctx.workerId,
        scheme_id: String(scheme.id),
        scheme_name: scheme.name,
        ask_code: `ASK-${String(scheme.id)}`,
        note: asText(args.note),
        status: 'Asked Field Staff',
    });

    return { ok: true, scheme };
}

async function list_worker_family(args: {
    dataSource: unknown;
    page: unknown;
    limit: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const members = await familyMembers(ctx);
    const paged = pageSlice(members, args.page, args.limit);

    return { members: paged.items, pagination: paged.pagination };
}

async function get_worker_family_member(args: {
    dataSource: unknown;
    member_key: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const key = asText(args.member_key);
    const members = await familyMembers(ctx);
    const schemes = await schemeCatalogue(ctx);
    const referrals = await workerReferralRows(ctx);

    for (const member of members) {
        if (member.k === key || member.k === `d${key}`) {
            return {
                ...member,
                schemes: familyMemberSchemes({
                    catalogue: schemes,
                    referredKeys: memberReferredSchemeKeys({
                        member,
                        workerName: readText(ctx.worker, 'full_name'),
                        referrals,
                    }),
                }),
            };
        }
    }

    throw new Error('Not found');
}

async function list_worker_family_requests(args: {
    dataSource: unknown;
    page: unknown;
    limit: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const memberRequests = (await loadWorkerRows(ctx.dataSource, 'family_member_request', ctx.workerId)).map(memberRequestView);
    const visitRequests = (await loadWorkerRows(ctx.dataSource, 'family_visit_request', ctx.workerId)).map(visitRequestView);
    const members = pageSlice(memberRequests, args.page, args.limit);
    const visits = pageSlice(visitRequests, args.page, args.limit);

    return {
        memberRequests: members.items,
        visitRequests: visits.items,
        pagination: {
            memberRequests: members.pagination,
            visitRequests: visits.pagination,
        },
    };
}

function memberRequestView(row: Row): Row {
    return {
        id: readText(row, 'request_code'),
        name: readText(row, 'name'),
        relationship: readText(row, 'relationship'),
        gender: readText(row, 'gender'),
        dob: isoDate(row.dob),
        occupation: readText(row, 'occupation'),
        education: readText(row, 'education'),
        aadhaar: maskAadhaar(row.aadhaar),
        note: readText(row, 'note'),
        status: readText(row, 'status') || 'Submitted',
        status_tone: 'info',
        created_at: isoDateTime(row.created_at),
        assigned_to: `Field Staff ${FIELD_STAFF.name}`,
    };
}

function visitRequestView(row: Row): Row {
    return {
        id: readText(row, 'request_code'),
        note: readText(row, 'note'),
        message: readText(row, 'note') || 'Visit requested',
        status: readText(row, 'status') || 'Visit requested',
        created_at: isoDateTime(row.created_at),
        assigned_to: `Field Staff ${FIELD_STAFF.name}`,
    };
}

async function save_worker_family_request(args: {
    dataSource: unknown;
    kind: unknown;
    name: unknown;
    relationship: unknown;
    gender: unknown;
    dob: unknown;
    occupation: unknown;
    education: unknown;
    aadhaar: unknown;
    note: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const kind = asText(args.kind) || 'member';

    if (kind === 'visit') {
        const created = await createRow(ctx.dataSource, 'family_visit_request', {
            worker_id: ctx.workerId,
            request_code: `VIS-NTR-${String(Date.now()).slice(-4)}`,
            note: asText(args.note),
            status: 'Visit requested',
        });
        const listed = await list_worker_family_requests({
            dataSource: args.dataSource,
            page: 1,
            limit: 50,
        });
        return { visit: visitRequestView(created), ...listed };
    }

    if (!asText(args.name) || !asText(args.relationship) || !asText(args.gender) || !asText(args.dob)) {
        throw new Error('Enter the name, relationship, gender, and date of birth.');
    }

    const created = await createRow(ctx.dataSource, 'family_member_request', {
        worker_id: ctx.workerId,
        request_code: `FMR-NTR-${String(Date.now()).slice(-4)}`,
        name: asText(args.name),
        relationship: asText(args.relationship),
        gender: asText(args.gender),
        dob: asText(args.dob),
        occupation: asText(args.occupation),
        education: asText(args.education),
        aadhaar: asText(args.aadhaar),
        note: asText(args.note),
        status: 'Submitted',
    });
    const listed = await list_worker_family_requests({
        dataSource: args.dataSource,
        page: 1,
        limit: 50,
    });

    return { memberRequest: memberRequestView(created), ...listed };
}

async function get_worker_corrections(args: {
    dataSource: unknown;
    page: unknown;
    limit: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const current = await get_current_worker({ dataSource: args.dataSource });
    const corrections = (await loadWorkerRows(ctx.dataSource, 'profile_correction', ctx.workerId)).map(correctionView);
    const paged = pageSlice(corrections, args.page, args.limit);

    return {
        profile: current.profile,
        fields: CORRECTION_FIELDS,
        corrections: paged.items,
        pagination: paged.pagination,
    };
}

function correctionView(row: Row): Row {
    let changes: unknown[] = [];

    try {
        changes = JSON.parse(readText(row, 'changes_json') || '[]') as unknown[];
    } catch {
        changes = [
            {
                field: readText(row, 'field'),
                previous_value: readText(row, 'previous_value'),
                value: readText(row, 'value'),
            },
        ];
    }

    return {
        id: readText(row, 'correction_code'),
        status: readText(row, 'status') || 'Submitted',
        status_tone: 'info',
        created_at: isoDateTime(row.created_at),
        assigned_to: `Field Staff ${FIELD_STAFF.name}`,
        reason: readText(row, 'reason'),
        changes,
    };
}

async function save_worker_correction(args: {
    dataSource: unknown;
    changes: unknown;
    reason: unknown;
    field: unknown;
    value: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const current = await get_current_worker({ dataSource: args.dataSource });
    const profile = current.profile as Row;
    const incoming = asList(args.changes);
    const changes: Row[] = [];

    if (incoming.length === 0 && asText(args.field)) {
        incoming.push({ field: asText(args.field), value: asText(args.value) });
    }

    for (const item of incoming) {
        const row = (item ?? {}) as Row;
        const field = asText(row.field);
        const value = asText(row.value).trim();
        const previous = asText(profile[field]);

        if (!field || value === previous) {
            continue;
        }

        changes.push({ field, previous_value: previous, value });
    }

    if (changes.length === 0) {
        throw new Error('Change at least one detail before you submit.');
    }

    await createRow(ctx.dataSource, 'profile_correction', {
        worker_id: ctx.workerId,
        correction_code: `COR-NTR-${String(Date.now()).slice(-4)}`,
        reason: asText(args.reason),
        changes_json: JSON.stringify(changes),
        field: String(changes[0]?.field ?? ''),
        value: String(changes[0]?.value ?? ''),
        previous_value: String(changes[0]?.previous_value ?? ''),
        status: 'Submitted',
    });

    return get_worker_corrections({
        dataSource: args.dataSource,
        page: 1,
        limit: 50,
    });
}

async function get_worker_availability(args: { dataSource: unknown }): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const rows = await loadWorkerRows(ctx.dataSource, 'worker_availability', ctx.workerId);
    const row = rows[0];

    return {
        choices: {
            days: AVAILABILITY_DAYS,
            slots: AVAILABILITY_SLOTS,
            modes: AVAILABILITY_MODES,
        },
        availability: row
            ? {
                  worker_availability_id: readId(row, 'worker_availability_id'),
                  worker_id: ctx.workerId,
                  days: readText(row, 'days'),
                  slots: readText(row, 'slots'),
                  mode: readText(row, 'mode'),
                  updated_at: isoDateTime(row.updated_at),
              }
            : null,
    };
}

async function save_worker_availability(args: {
    dataSource: unknown;
    days: unknown;
    slots: unknown;
    mode: unknown;
    note: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const days = asText(args.days);
    const slots = asText(args.slots);
    const mode = asText(args.mode);

    if (!AVAILABILITY_DAYS.includes(days)) {
        throw new Error('days must be Weekdays, Saturday, or Any day');
    }

    if (!AVAILABILITY_SLOTS.includes(slots)) {
        throw new Error('slots must be Morning, Afternoon, or Evening');
    }

    if (!AVAILABILITY_MODES.includes(mode)) {
        throw new Error('mode must be Phone, Centre, or Video');
    }

    const rows = await loadWorkerRows(ctx.dataSource, 'worker_availability', ctx.workerId);
    const payload = {
        worker_id: ctx.workerId,
        days,
        slots,
        mode,
        note: asText(args.note),
    };

    if (rows[0]) {
        await updateRow(
            ctx.dataSource,
            'worker_availability',
            readId(rows[0], 'worker_availability_id'),
            payload,
        );
    } else {
        await createRow(ctx.dataSource, 'worker_availability', payload);
    }

    return get_worker_availability({ dataSource: args.dataSource });
}

async function get_worker_counselling(args: { dataSource: unknown }): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const rows = await loadWorkerRows(ctx.dataSource, 'counselling', ctx.workerId);
    const changes = await loadWorkerRows(ctx.dataSource, 'counselling_change', ctx.workerId);
    const availability = await get_worker_availability({ dataSource: args.dataSource });
    const currentRow = rows.find(function openCase(row) {
        return readText(row, 'status') !== 'closed';
    }) ?? rows[0];
    const pending = changes.find(function openChange(row) {
        return readText(row, 'status') !== 'confirmed' && readText(row, 'status') !== 'withdrawn';
    });

    return {
        current: currentRow
            ? {
                  counselling_code: readText(currentRow, 'case_code'),
                  counsellor_name: readText(currentRow, 'counsellor_name'),
                  dependent_name:
                      readId(currentRow, 'dependent_id') > 0
                          ? readText(currentRow, 'parent_name')
                          : readText(ctx.worker, 'full_name'),
                  parent: readText(currentRow, 'parent_name'),
                  mode: readText(currentRow, 'session_mode') || 'ilac',
                  mode_label: readText(currentRow, 'session_mode') === 'online' ? 'Online' : 'Offline',
                  centre: 'ntr',
                  centre_label: 'Vijayawada (NTR)',
                  scheduled_at: isoDateTime(
                      `${readText(currentRow, 'session_date')}T${readText(currentRow, 'session_time') || '16:00:00'}`,
                  ),
                  location: COUNSELLING_CENTRES[0].location,
                  map_url: 'https://maps.google.com/?q=ILAC+Vijayawada',
              }
            : null,
        pending_change: pending
            ? {
                  type: readText(pending, 'change_type'),
                  mode: readText(pending, 'mode'),
                  centre: readText(pending, 'centre'),
                  when: readText(pending, 'when_at'),
                  reason: readText(pending, 'reason'),
                  message: readText(pending, 'message'),
                  status: readText(pending, 'status'),
                  label: 'Waiting for the counsellor',
              }
            : null,
        sessions: rows.map(function sessionView(row) {
            return {
                counselling_code: readText(row, 'case_code'),
                title: 'Career counselling',
                scheduled_at: isoDateTime(row.session_date),
                mode: readText(row, 'session_mode') || 'ilac',
                mode_label: 'Offline',
                where: 'Vijayawada (NTR)',
                counsellor_name: readText(row, 'counsellor_name'),
                status: readText(row, 'status'),
                resolution: readText(row, 'outcome')
                    ? {
                          outcome: readText(row, 'outcome'),
                          discussed: readText(row, 'notes'),
                          recommendation: readText(row, 'chosen_path'),
                          next_steps: [readText(row, 'follow_up')].filter(Boolean),
                          recorded_at: isoDateTime(row.updated_at),
                      }
                    : null,
            };
        }),
        changes,
        slots: [
            '2026-12-22T16:00:00+05:30',
            '2026-12-23T10:00:00+05:30',
            '2026-12-24T11:00:00+05:30',
        ],
        centres: COUNSELLING_CENTRES,
        availability: availability.availability,
    };
}

async function save_worker_counselling(args: {
    dataSource: unknown;
    action: unknown;
    type: unknown;
    mode: unknown;
    centre: unknown;
    when: unknown;
    reason: unknown;
    message: unknown;
    note: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const action = asText(args.action);

    await createRow(ctx.dataSource, 'counselling_change', {
        worker_id: ctx.workerId,
        action,
        change_type: asText(args.type),
        mode: asText(args.mode),
        centre: asText(args.centre),
        when_at: asText(args.when),
        reason: asText(args.reason),
        message: asText(args.message) || asText(args.note),
        status: action === 'withdraw' ? 'withdrawn' : 'pending',
    });

    return get_worker_counselling({ dataSource: args.dataSource });
}

async function list_worker_jobs(args: {
    dataSource: unknown;
    page: unknown;
    limit: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const demands = await loadOptionalRows(ctx.dataSource, 'employer_demand');
    const interests = await loadWorkerRows(ctx.dataSource, 'job_interest', ctx.workerId);
    const interested = new Set(interests.map(function idOf(row) {
        return String(readId(row, 'job_id') || readText(row, 'job_id'));
    }));
    const jobs = demands.map(function jobView(row) {
        const id = readId(row, 'employer_demand_id');
        return {
            id,
            code: readText(row, 'demand_code'),
            trade: readText(row, 'trade'),
            employer: readText(row, 'employer'),
            worksite: readText(row, 'worksite'),
            district: readText(row, 'district'),
            wage: Number(String(readText(row, 'wage')).split('-')[0]) || 700,
            duration: '6 months',
            join_date: '2026-12-28',
            stay: 'Shared rooms at the camp',
            food: 'Canteen meals',
            travel: 'Pickup from Vijayawada',
            benefits: ['PF & ESI from day 1'],
            source: 'ILAC',
            apply_url: null,
            employer_verified: true,
            interested: interested.has(String(id)),
        };
    });
    const paged = pageSlice(jobs, args.page, args.limit);

    return {
        jobs: paged.items,
        eshram: {
            trade: readText(ctx.worker, 'trade'),
            uan: '1018 4471 2290',
            linked: true,
            label: 'e-Shram linked',
            detail: 'UAN is on your profile',
        },
        pagination: paged.pagination,
    };
}

async function get_worker_job(args: {
    dataSource: unknown;
    job_id: unknown;
}): Promise<Row> {
    const listed = await list_worker_jobs({
        dataSource: args.dataSource,
        page: 1,
        limit: 100,
    });
    const jobId = asText(args.job_id);

    for (const job of listed.jobs as Row[]) {
        if (String(job.id) === jobId || String(job.code) === jobId) {
            return job;
        }
    }

    throw new Error('Not found');
}

async function mark_worker_job_interest(args: {
    dataSource: unknown;
    job_id: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const job = await get_worker_job({
        dataSource: args.dataSource,
        job_id: args.job_id,
    });

    await createRow(ctx.dataSource, 'job_interest', {
        worker_id: ctx.workerId,
        job_id: String(job.id),
        trade: job.trade,
        interest_code: `INT-${String(job.id)}`,
        status: 'Interested',
    });

    return { ...job, interested: true };
}

async function get_worker_job_mela(args: { dataSource: unknown }): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const melas = await loadOptionalRows(ctx.dataSource, 'job_mela');
    const demands = await loadOptionalRows(ctx.dataSource, 'employer_demand');
    const placement = await currentPlacement(ctx);
    const mela = melas[0] ?? {};
    const employers = demands.map(function employerView(row) {
        return { name: readText(row, 'employer'), roles: [readText(row, 'trade')] };
    });
    const location = melaLocation(mela);
    const maps = melaMaps(location);
    const token = placement ? readText(placement, 'token') : '';
    const registered = Boolean(token);

    return {
        mela: {
            name: readText(mela, 'name'),
            place: readText(mela, 'place'),
            venue: location.venue,
            mela_date: isoDate(mela.mela_date) || readText(mela, 'mela_date'),
            starts_at: '2026-12-20T09:00:00+05:30',
            ends_at: '2026-12-20T17:00:00+05:30',
            employers,
            employer_count: Number(mela.employer_count) || employers.length,
            job_count: demands.length,
            free: true,
            location,
            maps,
            location_qr: melaLocationQr({ location, maps }),
        },
        placement: registered ? { token, table: 'A1' } : null,
        registered,
        entry_qr: registered ? melaEntryQr(token) : null,
    };
}

function melaLocation(mela: Row): {
    venue: string;
    address: string;
    district: string;
    lat: number | null;
    lng: number | null;
} {
    const venue = readText(mela, 'place');
    const address = readText(mela, 'address') || venue;
    const lat = readCoord(mela, 'lat');
    const lng = readCoord(mela, 'lng');

    return {
        venue,
        address,
        district: readText(mela, 'district'),
        lat,
        lng,
    };
}

function readCoord(row: Row, key: string): number | null {
    const raw = row[key];

    if (raw === null || raw === undefined || raw === '') {
        return null;
    }

    const parsed = typeof raw === 'number' ? raw : Number(raw);

    if (!Number.isFinite(parsed)) {
        return null;
    }

    return parsed;
}

function mapsDestination(location: {
    address: string;
    lat: number | null;
    lng: number | null;
}): string {
    if (location.lat !== null && location.lng !== null) {
        return `${String(location.lat)},${String(location.lng)}`;
    }

    return encodeURIComponent(location.address);
}

function melaMaps(location: {
    venue: string;
    address: string;
    lat: number | null;
    lng: number | null;
}): Row {
    const destination = mapsDestination(location);
    const venueQuery = encodeURIComponent(location.venue || location.address);

    return {
        preferred_link_id: MELA_MAPS_PREFERRED_LINK_ID,
        links: [
            {
                order: 1,
                id: 'google_maps_directions',
                label: 'Google Maps',
                url: `https://www.google.com/maps/dir/?api=1&destination=${destination}`,
                use: 'qr_and_directions',
            },
            {
                order: 2,
                id: 'google_maps_place',
                label: 'Google Maps pin',
                url: `https://www.google.com/maps/search/?api=1&query=${destination}`,
                use: 'directions_fallback',
            },
            {
                order: 3,
                id: 'apple_maps',
                label: 'Apple Maps',
                url: `https://maps.apple.com/?daddr=${destination}&q=${venueQuery}`,
                use: 'ios_directions_fallback',
            },
        ],
    };
}

function melaLocationQr(args: {
    location: { venue: string };
    maps: Row;
}): Row {
    const links = Array.isArray(args.maps.links) ? args.maps.links : [];
    const preferred = links.find(function preferredLink(link) {
        return isRow(link) && readText(link, 'id') === MELA_MAPS_PREFERRED_LINK_ID;
    });
    const payload = isRow(preferred) ? readText(preferred, 'url') : '';
    const venue = args.location.venue;

    return {
        kind: 'maps',
        payload,
        preferred_link_id: MELA_MAPS_PREFERRED_LINK_ID,
        scan_opens: venue
            ? `Google Maps directions to ${venue}`
            : 'Google Maps directions to the job mela',
    };
}

function melaEntryQr(token: string): Row {
    return {
        kind: 'token',
        payload: token,
        scan_opens: `Gate check for token ${token}`,
    };
}

async function register_worker_job_mela(args: {
    dataSource: unknown;
    preferred_employers: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const existing = await currentPlacement(ctx);

    if (!existing) {
        await createRow(ctx.dataSource, 'placement', {
            worker_id: ctx.workerId,
            job_mela_id: 1,
            token: 'MELA-101',
            preferred_employers: asText(args.preferred_employers),
            status: 'registered',
            district: readText(ctx.worker, 'district'),
        });
    }

    return get_worker_job_mela({ dataSource: args.dataSource });
}

async function get_worker_offers(args: { dataSource: unknown }): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const placement = await currentPlacement(ctx);
    const status = offerStatus(placement);

    if (!placement || status === null) {
        return { offer: null, status: null };
    }

    return {
        status,
        offer: {
            placement_code: `PLC-${readText(placement, 'token') || 'VJA-0147'}`,
            role: readText(placement, 'role'),
            employer: readText(placement, 'preferred_employers') || 'Sai Constructions',
            wage: readText(placement, 'wage'),
            worksite: readText(placement, 'worksite'),
            contract: '6 months',
            stay_food: 'Stay and meals at the camp',
            pf_esi: 'PF & ESI from day 1',
            trip_code: readText(placement, 'trip_code'),
            departs_at: '2026-12-28T07:00:00+05:30',
            departs_from: 'Vijayawada bus stand',
            escort: FIELD_STAFF.name,
            site_in_charge: 'Site office · 98490 22117',
            facilities: 'Drinking water and first aid',
            creche: 'Not available',
            join_date: '2026-12-28',
            seat_booked: asBool(placement.seat_booked) === true,
            decline_reason: readText(placement, 'decline_reason') || null,
            training: readText(placement, 'training')
                ? { name: readText(placement, 'training'), detail: 'Safety briefing', seat: 'confirmed' }
                : null,
            next_steps: [
                ['done', 'Offer recorded', readText(placement, 'worksite'), nowText()],
                [status === 'accepted' ? 'done' : 'cur', 'Your answer', status, nowText()],
            ],
            training_conflict: null,
            training_request_id: null,
        },
    };
}

async function save_worker_offer(args: {
    dataSource: unknown;
    action: unknown;
    reason: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const placement = await currentPlacement(ctx);
    const action = asText(args.action);

    if (!placement) {
        throw new Error('Not found');
    }

    if (action === 'decline') {
        const reason = asText(args.reason);

        if (reason && !['wage', 'far', 'other', 'fam'].includes(reason)) {
            throw new Error('Choose a decline reason.');
        }

        await updateRow(ctx.dataSource, 'placement', readId(placement, 'placement_id'), {
            offer_status: 'declined',
            decline_reason: reason,
        });
    } else if (action === 'accept') {
        await updateRow(ctx.dataSource, 'placement', readId(placement, 'placement_id'), {
            offer_status: 'accepted',
        });
    } else if (action === 'seat') {
        await updateRow(ctx.dataSource, 'placement', readId(placement, 'placement_id'), {
            seat_booked: 'true',
        });
    } else {
        throw new Error('Unknown offer action.');
    }

    return get_worker_offers({ dataSource: args.dataSource });
}

async function list_worker_documents(args: {
    dataSource: unknown;
    page: unknown;
    limit: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const docs = (await loadWorkerRows(ctx.dataSource, 'worker_document', ctx.workerId)).map(function documentView(row) {
        return documentPayload(ctx, row);
    });
    const paged = pageSlice(docs, args.page, args.limit);
    return { documents: paged.items, pagination: paged.pagination };
}

function documentPayload(ctx: WorkerContext, row: Row): Row {
    const fileName = readText(row, 'file_name');
    const lower = fileName.toLowerCase();

    return {
        id: readText(row, 'document_code') || String(readId(row, 'worker_document_id')),
        worker_document_id: readId(row, 'worker_document_id'),
        document_code: readText(row, 'document_code'),
        title: readText(row, 'title'),
        body: readText(row, 'body'),
        file_name: fileName,
        fileName,
        status: readText(row, 'status'),
        reference: readText(row, 'body'),
        file_type: lower.endsWith('.pdf') ? 'pdf' : lower.endsWith('.doc') ? 'doc' : 'image',
        icon: 'folder_open',
        holder_name: readText(ctx.worker, 'full_name'),
        issuer: 'Digital ILAC',
        issued_on: isoDate(row.created_at) || isoDate(nowText()),
        issued_by: 'District ILAC',
        related_record_id: readText(row, 'related_record_id'),
        related_record: readText(row, 'related_record'),
        sample: false,
    };
}

async function get_worker_document(args: {
    dataSource: unknown;
    document_id: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const docs = await loadWorkerRows(ctx.dataSource, 'worker_document', ctx.workerId);
    const documentId = asText(args.document_id);

    for (const row of docs) {
        if (
            readText(row, 'document_code') === documentId ||
            String(readId(row, 'worker_document_id')) === documentId
        ) {
            return documentPayload(ctx, row);
        }
    }

    throw new Error('Not found');
}

async function download_worker_document(args: {
    dataSource: unknown;
    document_id: unknown;
}): Promise<Row> {
    const document = await get_worker_document(args);

    return {
        document,
        download: {
            fileName: document.file_name,
            body: document.body || document.title,
        },
    };
}

async function get_worker_training(args: { dataSource: unknown }): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const qualifications = await loadOptionalRows(ctx.dataSource, 'qualification');
    const roles = await loadOptionalRows(ctx.dataSource, 'job_role');

    return {
        qualifications,
        roles,
        sections: [
            {
                title: 'For you',
                items: [
                    {
                        icon: 'construction',
                        title: 'Safety & Skill Up-gradation Training (15 days)',
                        subtitle: 'APBOCWWB · ₹300 stipend · seat confirmed',
                        link: { to: 'request', arg: 'REF-1182' },
                        badge: { label: 'Confirmed', tone: 'ok' },
                    },
                ],
            },
            {
                title: 'For your family',
                items: [
                    {
                        icon: 'school',
                        title: 'Vocational Training to Dependents',
                        subtitle: 'APBOCWWB · placement-linked',
                        link: { to: 'scheme', arg: '9' },
                    },
                ],
            },
            {
                title: 'Qualifications and roles',
                items: [
                    ...qualifications.map(function qualificationItem(row) {
                        return {
                            icon: 'school',
                            title: readText(row, 'name'),
                            subtitle: `NSQF ${readText(row, 'nsqf_level')}`,
                        };
                    }),
                    ...roles.map(function roleItem(row) {
                        return {
                            icon: 'work',
                            title: readText(row, 'job_role_name'),
                            subtitle: readText(row, 'description'),
                        };
                    }),
                ],
            },
        ],
    };
}

async function list_worker_messages(args: {
    dataSource: unknown;
    channel: unknown;
    page: unknown;
    limit: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const channel = asText(args.channel);
    const messages = (await loadWorkerRows(ctx.dataSource, 'worker_message', ctx.workerId))
        .filter(function matchChannel(row) {
            return !channel || readText(row, 'channel') === channel;
        })
        .map(messageView);
    const paged = pageSlice(messages, args.page, args.limit);
    const counts = await unreadCounts(ctx);

    return {
        messages: paged.items,
        unread: counts.unread,
        pagination: paged.pagination,
    };
}

function messageView(row: Row): Row {
    return {
        id: readText(row, 'message_code') || String(readId(row, 'worker_message_id')),
        worker_message_id: readId(row, 'worker_message_id'),
        message_code: readText(row, 'message_code'),
        channel: readText(row, 'channel'),
        title: readText(row, 'title'),
        body: readText(row, 'body'),
        sender: readText(row, 'channel') === 'wa' ? 'ILAC WhatsApp' : 'AP-ILACD',
        sent_at: isoDateTime(row.created_at),
        read: readText(row, 'read_status') === 'read' || asBool(row.read) === true,
        read_status: readText(row, 'read_status'),
        link: readText(row, 'link') || null,
        link_target: readText(row, 'link_target') || null,
        body_te: readText(row, 'body_te') || null,
        quick_actions: asList(row.quick_actions),
    };
}

async function get_worker_message(args: {
    dataSource: unknown;
    message_id: unknown;
}): Promise<Row> {
    return mark_worker_message(args);
}

async function mark_worker_message(args: {
    dataSource: unknown;
    message_id: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const messages = await loadWorkerRows(ctx.dataSource, 'worker_message', ctx.workerId);
    const messageId = asText(args.message_id);

    for (const row of messages) {
        if (
            readText(row, 'message_code') === messageId ||
            String(readId(row, 'worker_message_id')) === messageId
        ) {
            await updateRow(
                ctx.dataSource,
                'worker_message',
                readId(row, 'worker_message_id'),
                { read_status: 'read' },
            );
            return messageView({ ...row, read_status: 'read' });
        }
    }

    throw new Error('Not found');
}

async function list_worker_updates(args: {
    dataSource: unknown;
    page: unknown;
    limit: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const updates = (await loadWorkerRows(ctx.dataSource, 'worker_update', ctx.workerId)).map(function updateView(row) {
        return {
            id: readText(row, 'update_code'),
            update_code: readText(row, 'update_code'),
            title: readText(row, 'title'),
            body: readText(row, 'body'),
            seen_status: readText(row, 'seen_status'),
            icon: readText(row, 'title').toLowerCase().includes('mela') ? 'storefront' : 'notifications',
            destination: readText(row, 'destination') || (readText(row, 'title').toLowerCase().includes('mela') ? 'job-mela' : 'updates'),
            destination_arg: readText(row, 'destination_arg') || null,
            created_at: isoDateTime(row.created_at),
        };
    });
    const paged = pageSlice(updates, args.page, args.limit);
    return { updates: paged.items, pagination: paged.pagination };
}

async function mark_worker_updates(args: { dataSource: unknown }): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const updates = await loadWorkerRows(ctx.dataSource, 'worker_update', ctx.workerId);

    for (const row of updates) {
        await updateRow(
            ctx.dataSource,
            'worker_update',
            readId(row, 'worker_update_id'),
            { seen_status: 'seen' },
        );
    }

    return { ok: true };
}

async function get_worker_help(args: { dataSource: unknown }): Promise<Row> {
    const grievances = await list_worker_grievances({
        dataSource: args.dataSource,
        page: 1,
        limit: 50,
    });

    return {
        faq: [
            { q: 'How do I approve a referral?', a: 'Open the SMS or WhatsApp link and enter your Aadhaar OTP.' },
            { q: 'When will money reach me?', a: 'Board and government benefits are paid by DBT to your bank account.' },
            { q: 'Do I have to pay anyone?', a: 'No. Registration, referrals and job melas are free.' },
        ],
        contacts: [
            {
                icon: 'call',
                title: 'Call your Field Staff',
                subtitle: `${FIELD_STAFF.name} · ${FIELD_STAFF.mobile}`,
                phone: FIELD_STAFF.mobile,
                map_url: null,
            },
            {
                icon: 'location_on',
                title: 'Visit your nearest ILAC',
                subtitle: 'ILAC Vijayawada (NTR) · Mon–Sat, 9 AM–5 PM',
                phone: '',
                map_url: 'https://maps.google.com/?q=ILAC+Vijayawada',
            },
        ],
        categories: GRIEVANCE_CATEGORIES,
        fieldStaff: FIELD_STAFF,
        helpline: '155214',
        grievances: grievances.items,
    };
}

async function list_worker_grievances(args: {
    dataSource: unknown;
    page: unknown;
    limit: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const items = (await loadWorkerRows(ctx.dataSource, 'grievance', ctx.workerId)).map(grievanceView);
    const paged = pageSlice(items, args.page, args.limit);

    return {
        categories: GRIEVANCE_CATEGORIES,
        items: paged.items,
        pagination: paged.pagination,
    };
}

function grievanceView(row: Row): Row {
    const status = readText(row, 'status') || 'Received';

    return {
        id: readText(row, 'grievance_code'),
        grievance_code: readText(row, 'grievance_code'),
        category: readText(row, 'category'),
        category_key: readText(row, 'category_key') || readText(row, 'category'),
        detail: readText(row, 'detail'),
        status,
        status_tone: /resolved/i.test(status) ? 'ok' : 'info',
        related_request_id: readText(row, 'related_request_id') || null,
        attachment: readText(row, 'attachment_name')
            ? {
                  name: readText(row, 'attachment_name'),
                  type: readText(row, 'attachment_type') || 'image',
                  size: Number(row.attachment_size) || 0,
                  url: null,
              }
            : null,
        created_at: isoDateTime(row.created_at),
    };
}

async function save_worker_grievance(args: {
    dataSource: unknown;
    category: unknown;
    detail: unknown;
    related_request_id: unknown;
    attachment: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);

    if (!asText(args.detail)) {
        throw new Error('Tell us what happened before you submit.');
    }

    const created = await createRow(ctx.dataSource, 'grievance', {
        worker_id: ctx.workerId,
        grievance_code: `GRV-NTR-${String(Date.now()).slice(-4)}`,
        category: asText(args.category),
        category_key: asText(args.category),
        detail: asText(args.detail),
        related_request_id: asText(args.related_request_id),
        attachment_name: asText(args.attachment),
        status: 'Received',
    });

    return grievanceView(created);
}

async function save_worker_accident(args: {
    dataSource: unknown;
    who: unknown;
    place: unknown;
    hospital: unknown;
    schemes: unknown;
    detail: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const who = asText(args.who) || 'me';
    const place = asText(args.place);

    if (!place && !asText(args.detail)) {
        throw new Error('Tell us where it happened.');
    }

    const schemes = asList(args.schemes).map(asText);
    const created = await createRow(ctx.dataSource, 'accident_report', {
        worker_id: ctx.workerId,
        accident_code: `ACC-NTR-${String(Date.now()).slice(-4)}`,
        who,
        place: place || asText(args.detail),
        hospital: asText(args.hospital),
        schemes: JSON.stringify(schemes),
        detail: asText(args.detail) || `${who} · ${place}`,
        status: 'Filed with the Board',
    });

    return {
        accident_code: readText(created, 'accident_code'),
        who,
        place: readText(created, 'place'),
        hospital: readText(created, 'hospital'),
        relief_claim: {
            claim_code: `CLM-NTR-${String(Date.now()).slice(-4)}`,
            schemes,
            status: 'Filed with the Board',
        },
    };
}

async function get_worker_privacy(args: { dataSource: unknown }): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const prefs = await privacyChoices(ctx);
    const consent = await consentState(ctx);

    return {
        choices: { sms: prefs.sms, wa: prefs.wa, share: prefs.share },
        withdrawn: prefs.withdrawn,
        worker: { name: readText(ctx.worker, 'full_name') },
        consents: {
            ilac: {
                status: prefs.withdrawn ? 'withdrawn' : consent.regOk ? 'given' : 'not_yet',
                at: consent.approvedAt,
            },
            referrals: {
                status: prefs.withdrawn ? 'withdrawn' : (consent.ref as Row).tv === 'ok' ? 'given' : 'not_yet',
                at: consent.approvedAt,
            },
        },
    };
}

async function save_worker_privacy(args: {
    dataSource: unknown;
    sms: unknown;
    wa: unknown;
    share: unknown;
}): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    const current = await privacyChoices(ctx);
    const payload = {
        worker_id: ctx.workerId,
        sms: String(asBool(args.sms) ?? current.sms),
        wa: String(asBool(args.wa) ?? current.wa),
        share: String(asBool(args.share) ?? current.share),
        withdrawn: String(current.withdrawn),
        lang: String(current.lang),
    };

    if (current.row) {
        await updateRow(
            ctx.dataSource,
            'privacy_choice',
            readId(current.row as Row, 'privacy_choice_id'),
            payload,
        );
    } else {
        await createRow(ctx.dataSource, 'privacy_choice', payload);
    }

    return get_worker_privacy({ dataSource: args.dataSource });
}

async function export_worker_privacy(args: { dataSource: unknown }): Promise<Row> {
    const current = await get_current_worker({ dataSource: args.dataSource });
    const family = await list_worker_family({
        dataSource: args.dataSource,
        page: 1,
        limit: 50,
    });
    const requests = await list_worker_requests({
        dataSource: args.dataSource,
        tab: 'all',
        page: 1,
        limit: 100,
    });

    return {
        fileName: 'vriddhi-my-data.json',
        worker: current.worker,
        profile: current.profile,
        family: family.members,
        requests: requests.requests,
    };
}

async function withdraw_worker_privacy(args: { dataSource: unknown }): Promise<Row> {
    const ctx = await loadWorkerContext(args.dataSource);
    await save_worker_privacy({
        dataSource: args.dataSource,
        sms: false,
        wa: false,
        share: false,
    });
    const current = await privacyChoices(ctx);

    if (current.row) {
        await updateRow(
            ctx.dataSource,
            'privacy_choice',
            readId(current.row as Row, 'privacy_choice_id'),
            { withdrawn: 'true', sms: 'false', wa: 'false', share: 'false' },
        );
    }

    return get_worker_privacy({ dataSource: args.dataSource });
}

async function apply_staff_action(args: {
    dataSource: unknown;
    action: unknown;
    id: unknown;
    worker_id: unknown;
}): Promise<Row> {
    const { requireDataSource } = await import('./rows.js');
    const dataSource = requireDataSource(args.dataSource);
    const workers = await loadOptionalRows(dataSource, 'worker');
    const requestedId = Number(args.worker_id) || 0;
    const worker =
        workers.find(function sameWorker(row) {
            return requestedId > 0 && readId(row, 'worker_id') === requestedId;
        }) ?? workers[0];

    if (!worker) {
        throw new Error('Worker was not found');
    }

    const ctx = {
        dataSource,
        worker,
        workerId: readId(worker, 'worker_id'),
    };
    const action = asText(args.action);
    const id = asText(args.id);

    if (action === 'verify-registration') {
        await saveConsentPatch(ctx, 'reg', { status: 'verified' });
    } else if (action === 'register-bocw') {
        const enrolment = await enrolmentForWorker(ctx);

        if (enrolment) {
            await updateRow(
                ctx.dataSource,
                'bocw_enrolment',
                readId(enrolment, 'bocw_enrolment_id'),
                { status: 'Registered', bocw_no: readText(ctx.worker, 'bocw_registration_no') },
            );
        }
    } else if (action === 'apply-correction') {
        await updateNamedStatus(ctx, 'profile_correction', 'correction_code', id, 'Applied to your profile');
    } else if (action === 'approve-family-member') {
        await updateNamedStatus(ctx, 'family_member_request', 'request_code', id, 'Approved');
    } else if (action === 'complete-visit') {
        await updateNamedStatus(ctx, 'family_visit_request', 'request_code', id, 'Visit completed');
    } else if (action === 'resolve-grievance') {
        await updateNamedStatus(ctx, 'grievance', 'grievance_code', id, 'Resolved');
    } else if (action === 'confirm-counselling') {
        await updateNamedStatus(ctx, 'counselling_change', 'counselling_change_id', id, 'confirmed');
    } else {
        throw new Error('Unknown staff action.');
    }

    return { ok: true, action, id };
}

async function updateNamedStatus(
    ctx: WorkerContext,
    entityName: string,
    codeKey: string,
    id: string,
    status: string,
): Promise<void> {
    const rows = await loadWorkerRows(ctx.dataSource, entityName, ctx.workerId);

    for (const row of rows) {
        if (readText(row, codeKey) === id || String(readId(row, `${entityName}_id`)) === id) {
            const pk = Object.keys(row).find(function isPk(key) {
                return key.endsWith('_id') && key !== 'worker_id';
            });

            if (pk) {
                await updateRow(ctx.dataSource, entityName, readId(row, pk), { status });
            }
        }
    }
}

const getCurrentWorkerDefinition = workerDefinition(
    'get_current_worker',
    'Read the signed-in worker profile',
);
const updateCurrentWorkerDefinition = workerDefinition(
    'update_current_worker',
    'Save the worker language',
    [attr('lang', 'string', 2)],
);
const getWorkerHomeDefinition = workerDefinition(
    'get_worker_home',
    'Read worker home actions and counts',
);
const getWorkerNavDefinition = workerDefinition(
    'get_worker_nav',
    'Read worker navigation and badges',
);
const getWorkerConsentDefinition = workerDefinition(
    'get_worker_consent',
    'Load registration or referral approval',
    [attr('type', 'string', 2)],
);
const saveWorkerConsentDefinition = workerDefinition(
    'save_worker_consent',
    'Record consent choices and OTP approval',
    [
        attr('step', 'string', 2),
        attr('consent', 'boolean', 3),
        attr('method', 'string', 4),
        attr('otp', 'string', 5),
        attr('type', 'string', 6),
        attr('refpick', 'string', 7),
        attr('key', 'string', 8),
        attr('value', 'boolean', 9),
    ],
);
const listWorkerRequestsDefinition = workerDefinition(
    'list_worker_requests',
    'List worker cases',
    [attr('tab', 'string', 2), attr('page', 'number', 3), attr('limit', 'number', 4)],
);
const getWorkerRequestDefinition = workerDefinition(
    'get_worker_request',
    'Read one worker case',
    [attr('request_id', 'string', 2)],
);
const confirmWorkerRequestDefinition = workerDefinition(
    'confirm_worker_request',
    'Confirm scholarship receipt',
    [attr('request_id', 'string', 2), attr('action', 'string', 3)],
);
const listWorkerSchemesDefinition = workerDefinition(
    'list_worker_schemes',
    'List schemes for the worker household',
    [
        attr('owner', 'string', 2),
        attr('q', 'string', 3),
        attr('mine', 'boolean', 4),
        attr('page', 'number', 5),
        attr('limit', 'number', 6),
    ],
);
const getWorkerSchemeDefinition = workerDefinition(
    'get_worker_scheme',
    'Read one scheme for the household',
    [attr('scheme_id', 'string', 2)],
);
const askWorkerSchemeDefinition = workerDefinition(
    'ask_worker_scheme',
    'Ask Field Staff for a referral',
    [attr('scheme_id', 'string', 2), attr('note', 'string', 3)],
);
const listWorkerFamilyDefinition = workerDefinition(
    'list_worker_family',
    'List household members',
    [attr('page', 'number', 2), attr('limit', 'number', 3)],
);
const getWorkerFamilyMemberDefinition = workerDefinition(
    'get_worker_family_member',
    'Read one household member',
    [attr('member_key', 'string', 2)],
);
const listWorkerFamilyRequestsDefinition = workerDefinition(
    'list_worker_family_requests',
    'List family member and visit requests',
    [attr('page', 'number', 2), attr('limit', 'number', 3)],
);
const saveWorkerFamilyRequestDefinition = workerDefinition(
    'save_worker_family_request',
    'Submit a family member or visit request',
    [
        attr('kind', 'string', 2),
        attr('name', 'string', 3),
        attr('relationship', 'string', 4),
        attr('gender', 'string', 5),
        attr('dob', 'string', 6),
        attr('occupation', 'string', 7),
        attr('education', 'string', 8),
        attr('aadhaar', 'string', 9),
        attr('note', 'string', 10),
    ],
);
const getWorkerCorrectionsDefinition = workerDefinition(
    'get_worker_corrections',
    'Read profile correction fields and requests',
    [attr('page', 'number', 2), attr('limit', 'number', 3)],
);
const saveWorkerCorrectionDefinition = workerDefinition(
    'save_worker_correction',
    'Submit a profile correction',
    [
        attr('changes', 'object[]', 2),
        attr('reason', 'string', 3),
        attr('field', 'string', 4),
        attr('value', 'string', 5),
    ],
);
const getWorkerAvailabilityDefinition = workerDefinition(
    'get_worker_availability',
    'Read counselling availability',
);
const saveWorkerAvailabilityDefinition = workerDefinition(
    'save_worker_availability',
    'Save counselling availability',
    [
        attr('days', 'string', 2),
        attr('slots', 'string', 3),
        attr('mode', 'string', 4),
        attr('note', 'string', 5),
    ],
);
const getWorkerCounsellingDefinition = workerDefinition(
    'get_worker_counselling',
    'Read counselling sessions and change requests',
);
const saveWorkerCounsellingDefinition = workerDefinition(
    'save_worker_counselling',
    'Request or withdraw a counselling change',
    [
        attr('action', 'string', 2),
        attr('type', 'string', 3),
        attr('mode', 'string', 4),
        attr('centre', 'string', 5),
        attr('when', 'string', 6),
        attr('reason', 'string', 7),
        attr('message', 'string', 8),
        attr('note', 'string', 9),
    ],
);
const listWorkerJobsDefinition = workerDefinition(
    'list_worker_jobs',
    'List jobs for the worker',
    [attr('page', 'number', 2), attr('limit', 'number', 3)],
);
const getWorkerJobDefinition = workerDefinition(
    'get_worker_job',
    'Read one job',
    [attr('job_id', 'string', 2)],
);
const markWorkerJobInterestDefinition = workerDefinition(
    'mark_worker_job_interest',
    'Mark interest in a job',
    [attr('job_id', 'string', 2)],
);
const getWorkerJobMelaDefinition = workerDefinition(
    'get_worker_job_mela',
    'Read job mela details',
);
const registerWorkerJobMelaDefinition = workerDefinition(
    'register_worker_job_mela',
    'Register for the job mela',
    [attr('preferred_employers', 'string', 2)],
);
const getWorkerOffersDefinition = workerDefinition(
    'get_worker_offers',
    'Read the current job offer',
);
const saveWorkerOfferDefinition = workerDefinition(
    'save_worker_offer',
    'Accept, decline, or book training for an offer',
    [attr('action', 'string', 2), attr('reason', 'string', 3)],
);
const listWorkerDocumentsDefinition = workerDefinition(
    'list_worker_documents',
    'List worker documents',
    [attr('page', 'number', 2), attr('limit', 'number', 3)],
);
const getWorkerDocumentDefinition = workerDefinition(
    'get_worker_document',
    'Read one worker document',
    [attr('document_id', 'string', 2)],
);
const downloadWorkerDocumentDefinition = workerDefinition(
    'download_worker_document',
    'Download one worker document',
    [attr('document_id', 'string', 2)],
);
const getWorkerTrainingDefinition = workerDefinition(
    'get_worker_training',
    'Read training options',
);
const listWorkerMessagesDefinition = workerDefinition(
    'list_worker_messages',
    'List worker messages',
    [attr('channel', 'string', 2), attr('page', 'number', 3), attr('limit', 'number', 4)],
);
const getWorkerMessageDefinition = workerDefinition(
    'get_worker_message',
    'Open a worker message',
    [attr('message_id', 'string', 2)],
);
const markWorkerMessageDefinition = workerDefinition(
    'mark_worker_message',
    'Mark a worker message read',
    [attr('message_id', 'string', 2)],
);
const listWorkerUpdatesDefinition = workerDefinition(
    'list_worker_updates',
    'List worker updates',
    [attr('page', 'number', 2), attr('limit', 'number', 3)],
);
const markWorkerUpdatesDefinition = workerDefinition(
    'mark_worker_updates',
    'Mark updates as seen',
);
const getWorkerHelpDefinition = workerDefinition(
    'get_worker_help',
    'Read help contacts and grievances',
);
const listWorkerGrievancesDefinition = workerDefinition(
    'list_worker_grievances',
    'List worker grievances',
    [attr('page', 'number', 2), attr('limit', 'number', 3)],
);
const saveWorkerGrievanceDefinition = workerDefinition(
    'save_worker_grievance',
    'Submit a grievance',
    [
        attr('category', 'string', 2),
        attr('detail', 'string', 3),
        attr('related_request_id', 'string', 4),
        attr('attachment', 'string', 5),
    ],
);
const saveWorkerAccidentDefinition = workerDefinition(
    'save_worker_accident',
    'Report a work accident',
    [
        attr('who', 'string', 2),
        attr('place', 'string', 3),
        attr('hospital', 'string', 4),
        attr('schemes', 'object[]', 5),
        attr('detail', 'string', 6),
    ],
);
const getWorkerPrivacyDefinition = workerDefinition(
    'get_worker_privacy',
    'Read privacy choices and consent',
);
const saveWorkerPrivacyDefinition = workerDefinition(
    'save_worker_privacy',
    'Save privacy choices',
    [attr('sms', 'boolean', 2), attr('wa', 'boolean', 3), attr('share', 'boolean', 4)],
);
const exportWorkerPrivacyDefinition = workerDefinition(
    'export_worker_privacy',
    'Export the worker data',
);
const withdrawWorkerPrivacyDefinition = workerDefinition(
    'withdraw_worker_privacy',
    'Withdraw consent',
);
const applyStaffActionDefinition = workerDefinition(
    'apply_staff_action',
    'Apply a staff transition the worker app displays',
    [attr('action', 'string', 2), attr('id', 'string', 3), attr('worker_id', 'number', 4)],
);

export {
    applyStaffActionDefinition,
    apply_staff_action,
    askWorkerSchemeDefinition,
    ask_worker_scheme,
    confirmWorkerRequestDefinition,
    confirm_worker_request,
    downloadWorkerDocumentDefinition,
    download_worker_document,
    exportWorkerPrivacyDefinition,
    export_worker_privacy,
    getCurrentWorkerDefinition,
    getWorkerAvailabilityDefinition,
    getWorkerConsentDefinition,
    getWorkerCorrectionsDefinition,
    getWorkerCounsellingDefinition,
    getWorkerDocumentDefinition,
    getWorkerFamilyMemberDefinition,
    getWorkerHelpDefinition,
    getWorkerHomeDefinition,
    getWorkerJobDefinition,
    getWorkerJobMelaDefinition,
    getWorkerMessageDefinition,
    getWorkerNavDefinition,
    getWorkerOffersDefinition,
    getWorkerPrivacyDefinition,
    getWorkerRequestDefinition,
    getWorkerSchemeDefinition,
    getWorkerTrainingDefinition,
    get_current_worker,
    get_worker_availability,
    get_worker_consent,
    get_worker_corrections,
    get_worker_counselling,
    get_worker_document,
    get_worker_family_member,
    get_worker_help,
    get_worker_home,
    get_worker_job,
    get_worker_job_mela,
    get_worker_message,
    get_worker_nav,
    get_worker_offers,
    get_worker_privacy,
    get_worker_request,
    get_worker_scheme,
    get_worker_training,
    listWorkerDocumentsDefinition,
    listWorkerFamilyDefinition,
    listWorkerFamilyRequestsDefinition,
    listWorkerGrievancesDefinition,
    listWorkerJobsDefinition,
    listWorkerMessagesDefinition,
    listWorkerRequestsDefinition,
    listWorkerSchemesDefinition,
    listWorkerUpdatesDefinition,
    list_worker_documents,
    list_worker_family,
    list_worker_family_requests,
    list_worker_grievances,
    list_worker_jobs,
    list_worker_messages,
    list_worker_requests,
    list_worker_schemes,
    list_worker_updates,
    markWorkerJobInterestDefinition,
    markWorkerMessageDefinition,
    markWorkerUpdatesDefinition,
    mark_worker_job_interest,
    mark_worker_message,
    mark_worker_updates,
    registerWorkerJobMelaDefinition,
    register_worker_job_mela,
    saveWorkerAccidentDefinition,
    saveWorkerAvailabilityDefinition,
    saveWorkerConsentDefinition,
    saveWorkerCorrectionDefinition,
    saveWorkerCounsellingDefinition,
    saveWorkerFamilyRequestDefinition,
    saveWorkerGrievanceDefinition,
    saveWorkerOfferDefinition,
    saveWorkerPrivacyDefinition,
    save_worker_accident,
    save_worker_availability,
    save_worker_consent,
    save_worker_correction,
    save_worker_counselling,
    save_worker_family_request,
    save_worker_grievance,
    save_worker_offer,
    save_worker_privacy,
    updateCurrentWorkerDefinition,
    update_current_worker,
    withdrawWorkerPrivacyDefinition,
    withdraw_worker_privacy,
};
