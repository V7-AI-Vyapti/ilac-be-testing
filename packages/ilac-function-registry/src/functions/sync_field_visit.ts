import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    RECORDS_RETURN,
    createRow,
    findByText,
    loadRows,
    nowText,
    readId,
    readText,
    requireDataSource,
    updateRow,
    workerOrThrow,
    type Row,
} from './rows.js';
import { notifyDemoUser } from './send_notification.js';

const VERIFIED_SOURCES = ['biometric', 'site biometric'];

const syncFieldVisitDefinition: FunctionDefinition = {
    function_name: 'sync_field_visit',
    function_description:
        'Save a field visit by client id. A retry updates the same row. A verified server value wins a conflict.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'client_id', attribute_data_type: 'string', order: 2 },
        { attribute_name: 'worker_id', attribute_data_type: 'number', order: 3 },
        { attribute_name: 'worksite_id', attribute_data_type: 'number', order: 4 },
        { attribute_name: 'visit_type', attribute_data_type: 'string', order: 5 },
        { attribute_name: 'note', attribute_data_type: 'string', order: 6 },
        { attribute_name: 'attendance', attribute_data_type: 'string', order: 7 },
        { attribute_name: 'source', attribute_data_type: 'string', order: 8 },
        { attribute_name: 'captured_at', attribute_data_type: 'string', order: 9 },
        { attribute_name: 'district', attribute_data_type: 'string', order: 10 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

function isVerified(source: string): boolean {
    const key = source.trim().toLowerCase();

    for (const verified of VERIFIED_SOURCES) {
        if (key === verified) {
            return true;
        }
    }

    return false;
}

async function sync_field_visit(args: {
    dataSource: unknown;
    client_id: unknown;
    worker_id: unknown;
    worksite_id: unknown;
    visit_type: unknown;
    note: unknown;
    attendance: unknown;
    source: unknown;
    captured_at: unknown;
    district: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const clientId = readText({ client_id: args.client_id }, 'client_id');
    const workerId = readId({ worker_id: args.worker_id }, 'worker_id');
    const worksiteId = readId({ worksite_id: args.worksite_id }, 'worksite_id');
    const visitType = readText({ visit_type: args.visit_type }, 'visit_type');
    const note = readText({ note: args.note }, 'note');
    const attendance = readText({ attendance: args.attendance }, 'attendance');
    const source = readText({ source: args.source }, 'source');
    const capturedAt =
        readText({ captured_at: args.captured_at }, 'captured_at') || nowText();
    const district = readText({ district: args.district }, 'district');

    if (!clientId) {
        throw new Error('client_id is required');
    }

    if (workerId > 0) {
        await workerOrThrow(dataSource, workerId);
    }

    const existing = findByText(
        await loadRows(dataSource, 'field_visit'),
        'client_id',
        clientId,
    );

    if (!existing) {
        const created = await createRow(dataSource, 'field_visit', {
            client_id: clientId,
            worker_id: workerId,
            worksite_id: worksiteId,
            visit_type: visitType,
            note,
            attendance,
            phone_attendance: attendance,
            source,
            captured_at: capturedAt,
            district,
            sync_status: 'accepted',
            conflict_rule: '',
            conflict_result: '',
            audit_id: '',
        });

        await notifyDemoUser({
            dataSource,
            recipient: 'field_staff',
            kind: 'sync_complete',
            title: 'Sync complete',
            body: '1 item uploaded',
            resourceType: 'field_visit',
            resourceId: String(readId(created, 'field_visit_id')),
        });

        return [created];
    }

    const visitId = readId(existing, 'field_visit_id');
    const serverAttendance = readText(existing, 'attendance');
    const serverSource = readText(existing, 'source');
    const conflict =
        attendance.length > 0 &&
        serverAttendance.length > 0 &&
        attendance !== serverAttendance &&
        isVerified(serverSource);

    if (conflict) {
        const auditId = `AUD-${visitId}`;
        const phoneNote = note || `Phone marked ${attendance}`;

        await updateRow(dataSource, 'field_visit', visitId, {
            phone_attendance: attendance,
            note: phoneNote,
            sync_status: 'conflict_resolved',
            conflict_rule: 'Verified source wins',
            conflict_result: 'Server value kept',
            audit_id: auditId,
        });
        existing.phone_attendance = attendance;
        existing.note = phoneNote;
        existing.sync_status = 'conflict_resolved';
        existing.conflict_rule = 'Verified source wins';
        existing.conflict_result = 'Server value kept';
        existing.audit_id = auditId;
        await notifyDemoUser({
            dataSource,
            recipient: 'field_staff',
            kind: 'sync_complete',
            title: 'Sync complete',
            body: '1 item uploaded',
            resourceType: 'field_visit',
            resourceId: String(visitId),
        });
        return [existing];
    }

    await updateRow(dataSource, 'field_visit', visitId, {
        worker_id: workerId,
        worksite_id: worksiteId,
        visit_type: visitType,
        note,
        attendance,
        phone_attendance: attendance,
        source,
        captured_at: capturedAt,
        district,
        sync_status: 'accepted',
    });
    existing.sync_status = 'accepted';
    existing.attendance = attendance;
    existing.note = note;
    await notifyDemoUser({
        dataSource,
        recipient: 'field_staff',
        kind: 'sync_complete',
        title: 'Sync complete',
        body: '1 item uploaded',
        resourceType: 'field_visit',
        resourceId: String(visitId),
    });
    return [existing];
}

export { sync_field_visit, syncFieldVisitDefinition };
