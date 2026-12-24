import { ConflictException, Injectable, Logger } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import { getEntityWithName } from '@vyapti/core';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { DataSource } from 'typeorm';
import { z } from 'zod';
import {
    DB_RESET_MESSAGES,
    FIXTURE_FILE_EXTENSION,
} from '../db-reset.constants';
import { serializeResetDb } from '../serializers/reset-db.serializer';
import { type ResetDbResponse } from '../schema/reset-db-response.schema';

const FixtureRowsSchema = z.array(z.record(z.string(), z.unknown()));
const DEFAULT_FIXTURES_DIRECTORY = path.join(
    process.cwd(),
    'src',
    'generated',
    'fixtures',
);

type BootstrapService = {
    onModuleInit?: () => Promise<void>;
    onApplicationBootstrap?: () => Promise<void>;
};

type PackageBootstrap = {
    relativePath: string;
    exportName: string;
    runApplicationBootstrap: boolean;
};

const PACKAGE_BOOTSTRAPS: PackageBootstrap[] = [
    {
        relativePath: '../../../rbac/services/generated-rbac-bootstrap.service',
        exportName: 'GeneratedRbacBootstrapService',
        runApplicationBootstrap: false,
    },
    {
        relativePath: '../../../auth/services/generated-auth-bootstrap.service',
        exportName: 'GeneratedAuthBootstrapService',
        runApplicationBootstrap: false,
    },
    {
        relativePath:
            '../../../access-policy/services/generated-access-policy-bootstrap.service',
        exportName: 'GeneratedAccessPolicyBootstrapService',
        runApplicationBootstrap: false,
    },
    {
        relativePath:
            '../../../forms/services/generated-forms-bootstrap.service',
        exportName: 'GeneratedFormsBootstrapService',
        runApplicationBootstrap: false,
    },
    {
        relativePath: '../../../rbac/services/generated-rbac-bootstrap.service',
        exportName: 'GeneratedRbacBootstrapService',
        runApplicationBootstrap: true,
    },
];

@Injectable()
class ResetDbService {
    private readonly logger = new Logger(ResetDbService.name);
    private resetInProgress = false;

    constructor(
        private readonly dataSource: DataSource,
        private readonly moduleRef: ModuleRef,
    ) {}

    async resetDb(): Promise<ResetDbResponse> {
        if (this.resetInProgress) {
            throw new ConflictException(DB_RESET_MESSAGES.RESET_IN_PROGRESS);
        }

        this.resetInProgress = true;
        this.logger.warn('Database reset started');

        try {
            await this.dropAndRecreateSchema();
            await this.reseedPackages();
            const fixtureFileCount = await this.ingestFixtures();
            this.logger.warn('Database reset completed');
            return serializeResetDb(fixtureFileCount);
        } finally {
            this.resetInProgress = false;
        }
    }

    private async dropAndRecreateSchema(): Promise<void> {
        await this.dataSource.dropDatabase();
        await this.dataSource.synchronize();
    }

    private async reseedPackages(): Promise<void> {
        for (const bootstrap of PACKAGE_BOOTSTRAPS) {
            await this.runPackageBootstrap(bootstrap);
        }
    }

    private async runPackageBootstrap(
        bootstrap: PackageBootstrap,
    ): Promise<void> {
        const service = await this.loadBootstrapService(bootstrap);

        if (!service) {
            return;
        }

        if (bootstrap.runApplicationBootstrap) {
            if (service.onApplicationBootstrap) {
                await service.onApplicationBootstrap();
            }
            return;
        }

        if (service.onModuleInit) {
            await service.onModuleInit();
        }
    }

    private async loadBootstrapService(
        bootstrap: PackageBootstrap,
    ): Promise<BootstrapService | undefined> {
        const loaded = await importOptionalModule(
            path.join(__dirname, bootstrap.relativePath),
        );

        if (!loaded) {
            return undefined;
        }

        const Service = loaded[bootstrap.exportName];

        if (typeof Service !== 'function') {
            return undefined;
        }

        try {
            return this.moduleRef.get(Service as new () => BootstrapService, {
                strict: false,
            });
        } catch {
            return undefined;
        }
    }

    private async ingestFixtures(): Promise<number> {
        const fixturesDirectory = resolveFixturesDirectory();
        const fixtureFiles = await listFixtureFiles(fixturesDirectory);

        for (const fileName of fixtureFiles) {
            await this.ingestFixtureFile({ fixturesDirectory, fileName });
        }

        return fixtureFiles.length;
    }

    private async ingestFixtureFile(args: {
        fixturesDirectory: string;
        fileName: string;
    }): Promise<void> {
        const entityName = path.basename(args.fileName, FIXTURE_FILE_EXTENSION);
        const fixtureFilePath = path.join(
            args.fixturesDirectory,
            args.fileName,
        );
        const fixtureRows = FixtureRowsSchema.parse(
            JSON.parse(await readFile(fixtureFilePath, 'utf8')) as unknown,
        );
        const entityModel = getEntityWithName(entityName, this.dataSource);
        const repository = entityModel.getRepository();

        await repository.clear();

        if (fixtureRows.length > 0) {
            await entityModel.insertMany(fixtureRows);
        }
    }
}

function resolveFixturesDirectory(): string {
    const configuredFixturesDirectory = process.env.FIXTURES_DIR?.trim();

    if (configuredFixturesDirectory) {
        return path.resolve(configuredFixturesDirectory);
    }

    return DEFAULT_FIXTURES_DIRECTORY;
}

async function listFixtureFiles(fixturesDirectory: string): Promise<string[]> {
    try {
        const directoryEntries = await readdir(fixturesDirectory, {
            withFileTypes: true,
        });
        const fileNames: string[] = [];

        for (const entry of directoryEntries) {
            if (
                entry.isFile() &&
                path.extname(entry.name) === FIXTURE_FILE_EXTENSION
            ) {
                fileNames.push(entry.name);
            }
        }

        fileNames.sort(compareFileNames);
        return fileNames;
    } catch {
        return [];
    }
}

function compareFileNames(left: string, right: string): number {
    return left.localeCompare(right);
}

async function importOptionalModule(
    basePath: string,
): Promise<Record<string, unknown> | undefined> {
    const candidates = [`${basePath}.js`, `${basePath}.ts`, basePath];

    for (const candidate of candidates) {
        try {
            return (await import(pathToFileURL(candidate).href)) as Record<
                string,
                unknown
            >;
        } catch {
            continue;
        }
    }

    return undefined;
}

export { ResetDbService };
