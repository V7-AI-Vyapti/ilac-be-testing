import type { FormStudioPersistenceAdapter } from './persistence.types.js';
import type { SessionUser } from './studio.types.js';

type CanConfigureStudio = {
    (user: SessionUser): boolean | Promise<boolean>;
};

type FormStudioModuleOptions = {
    routePrefix: string;
    persistence: FormStudioPersistenceAdapter;
    canConfigureStudio: CanConfigureStudio;
};

type ResolvedFormStudioModuleOptions = {
    routePrefix: string;
    canConfigureStudio: CanConfigureStudio;
};

export type { FormStudioModuleOptions, ResolvedFormStudioModuleOptions };
