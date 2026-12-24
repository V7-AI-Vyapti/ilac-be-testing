import { getEntityWithName } from '@vyapti/core';
import type { FunctionDefinition } from '@vyapti/core/function-library';
import type { DataSource } from 'typeorm';
import {
    RECORDS_RETURN,
    createRow,
    readId,
    readText,
    requireDataSource,
    toRow,
    type Row,
} from './rows.js';

const DEMO_RECIPIENT_EMAIL = {
    field_staff: 'ramesh.fs@iv-demo.in',
    counsellor: 'lakshmi.counsellor@iv-demo.in',
    district_mis_officer: 'dmo.ntr@iv-demo.in',
    labour_dept_hq: 'hq.labour@iv-demo.in',
} as const;

type DemoRecipient = keyof typeof DEMO_RECIPIENT_EMAIL;

const sendNotificationDefinition: FunctionDefinition = {
    function_name: 'send_notification',
    function_description:
        'Write one inbox row for a generated-app user. Missing recipients are skipped.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'recipient', attribute_data_type: 'string', order: 2 },
        { attribute_name: 'kind', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'title', attribute_data_type: 'string', order: 4 },
        { attribute_name: 'body', attribute_data_type: 'string', order: 5 },
        {
            attribute_name: 'resource_type',
            attribute_data_type: 'string',
            order: 6,
        },
        {
            attribute_name: 'resource_id',
            attribute_data_type: 'string',
            order: 7,
        },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

function isDemoRecipient(value: string): value is DemoRecipient {
    return value in DEMO_RECIPIENT_EMAIL;
}

function recipientEmail(recipient: string): string {
    if (isDemoRecipient(recipient)) {
        return DEMO_RECIPIENT_EMAIL[recipient];
    }

    return recipient;
}

async function findUserIdByEmail(args: {
    dataSource: DataSource;
    email: string;
}): Promise<number> {
    const model = getEntityWithName('user', args.dataSource);
    const rows = await model.filter({ email: args.email });

    if (!Array.isArray(rows) || rows.length === 0) {
        return 0;
    }

    return readId(toRow(rows[0]), 'user_id');
}

async function send_notification(args: {
    dataSource: unknown;
    recipient: unknown;
    kind: unknown;
    title: unknown;
    body: unknown;
    resource_type: unknown;
    resource_id: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const recipient = readText({ recipient: args.recipient }, 'recipient');
    const kind = readText({ kind: args.kind }, 'kind');
    const title = readText({ title: args.title }, 'title');
    const body = readText({ body: args.body }, 'body');
    const resourceType = readText(
        { resource_type: args.resource_type },
        'resource_type',
    );
    const resourceId = readText(
        { resource_id: args.resource_id },
        'resource_id',
    );

    if (!recipient || !kind || !title || !body) {
        throw new Error('recipient, kind, title, and body are required');
    }

    const created = await writeInboxRow({
        dataSource,
        recipient,
        kind,
        title,
        body,
        resourceType,
        resourceId,
    });

    if (!created) {
        return [];
    }

    return [created];
}

async function writeInboxRow(args: {
    dataSource: DataSource;
    recipient: string;
    kind: string;
    title: string;
    body: string;
    resourceType: string;
    resourceId: string;
}): Promise<Row | null> {
    try {
        const userId = await findUserIdByEmail({
            dataSource: args.dataSource,
            email: recipientEmail(args.recipient),
        });

        if (userId < 1) {
            return null;
        }

        return await createRow(args.dataSource, 'notification', {
            user_id: userId,
            project_id: null,
            kind: args.kind,
            title: args.title,
            body: args.body,
            resource_type: args.resourceType || null,
            resource_id: args.resourceId || null,
            read_at: null,
        });
    } catch {
        return null;
    }
}

async function notifyDemoUser(args: {
    dataSource: DataSource;
    recipient: DemoRecipient;
    kind: string;
    title: string;
    body: string;
    resourceType: string;
    resourceId: string;
}): Promise<void> {
    await writeInboxRow({
        dataSource: args.dataSource,
        recipient: args.recipient,
        kind: args.kind,
        title: args.title,
        body: args.body,
        resourceType: args.resourceType,
        resourceId: args.resourceId,
    });
}

async function notifyWorkerByPhone(args: {
    dataSource: DataSource;
    phone: string;
    kind: string;
    title: string;
    body: string;
    resourceType: string;
    resourceId: string;
}): Promise<void> {
    const digits = args.phone.replace(/\D/g, '').slice(-10);

    if (digits.length !== 10) {
        return;
    }

    await writeInboxRow({
        dataSource: args.dataSource,
        recipient: `${digits}@worker.ilac.local`,
        kind: args.kind,
        title: args.title,
        body: args.body,
        resourceType: args.resourceType,
        resourceId: args.resourceId,
    });
}

export type { DemoRecipient };
export {
    notifyDemoUser,
    notifyWorkerByPhone,
    send_notification,
    sendNotificationDefinition,
};
