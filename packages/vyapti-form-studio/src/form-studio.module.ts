import { DynamicModule, Module, type Provider, type Type } from '@nestjs/common';
import { FormsController } from './controller/forms.controller.js';
import { RuntimeController } from './controller/runtime.controller.js';
import { ConfigureStudioGuard } from './guards/configure-studio.guard.js';
import { SessionStudioGuard } from './guards/session-studio.guard.js';
import {
    STUDIO_MODULE_OPTIONS,
    STUDIO_PERSISTENCE_ADAPTER,
} from './form-studio.tokens.js';
import { FormsService } from './services/forms.service.js';
import { RuntimeService } from './services/runtime.service.js';
import { StudioStore } from './services/studio-store.service.js';
import type { FormStudioModuleOptions } from './types/module.types.js';
import { applyControllerPath } from './utils/apply-controller-path.util.js';
import { resolveFormStudioModuleOptions } from './utils/resolve-module-options.util.js';

const STUDIO_CONTROLLERS: Array<Type<unknown>> = [
    RuntimeController,
    FormsController,
];

const STUDIO_SERVICES: Provider[] = [
    StudioStore,
    FormsService,
    RuntimeService,
    SessionStudioGuard,
    ConfigureStudioGuard,
];

@Module({})
class FormStudioModule {
    static forRoot(options: FormStudioModuleOptions): DynamicModule {
        const resolved = resolveFormStudioModuleOptions(options);
        applyControllerPath({
            controllers: STUDIO_CONTROLLERS,
            path: resolved.routePrefix,
        });

        return {
            module: FormStudioModule,
            global: false,
            controllers: STUDIO_CONTROLLERS,
            providers: [
                {
                    provide: STUDIO_MODULE_OPTIONS,
                    useValue: resolved,
                },
                {
                    provide: STUDIO_PERSISTENCE_ADAPTER,
                    useValue: options.persistence,
                },
                ...STUDIO_SERVICES,
            ],
            exports: [STUDIO_MODULE_OPTIONS, STUDIO_PERSISTENCE_ADAPTER],
        };
    }
}

export { FormStudioModule };
