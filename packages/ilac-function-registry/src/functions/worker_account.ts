import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { getEntityWithName } from '@vyapti/core';
import type { DataSource } from 'typeorm';
import { phoneKey, readId, readText, toRow } from './rows.js';

const WORKER_EMAIL_DOMAIN = 'worker.ilac.local';
const WORKER_ROLE_NAME = 'worker';
const BCRYPT_ROUNDS = 12;

async function ensureWorkerLoginAccount(args: {
    dataSource: DataSource;
    phone: unknown;
    fullName: unknown;
}): Promise<void> {
    const mobile = phoneKey(args.phone);

    if (mobile.length !== 10) {
        throw new Error('phone must contain 10 digits');
    }

    const email = `${mobile}@${WORKER_EMAIL_DOMAIN}`;
    const userModel = getEntityWithName('user', args.dataSource);
    const existing = await userModel.one({ email });

    if (existing) {
        return;
    }

    const roleId = await fetchWorkerRoleId(args.dataSource);
    const displayName =
        readText({ full_name: args.fullName }, 'full_name') || mobile;
    const passwordHash = await bcrypt.hash(
        randomBytes(32).toString('hex'),
        BCRYPT_ROUNDS,
    );

    await userModel.createOne({
        email,
        password_hash: passwordHash,
        display_name: displayName,
        is_active: true,
        role_id: roleId,
    });
}

async function fetchWorkerRoleId(dataSource: DataSource): Promise<number> {
    const roleModel = getEntityWithName('role', dataSource);
    const role = await roleModel.one({ name: WORKER_ROLE_NAME });

    if (!role) {
        throw new Error(
            'Worker role is missing. Seed ILAC roles before enrolment.',
        );
    }

    const roleId = readId(toRow(role), 'role_id');

    if (roleId < 1) {
        throw new Error(
            'Worker role is missing. Seed ILAC roles before enrolment.',
        );
    }

    return roleId;
}

export { ensureWorkerLoginAccount };
