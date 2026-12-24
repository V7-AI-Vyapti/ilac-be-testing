import type {
    FormStudioModuleOptions,
    ResolvedFormStudioModuleOptions,
} from '../types/module.types.js';

function resolveFormStudioModuleOptions(
    options: FormStudioModuleOptions,
): ResolvedFormStudioModuleOptions {
    return {
        routePrefix: options.routePrefix,
        canConfigureStudio: options.canConfigureStudio,
    };
}

export { resolveFormStudioModuleOptions };
