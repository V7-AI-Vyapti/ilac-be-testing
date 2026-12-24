import type { FunctionDefinition } from '@vyapti/core/function-library';
import { resolveMisScope, writeAudit } from './mis_scope.js';
import {
    RECORDS_RETURN,
    readText,
    requireDataSource,
    type Row,
} from './rows.js';

const recordMisAuditDefinition: FunctionDefinition = {
    function_name: 'record_mis_audit',
    function_description:
        'Write an MIS audit line for a view, export, or denied attempt.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'role', attribute_data_type: 'string', order: 2 },
        { attribute_name: 'action', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'record_type', attribute_data_type: 'string', order: 4 },
        { attribute_name: 'record_id', attribute_data_type: 'string', order: 5 },
        { attribute_name: 'detail', attribute_data_type: 'string', order: 6 },
        { attribute_name: 'result', attribute_data_type: 'string', order: 7 },
        { attribute_name: 'scope', attribute_data_type: 'string', order: 8 },
        { attribute_name: 'district', attribute_data_type: 'string', order: 9 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function record_mis_audit(args: {
    dataSource: unknown;
    role: unknown;
    action: unknown;
    record_type: unknown;
    record_id: unknown;
    detail: unknown;
    result: unknown;
    scope: unknown;
    district: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const action = readText({ action: args.action }, 'action');
    const result = readText({ result: args.result }, 'result') || 'Allowed';
    let scopeDistrict = readText({ district: args.district }, 'district');
    let role = readText({ role: args.role }, 'role') || 'admin';

    if (result !== 'Denied') {
        const scope = resolveMisScope({
            role: args.role,
            scope: args.scope || 'district',
            district: args.district || 'NTR',
        });
        scopeDistrict = scope.district || 'State HQ';
        role = scope.role;
    }

    if (!action) {
        throw new Error('action is required');
    }

    const saved = await writeAudit({
        dataSource,
        actor: role,
        role,
        action,
        recordType: readText({ record_type: args.record_type }, 'record_type'),
        recordId: readText({ record_id: args.record_id }, 'record_id'),
        detail: readText({ detail: args.detail }, 'detail'),
        district: scopeDistrict || 'NTR',
        result,
    });

    if (!saved) {
        throw new Error('audit_log is not available');
    }

    return [saved];
}

export { record_mis_audit, recordMisAuditDefinition };
