import { getEntityWithName } from '@vyapti/core';
import { fetch_entity_records } from '@vyapti/core/entity-ingest-tool-utils';
import type { DataSource } from 'typeorm';

type Row = Record<string, unknown>;

const RECORDS_RETURN = [
    {
        attribute_name: 'records',
        attribute_data_type: 'object[]',
        order: 1,
    },
];

function isRow(value: unknown): value is Row {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readText(row: Row, key: string): string {
    const value = row[key];

    if (typeof value === 'string') {
        return value.trim();
    }

    if (typeof value === 'number' || typeof value === 'boolean') {
        return String(value);
    }

    return '';
}

function readId(row: Row, key: string): number {
    const value = row[key];
    const parsed = typeof value === 'number' ? value : Number(value);

    if (!Number.isFinite(parsed)) {
        return 0;
    }

    return Math.trunc(parsed);
}

function phoneKey(value: unknown): string {
    return String(value ?? '').replace(/\D/g, '').slice(-10);
}

function nameKey(value: unknown): string {
    return String(value ?? '')
        .toLowerCase()
        .replace(/[^a-z]/g, '');
}

function toRow(value: unknown): Row {
    return JSON.parse(JSON.stringify(value)) as Row;
}

function requireDataSource(value: unknown): DataSource {
    if (!value || typeof value !== 'object') {
        throw new Error('A database connection is required');
    }

    return value as DataSource;
}

async function loadRows(
    dataSource: DataSource,
    entityName: string,
): Promise<Row[]> {
    return fetch_entity_records({
        entity_name: entityName,
        dataSource,
        limit: 5000,
    });
}

async function createRow(
    dataSource: DataSource,
    entityName: string,
    data: Row,
): Promise<Row> {
    const model = getEntityWithName(entityName, dataSource);
    const saved = await model.createOne(data);

    return toRow(saved);
}

async function updateRow(
    dataSource: DataSource,
    entityName: string,
    id: number,
    patch: Row,
): Promise<void> {
    const model = getEntityWithName(entityName, dataSource);

    await model.updateByPk(id, patch);
}

async function workerOrThrow(
    dataSource: DataSource,
    workerId: number,
): Promise<Row> {
    return rowOrThrow(dataSource, 'worker', workerId);
}

async function rowOrThrow(
    dataSource: DataSource,
    entityName: string,
    id: number,
): Promise<Row> {
    const model = getEntityWithName(entityName, dataSource);
    const row = await model.getByPk(id);

    if (!row) {
        throw new Error(`${entityName} ${id} was not found`);
    }

    return toRow(row);
}

function findByText(rows: Row[], key: string, value: string): Row | undefined {
    for (const row of rows) {
        if (readText(row, key) === value) {
            return row;
        }
    }

    return undefined;
}

function nowText(): string {
    return new Date().toISOString();
}

export type { Row };
export {
    RECORDS_RETURN,
    createRow,
    findByText,
    isRow,
    loadRows,
    nameKey,
    nowText,
    phoneKey,
    readId,
    readText,
    requireDataSource,
    rowOrThrow,
    toRow,
    updateRow,
    workerOrThrow,
};
