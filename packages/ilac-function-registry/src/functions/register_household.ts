import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    RECORDS_RETURN,
    createRow,
    isRow,
    loadRows,
    nameKey,
    phoneKey,
    readId,
    readText,
    requireDataSource,
    updateRow,
    type Row,
} from './rows.js';
import { resolveBocwWrite, withBocwRead } from './bocw_status.js';
import { notifyDemoUser } from './send_notification.js';
import { workStatusFromIntake } from './work_status.js';
import { ensureWorkerLoginAccount } from './worker_account.js';

function samePerson(left: Row, right: Row): boolean {
    const leftPhone = phoneKey(left.phone);
    const rightPhone = phoneKey(right.phone);

    if (leftPhone.length === 10 && leftPhone === rightPhone) {
        return true;
    }

    const leftAadhaar = readText(left, 'aadhaar_last4');
    const rightAadhaar = readText(right, 'aadhaar_last4');

    if (leftAadhaar.length === 0 || leftAadhaar !== rightAadhaar) {
        return false;
    }

    const leftName = nameKey(left.full_name);
    const rightName = nameKey(right.full_name);

    return (
        leftName.length >= 5 &&
        rightName.length >= 5 &&
        leftName.slice(0, 5) === rightName.slice(0, 5)
    );
}

function findExisting(workers: Row[], incoming: Row): Row | undefined {
    for (const worker of workers) {
        if (readText(worker, 'intake_status') === 'duplicate') {
            continue;
        }

        if (samePerson(worker, incoming)) {
            return worker;
        }
    }

    return undefined;
}

function readFamily(value: unknown): Row[] {
    if (typeof value !== 'string' || value.trim().length === 0) {
        return [];
    }

    const parsed: unknown = JSON.parse(value);

    if (!Array.isArray(parsed)) {
        throw new Error('family must be a list of members');
    }

    const members: Row[] = [];

    for (const member of parsed) {
        if (!isRow(member)) {
            throw new Error('each family member must be an object');
        }

        members.push(member);
    }

    return members;
}

function districtCode(value: string): string {
    const letters = value.replace(/[^a-zA-Z]/g, '').toUpperCase();

    if (letters.length === 0) {
        return 'ILAC';
    }

    return letters.slice(0, 3);
}

function aadhaarDigits(value: string): string {
    return value.replace(/\D/g, '');
}

function last4FromAadhaar(aadhaarNumber: string, last4: string): string {
    if (last4.length > 0) {
        return last4;
    }

    return aadhaarNumber.slice(-4);
}

function bankCheckStatus(bankAccount: string): string {
    if (bankAccount.toLowerCase() === 'yes') {
        return 'pending';
    }

    return 'none';
}

function readIncoming(args: {
    full_name: unknown;
    phone: unknown;
    date_of_birth: unknown;
    gender: unknown;
    age: unknown;
    state: unknown;
    district: unknown;
    training_centre: unknown;
    address: unknown;
    location: unknown;
    trade: unknown;
    bocw_registration_no: unknown;
    bocw_registration_status: unknown;
    education: unknown;
    aadhaar_number: unknown;
    aadhaar_last4: unknown;
    father_name: unknown;
    candidate_photo: unknown;
    aadhaar_photo: unknown;
    house_type: unknown;
    monthly_income: unknown;
    ration_card: unknown;
    bank_account: unknown;
    children_in_school: unknown;
    health_cover: unknown;
    migration: unknown;
}): Row {
    const aadhaarNumber = aadhaarDigits(
        readText({ aadhaar_number: args.aadhaar_number }, 'aadhaar_number'),
    );
    const last4 = last4FromAadhaar(
        aadhaarNumber,
        readText({ aadhaar_last4: args.aadhaar_last4 }, 'aadhaar_last4'),
    );

    return {
        full_name: readText({ full_name: args.full_name }, 'full_name'),
        phone: readText({ phone: args.phone }, 'phone'),
        date_of_birth: readText(
            { date_of_birth: args.date_of_birth },
            'date_of_birth',
        ),
        gender: readText({ gender: args.gender }, 'gender'),
        age: readId({ age: args.age }, 'age'),
        state: readText({ state: args.state }, 'state'),
        district: readText({ district: args.district }, 'district'),
        training_centre: readText(
            { training_centre: args.training_centre },
            'training_centre',
        ),
        address: readText({ address: args.address }, 'address'),
        location: readText({ location: args.location }, 'location'),
        trade: readText({ trade: args.trade }, 'trade'),
        ...resolveBocwWrite({
            status: args.bocw_registration_status,
            number: args.bocw_registration_no,
        }),
        education: readText({ education: args.education }, 'education'),
        aadhaar_number: aadhaarNumber,
        aadhaar_last4: last4,
        father_name: readText({ father_name: args.father_name }, 'father_name'),
        candidate_photo: readText(
            { candidate_photo: args.candidate_photo },
            'candidate_photo',
        ),
        aadhaar_photo: readText(
            { aadhaar_photo: args.aadhaar_photo },
            'aadhaar_photo',
        ),
        house_type: readText({ house_type: args.house_type }, 'house_type'),
        monthly_income: readText(
            { monthly_income: args.monthly_income },
            'monthly_income',
        ),
        ration_card: readText({ ration_card: args.ration_card }, 'ration_card'),
        bank_account: readText(
            { bank_account: args.bank_account },
            'bank_account',
        ),
        children_in_school: readText(
            { children_in_school: args.children_in_school },
            'children_in_school',
        ),
        health_cover: readText(
            { health_cover: args.health_cover },
            'health_cover',
        ),
        migration: readText({ migration: args.migration }, 'migration'),
    };
}

const registerHouseholdDefinition: FunctionDefinition = {
    function_name: 'register_household',
    function_description:
        'Save a worker and family. A phone or identity match is held as a duplicate.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'full_name', attribute_data_type: 'string', order: 2 },
        { attribute_name: 'phone', attribute_data_type: 'string', order: 3 },
        {
            attribute_name: 'date_of_birth',
            attribute_data_type: 'string',
            order: 4,
        },
        { attribute_name: 'gender', attribute_data_type: 'string', order: 5 },
        { attribute_name: 'age', attribute_data_type: 'number', order: 6 },
        { attribute_name: 'state', attribute_data_type: 'string', order: 7 },
        { attribute_name: 'district', attribute_data_type: 'string', order: 8 },
        {
            attribute_name: 'training_centre',
            attribute_data_type: 'string',
            order: 9,
        },
        { attribute_name: 'address', attribute_data_type: 'string', order: 10 },
        { attribute_name: 'location', attribute_data_type: 'string', order: 11 },
        { attribute_name: 'trade', attribute_data_type: 'string', order: 12 },
        {
            attribute_name: 'bocw_registration_no',
            attribute_data_type: 'string',
            order: 13,
        },
        {
            attribute_name: 'bocw_registration_status',
            attribute_data_type: 'string',
            order: 28,
        },
        { attribute_name: 'education', attribute_data_type: 'string', order: 14 },
        {
            attribute_name: 'aadhaar_number',
            attribute_data_type: 'string',
            order: 15,
        },
        {
            attribute_name: 'aadhaar_last4',
            attribute_data_type: 'string',
            order: 16,
        },
        {
            attribute_name: 'father_name',
            attribute_data_type: 'string',
            order: 17,
        },
        {
            attribute_name: 'candidate_photo',
            attribute_data_type: 'string',
            order: 18,
        },
        {
            attribute_name: 'aadhaar_photo',
            attribute_data_type: 'string',
            order: 19,
        },
        {
            attribute_name: 'house_type',
            attribute_data_type: 'string',
            order: 20,
        },
        {
            attribute_name: 'monthly_income',
            attribute_data_type: 'string',
            order: 21,
        },
        {
            attribute_name: 'ration_card',
            attribute_data_type: 'string',
            order: 22,
        },
        {
            attribute_name: 'bank_account',
            attribute_data_type: 'string',
            order: 23,
        },
        {
            attribute_name: 'children_in_school',
            attribute_data_type: 'string',
            order: 24,
        },
        {
            attribute_name: 'health_cover',
            attribute_data_type: 'string',
            order: 25,
        },
        { attribute_name: 'migration', attribute_data_type: 'string', order: 26 },
        { attribute_name: 'family', attribute_data_type: 'string', order: 27 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function register_household(args: {
    dataSource: unknown;
    full_name: unknown;
    phone: unknown;
    date_of_birth: unknown;
    gender: unknown;
    age: unknown;
    state: unknown;
    district: unknown;
    training_centre: unknown;
    address: unknown;
    location: unknown;
    trade: unknown;
    bocw_registration_no: unknown;
    bocw_registration_status: unknown;
    education: unknown;
    aadhaar_number: unknown;
    aadhaar_last4: unknown;
    father_name: unknown;
    candidate_photo: unknown;
    aadhaar_photo: unknown;
    house_type: unknown;
    monthly_income: unknown;
    ration_card: unknown;
    bank_account: unknown;
    children_in_school: unknown;
    health_cover: unknown;
    migration: unknown;
    family: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const incoming = readIncoming(args);

    if (phoneKey(incoming.phone).length !== 10) {
        throw new Error('phone must contain 10 digits');
    }

    if (readText(incoming, 'aadhaar_number').length !== 12) {
        throw new Error('aadhaar_number must contain 12 digits');
    }

    const existing = findExisting(
        await loadRows(dataSource, 'worker'),
        incoming,
    );
    const intakeStatus = existing ? 'duplicate' : 'provisional';
    const created = await createRow(dataSource, 'worker', {
        ...incoming,
        intake_status: intakeStatus,
        work_status: workStatusFromIntake(intakeStatus),
        provisional_id: '',
        plan: '',
        plan_otp: '',
        matched_worker_id: existing ? readId(existing, 'worker_id') : 0,
        duplicate_reason: '',
        aadhaar_ekyc_status: 'verified',
        bocw_verify_status: 'pending',
        bank_check_status: bankCheckStatus(readText(incoming, 'bank_account')),
    });
    const workerId = readId(created, 'worker_id');
    const provisionalId = `PRV-${districtCode(readText(incoming, 'district'))}-${workerId}`;

    await updateRow(dataSource, 'worker', workerId, {
        provisional_id: provisionalId,
    });
    created.provisional_id = provisionalId;

    const saved: Row[] = [withBocwRead(created)];

    for (const member of readFamily(args.family)) {
        saved.push(
            await createRow(dataSource, 'dependent', {
                worker_id: workerId,
                full_name: readText(member, 'full_name'),
                relationship: readText(member, 'relationship'),
                age: readId(member, 'age'),
                education: readText(member, 'education'),
                aadhaar: readText(member, 'aadhaar'),
                occupation: readText(member, 'occupation'),
                is_dependant: readText(member, 'is_dependant') || 'Yes',
                is_widow: readText(member, 'is_widow'),
                has_pension: readText(member, 'has_pension'),
                school: readText(member, 'school'),
            }),
        );
    }

    if (intakeStatus === 'provisional') {
        await ensureWorkerLoginAccount({
            dataSource,
            phone: created.phone,
            fullName: created.full_name,
        });
        await notifyDemoUser({
            dataSource,
            recipient: 'field_staff',
            kind: 'provisional_registration',
            title: 'Provisional registration created',
            body: `${readText(created, 'full_name')} · ${provisionalId}`,
            resourceType: 'worker',
            resourceId: String(workerId),
        });
    }

    return saved;
}

export { register_household, registerHouseholdDefinition };
